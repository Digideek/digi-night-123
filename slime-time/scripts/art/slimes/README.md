# Slime sprites

Original slime art, drawn pixel by pixel in code from Isaac's Slime Art Bible. Nothing here is copied from other art.

- `make_slimes.py`  the drawing rules (shapes, shading, eyes, element marks, see-through, debris, animation)
- `looks.py`        the six body shapes
- `build_game.py`   draws the four sheets for every creature and rewrites the index line in `js/up-atlas-index.js`
- `species.json`    each creature's stage and element (remake with `node dump-species.js <game folder> species.json`)
- `stylesheet.py`   makes `docs/slime-style-sheet.png`
- `variants.py`, `ground.py`  preview helpers

Rebuild everything (needs Python with Pillow and numpy), from this folder:

    python3 build_game.py species.json ../../..
    python3 stylesheet.py ../../../docs/slime-style-sheet.png
