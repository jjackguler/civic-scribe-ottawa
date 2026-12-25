# The drawings of the author's page

Flat ink on newsprint and one colour, one idea per page. All of it is code; no picture model and no photograph is used.

- `cave.py`: a cave made of speech bubbles. Every tail points at the one person inside. The headline is set in the empty middle.
- `hand.py`: the paper's own headline letters, blown around a hand that nobody drew.
- `door.py`: an open door with a cobweb in the doorway, because nobody goes out. The headline stands in the light.
- `ink.py`: the people, the hand and the path tools. `build.py`: sizes and file names; run it to redraw.

```
mkdir -p /tmp/draw && cd /tmp/draw
pip install numpy scipy pillow shapely contourpy fonttools brotli
CHROMIUM=/path/to/chromium PLAYWRIGHT_FROM=/folder/with/node_modules/ python3 <repo>/scripts/authors/build.py [name ...]
```

No robots, no mascots, no faces of real people, nothing that could pass for a news photograph.

One figure, once: the person belongs to the cave page. Do not repeat them in other panels or on other pages.
