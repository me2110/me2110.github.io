# Solenoid latch and air force figures

One Play button each, in the Solenoids and Pneumatics chapters. `mech.js` draws them with `../bypass/studio3d.js`, and the birch texture comes from `../bypass/model.json`.

`latch.py` writes `direct.json`, `latch.json` and `raise.json`. `air.py` writes `air.json`. Run `python3 latch.py clash` after a change. Needs cadquery, shapely, trimesh and manifold3d. `library.json` holds the shared part meshes.

Every solenoid view shows a plunger stop, because the plunger is not attached to the solenoid and its starting position sets the pull force. The rubber band force and the 76 N load are calculated, not measured.
