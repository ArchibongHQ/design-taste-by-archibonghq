#!/usr/bin/env python3
"""Extract design signals from raw HTML. Clean-room, standard library only.

Usage:
  python3 design_signal_extract.py <file.html>
  python3 design_signal_extract.py --url https://example.invalid/page
  python3 design_signal_extract.py --self-check

Every item is marked proven, signal only, or not proven. Static HTML can
prove markup facts. It cannot prove rendered layout, contrast pairs,
keyboard behaviour, zoom, click flows or Web Vitals; those stay
not proven until a rendered pass.
"""
import json
import re
import sys
import urllib.parse
import urllib.request
from collections import Counter
from html.parser import HTMLParser

MAX_RESPONSE_BYTES = 2 * 1024 * 1024  # hard cap on any fetched body
MAX_LLMS_BYTES = 256 * 1024
ALLOWED_SCHEMES = ("http", "https")


def validate_url(url):
    """Only http and https URLs with a host and no embedded credentials."""
    parts = urllib.parse.urlsplit(url)
    if parts.scheme.lower() not in ALLOWED_SCHEMES:
        raise ValueError("refused URL scheme %r: only http and https are fetched" % parts.scheme)
    if not parts.hostname:
        raise ValueError("refused URL with no host")
    if parts.username or parts.password:
        raise ValueError("refused URL with embedded credentials")
    return url


def read_capped(stream, cap=MAX_RESPONSE_BYTES):
    """Read at most cap bytes; one byte more is an error, never a trim."""
    data = stream.read(cap + 1)
    if len(data) > cap:
        raise ValueError("response exceeds the %d byte cap" % cap)
    return data


class _CheckedRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        validate_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def fetch_capped(url, timeout, cap=MAX_RESPONSE_BYTES):
    validate_url(url)
    opener = urllib.request.build_opener(_CheckedRedirect)
    with opener.open(url, timeout=timeout) as r:
        return r.status, read_capped(r, cap)


BANNED = ["revolutionary", "revolutionise", "game-changing", "seamless",
          "cutting-edge", "world-class", "next-level", "supercharge",
          "ai-driven", "ai-first", "leading provider", "transformative",
          "top-tier", "smoothest", "elevate", "unlock", "delve", "leverage"]


