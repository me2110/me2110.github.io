# Limit switch mounting figure

One Play button runs both mountings. `bypass.js` draws it with `studio3d.js`, and `model.json` holds the parts.

To change a part, edit `cad.py`, then run `python3 pack.py clash` and `python3 pack.py` in this folder. Needs cadquery and shapely. `old_cad.py` holds the shared part helpers. The switch travel (closes at 2.9 mm, 1.5 mm beyond) is distributor data, not a measurement.

This figure is the pattern for later mechanism figures. The rules are in "Animated figures" in `manual/style/ME2110_Language_and_Style_Guide.md`.
