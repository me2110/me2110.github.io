# me2110.github.io

Organization site for [me2110.martinjacobson.com](https://me2110.martinjacobson.com/): the ME2110 landing page.

Every Pages project repo in the `me2110` org is served under this domain at `/<repo>/`, so the Logic Sandbox, State Builder, Training Tasks and Design Tools share one origin. The State Builder to Logic Sandbox hand-off depends on that shared browser storage.

| Path | Contents |
|---|---|
| `index.html` | Landing page. Hand-edited |
| `manual/` | Online mechatronics manual (`index.html`, generated from `manual/src`), the PDF manual, and the ME2110 language and style guide in `manual/style/` |
| `mechanical-concepts/` | Interactive 3D mechanisms page. Generated, approved tabs only |
| `thumbs/` | Landing page card pictures |

- Never rename or move a published path. Canvas pages link to them.
- Course content only. No student work, names or feedback.
- Card links use root paths (`/me2110-logic-sandbox/`), so they only resolve when served from the domain.
