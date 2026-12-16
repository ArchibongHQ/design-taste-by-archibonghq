# Security Policy

Design Taste is a Markdown skill plus local Node checkers plus one Python extractor. The checkers read files on disk and print a report; they need no account, key or network access and never edit the target they check. The extractor reads a local HTML file, or fetches one URL the user names, and prints signals; it stores nothing.

If you find a security problem, for example a checker that writes outside its target, follows a path it should not, or leaks file contents into its report, please report it privately through the repository's GitHub security advisory form (Security tab) rather than a public issue, with the checker name, the input that triggers it, and the effect you observed.

Maintained by Peter Archibong (ArchibongHQ).
