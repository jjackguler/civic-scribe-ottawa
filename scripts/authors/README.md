# The drawing on the author's page

`carriers.py` draws the people who carry the sheet; the sheet itself is live page, so what a reader types is printed on it. It is all
code: no picture model, no photograph, nobody real. They hold the sheet by its edges, the way movers carry glass. Arms straight up
under it read as "hands up" (owner, 27 Dec 2026): do not go back to that.

```
mkdir -p /tmp/draw && cd /tmp/draw && pip install numpy pillow
CHROMIUM=/path/to/chromium PLAYWRIGHT_FROM=/folder/with/node_modules/ python3 -B <repo>/scripts/authors/carriers.py
```
