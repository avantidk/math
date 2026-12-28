# The pictures of the games (games/tug/, games/cricket/, games/relay/)

Cartoon people and a stadium, rendered with Blender's Python module: not photographs and not taken from any website. `toon.py` makes all shapes, faces, hair and
clothes; the skeleton, joints and poses come from `people.py` (MakeHuman data, CC0, free for every use, inside the Python package `anny`).

    python3 -m venv v && v/bin/pip install bpy numpy pillow
    pip download anny --no-deps      # unpack it, then: export ANNY=<folder>/anny/data

Run each game in a folder of its own with a copy of these scripts: every one writes its frames to `fr/<name>/` (about 12 seconds a frame; finished frames are kept).
Trousers are white for every team (only the umpire has black ones). Shirts are rendered pale grey; `<name>m.webp` is the shape of the shirt, which `dye()` in `games/kit.js` colours.
Pack the relay first: the other two games use its stand (`games/relay/stand0.webp`, `stand1.webp`).

    # Relay Race: 52 frames a person; frames() names them
    printf "%s\n" b0 g0 b1 g1 b2 g2 b3 g3 | xargs -P3 -n1 v/bin/python relay.py
    v/bin/python stadium.py 0 56 24 crowd0.png ; v/bin/python stadium.py 1 56 24 crowd1.png      # the stand, sitting and cheering; it repeats sideways
    v/bin/python packr.py <repository>

    # Tug of War: 55 frames a person (stage.py: 0-39 pulling, 5 leans x 8 steps; 40-47 joy; 48-53 fall; 54 standing)
    printf "%s\n" b0 g0 b1 g1 b2 g2 b3 g3 | xargs -P3 -n1 v/bin/python ttug.py
    v/bin/python rope.py ; v/bin/python pack.py <repository>

    # Cricket Run Chase: bat, pads, gloves, helmet, umpire's hat; batframes(), bowler(), keeper(), umpire() name the frames, frames() in games/cricket-scene.js picks them
    printf "%s\n" bat-b0 bat-b2 bat-g0 bat-g3 keep-b3 keep-g1 ump-b3 | xargs -P3 -n1 v/bin/python cricket.py
    printf "%s\n" bowl-b1 bowl-g2 | PXM=205 xargs -P3 -n1 v/bin/python cricket.py      # nearer to the camera: finer
    v/bin/python packc.py <repository>