class Doc(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.headings = []
        self.links = []
        self.landmarks = Counter()
        self.schema_types = []
        self.styles = []
        self.text = []
        self._tag = None
        self._buf = []
        self._href = None
        self._in_style = False
        self._in_script = False
        self._script_type = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("header", "nav", "main", "footer", "section", "article", "aside", "form"):
            self.landmarks[tag] += 1
        if tag in ("h1", "h2", "h3"):
            self._tag, self._buf = tag, []
        if tag == "a":
            self._tag, self._buf, self._href = "a", [], a.get("href", "")
        if tag == "style":
            self._in_style = True
        if tag == "script":
            self._in_script = True
            self._script_type = a.get("type", "")

    def handle_endtag(self, tag):
        if self._tag == tag and tag in ("h1", "h2", "h3"):
            self.headings.append({"level": tag, "text": " ".join("".join(self._buf).split())})
            self._tag = None
        if self._tag == "a" and tag == "a":
            self.links.append({"text": " ".join("".join(self._buf).split()), "href": self._href})
            self._tag = None
        if tag == "style":
            self._in_style = False
        if tag == "script":
            self._in_script = False

    def handle_data(self, data):
        if self._in_style:
            self.styles.append(data)
            return
        if self._in_script:
            if "ld+json" in self._script_type:
                try:
                    obj = json.loads(data)
                    for item in obj if isinstance(obj, list) else [obj]:
                        if isinstance(item, dict) and item.get("@type"):
                            self.schema_types.append(item["@type"])
                except ValueError:
                    pass
            return
        if self._tag:
            self._buf.append(data)
        self.text.append(data)


def item(value, status):
    return {"value": value, "status": status}


def extract(html, llms_txt=None):
    doc = Doc()
    doc.feed(html)
    css = "\n".join(doc.styles)
    text = " ".join(" ".join(doc.text).split())
    low = html.lower()

    builder = "unknown"
    for name, marker in [("next.js", "_next/"), ("wordpress", "wp-content"),
                         ("webflow", "webflow"), ("framer", "framer"),
                         ("shopify", "cdn.shopify"), ("tailwind signal", "tailwind")]:
        if marker in low:
            builder = name
            break

    fonts = sorted(set(re.findall(r"font-family\s*:\s*([^;}{]+)", css)))
    hero = ""
    m = re.search(r"<h1[^>]*>.*?</h1>", html, re.S | re.I)
    if m:
        hero = re.sub(r"\s+", " ", m.group(0))[:500]
    ctas = [l for l in doc.links if l["text"] and len(l["text"]) <= 40][:20]
    banned = [w for w in BANNED if re.search(r"\b" + re.escape(w) + r"\b", text, re.I)]
    colours = Counter(re.findall(r"#[0-9a-fA-F]{3,8}\b", css)).most_common(12)
    radii = Counter(re.findall(r"border-radius\s*:\s*([^;}{]+)", css)).most_common(8)
    shadows = Counter(re.findall(r"box-shadow\s*:\s*([^;}{]+)", css)).most_common(8)
    keyframes = re.findall(r"@keyframes\s+([\w-]+)", css)
    loops = len(re.findall(r"animation[^;}{]*\binfinite\b", css))
    breakpoints = sorted(set(re.findall(r"@media[^{]*\(\s*(?:min|max)-width\s*:\s*([\d.]+(?:px|em|rem))", css)))
    gradient_text = bool(re.search(r"background-clip\s*:\s*text", css))

    return {
        "builder": item(builder, "signal only"),
        "typefaces": item(fonts, "signal only" if fonts else "not proven"),
        "hero_raw_html": item(hero, "proven" if hero else "not proven"),
        "headings": item(doc.headings, "proven"),
        "cta_candidates": item(ctas, "signal only"),
        "banned_words": item(banned, "proven"),
        "colour_tokens": item(colours, "signal only"),
        "radius_tokens": item(radii, "signal only" if radii else "not proven"),
        "shadow_tokens": item(shadows, "signal only" if shadows else "not proven"),
        "keyframes": item(keyframes, "proven"),
        "infinite_loops": item(loops, "proven"),
        "breakpoints": item(breakpoints, "signal only" if breakpoints else "not proven"),
        "schema_types": item(doc.schema_types, "proven"),
        "llms_txt": item(bool(llms_txt), "proven" if llms_txt is not None else "not proven"),
        "landmarks": item(dict(doc.landmarks), "proven"),
        "gradient_text": item(gradient_text, "signal only"),
        "rendered": item("screenshots, rendered DOM, click flows, contrast pairs, "
                         "keyboard, zoom and Web Vitals need a rendered pass",
                         "not proven"),
    }


def self_check():
    html = """<!doctype html><html lang="en"><head><title>T</title>
    <style>h1{font-family:Georgia,serif;color:#123456;border-radius:8px}
    @keyframes spin{to{transform:rotate(1turn)}}
    .x{animation:spin 2s linear infinite}
    @media (max-width: 640px){h1{font-size:2rem}}</style>
    <script type="application/ld+json">{"@type":"Product","name":"T"}</script>
    </head><body><header><nav><a href="/buy">Buy now</a></nav></header>
    <main><h1>Shift planning for care teams</h1><p>A seamless tool.</p></main>
    <footer>f</footer></body></html>"""
    out = extract(html, llms_txt=True)
    assert out["headings"]["value"][0]["text"] == "Shift planning for care teams"
    assert out["banned_words"]["value"] == ["seamless"]
    assert out["infinite_loops"]["value"] == 1
    assert out["keyframes"]["value"] == ["spin"]
    assert out["schema_types"]["value"] == ["Product"]
    assert out["llms_txt"]["value"] is True
    assert out["rendered"]["status"] == "not proven"
    assert out["breakpoints"]["value"] == ["640px"]
    for bad in ("file:///etc/hostname", "ftp://host.invalid/x",
                "https://user:pass@host.invalid/", "https:///no-host"):
        try:
            validate_url(bad)
        except ValueError:
            pass
        else:
            raise AssertionError("validate_url accepted " + bad)
    assert validate_url("https://host.invalid/page") == "https://host.invalid/page"
    import io
    assert read_capped(io.BytesIO(b"abc"), cap=3) == b"abc"
    try:
        read_capped(io.BytesIO(b"abcd"), cap=3)
    except ValueError:
        pass
    else:
        raise AssertionError("read_capped accepted an oversize body")
    print("design_signal_extract self-check PASS")


def main(argv):
    if "--self-check" in argv:
        self_check()
        return 0
    if "--url" in argv:
        if argv.index("--url") + 1 >= len(argv):
            print("error: --url needs a URL", file=sys.stderr)
            return 2
        url = argv[argv.index("--url") + 1]
        try:
            _, body = fetch_capped(url, timeout=20)
        except (ValueError, OSError) as e:
            print("error: " + str(e), file=sys.stderr)
            return 2
        html = body.decode("utf-8", "replace")
        llms = None
        try:
            parts = urllib.parse.urlsplit(url)
            llms_url = urllib.parse.urlunsplit((parts.scheme, parts.netloc, "/llms.txt", "", ""))
            status, _ = fetch_capped(llms_url, timeout=10, cap=MAX_LLMS_BYTES)
            llms = status == 200
        except Exception:
            llms = False
        print(json.dumps(extract(html, llms), indent=2))
        return 0
    if len(argv) == 2:
        with open(argv[1], encoding="utf-8", errors="replace") as f:
            print(json.dumps(extract(f.read()), indent=2))
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
