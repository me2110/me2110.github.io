# Two-stage extender

The running example of the manual. One plywood extender, six versions, each with a Play button and a state chart: `switch`, `encoder`, `solenoid`, `pot`, `ultrasonic` and `lidar`. A chapter shows one with `<m-ext k="switch" c="Caption."></m-ext>`.

- `extender.py` builds the parts and writes `model.json`. Run `python3 extender.py clash <version>` after a change. It lists parts that overlap. It needs cadquery, shapely, trimesh and manifold3d, and uses the meshes in `../mechanisms/library.json`.
- `extender.js` holds the motion, the labels and the charts. Each version is one entry in `kinds`. It draws with `../bypass/studio3d.js`.
- `solenoid_mount.py` is the universal solenoid mount from Mechanical concepts. It holds the plunger and sets its start position.

The 24 counts per turn, the potentiometer readings and the 0.2 s pulls are example values. They are not measurements.
