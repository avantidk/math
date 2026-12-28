# The pictures of Tug of War (games/tug/)

Rendered with Blender's Python module, not photographs and not taken from any website. Body shapes, skin and eyes come from the
MakeHuman data (CC0, free for every use) inside the Python package `anny`; poses, clothes, hair, field, school and crowd are made by these scripts.

    python3 -m venv v && v/bin/pip install bpy numpy pillow
    pip download anny --no-deps      # unpack it, then: export ANNY=<folder>/anny/data
    v/bin/python play.py b0          # one person (names in cast.py): 55 frames in fr/b0/, about 10 seconds a frame
    v/bin/python crowd.py 0 ; v/bin/python crowd.py 1      # 12 spectators x 6 frames in cr/
    mkdir -p out ; v/bin/python rope.py ; v/bin/python field.py 2 36 out/fieldL.png
    v/bin/python pack.py <repository>                       # writes games/tug/*.webp and games/tug-art.js

`stage.py` holds the poses and the list of frames (0-39 pulling: 5 leans x 8 steps, 40-47 joy, 48-53 fall, 54 standing).
Trousers are rendered white for every team (only the umpire has black ones). Shirts are rendered pale grey; `<name>m.webp` is the shape of the shirt, which `games/tug-scene.js` dyes in the team colour.

## Cricket Run Chase (games/cricket/)

The same people, with bat, pads, gloves, helmet and umpire's hat (`cricket.py`); the ground is `cfield.py`; the crowd is the one of Tug of War.

    printf "%s\n" bat-b0 bat-b2 bat-g0 bat-g3 keep-b3 keep-g1 keep-r0 ump-b3 | xargs -P3 -n1 v/bin/python cricket.py
    printf "%s\n" bowl-b1 bowl-g2 bowl-r0 | PXM=205 xargs -P3 -n1 v/bin/python cricket.py      # nearer to the camera: finer
    v/bin/python cfield.py 115 30 out/cfieldL.png
    v/bin/python packc.py <repository>                      # writes games/cricket/*.webp and games/cricket-art.js

The comments in `batframes()`, `bowler()`, `keeper()` and `umpire()` name the frames; `frames()` in `games/cricket-scene.js` picks them.

## The cartoon cast and Relay Race (games/relay/)

`toon.py` draws the cartoon people (all shapes are made by the script; only the skeleton, the joints and the poses come from `people.py`). In a folder of their own,
`cast.py` must hold just `from toon import CAST`.

    printf "%s\n" b0 g0 b1 g1 b2 g2 b3 g3 | xargs -P3 -n1 v/bin/python relay.py      # 52 frames each in fr/<name>/, about 12 seconds a frame; frames() names them
    v/bin/python stadium.py 0 56 24 crowd0.png ; v/bin/python stadium.py 1 56 24 crowd1.png      # the stand, sitting and cheering; it repeats sideways
    v/bin/python packr.py <repository>                       # writes games/relay/*.webp and games/relay-art.js
