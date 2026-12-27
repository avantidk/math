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
Shirts are rendered pale grey; `<name>m.webp` is the shape of the shirt, which `games/tug-scene.js` dyes in the team colour.
