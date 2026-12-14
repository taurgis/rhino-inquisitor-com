This is the hero image for "Node.js and SFCC: Where It Runs, and What to Do About CVEs." It sits at the very top of the post, above the opening paragraph that starts with "A security scanner flags the project. The ticket lands with a bold headline" and before the "## Node Is Not in the Runtime" section. The idea: the rhino calmly triages security advisories into two piles, one for build-only tooling (low drama) and one for the few places where Node really runs in production.

## Image Generation Prompt

**Subject:** An anthropomorphic gray rhinoceros: stocky, humanoid proportions, upright two-legged stance, human-like five-fingered hands, heavy sloped brow, small rounded ears, one large horn plus one smaller horn beneath it, textured wrinkled gray skin rendered with visible cross-hatched shading. For this scene the rhino is dressed as a calm office-bound engineer: a rumpled button-up work shirt with sleeves rolled to the forearm, a lanyard badge (blank, no text), and a pair of reading glasses perched low on its snout. It looks unhurried and slightly amused, like someone who has seen this exact alarm many times.

**Scene:** The rhino stands behind a wide wooden workbench, sorting a stack of paper security advisory sheets (plain sheets with only blank ruled lines and a small red-free warning triangle shape in dark ink, no legible writing). With one hand it is sliding a sheet into a shallow tray on the left, which holds a few build-tool objects: a wrench, a cog and a small spool of tape, suggesting a workshop of build tools. On the right side of the bench sits a second, smaller tray that is almost empty and holds a miniature server rack, a tiny cloud shape made of folded paper, and a sticky note. The rhino's other hand rests casually on its hip, and one sheet waits in its fingers, held over the right-hand tray as it weighs where it belongs. The left tray is piling up with calm, resolved sheets; the right tray is tidy and attended to. Mood: methodical triage, not panic.

**Setting:** A quiet developer's workshop-office in the evening: a pegboard on the wall behind the bench hung with tools, a small desk lamp, a dark window showing a faint night sky. Soft, low directional light from the desk lamp and from a warm glow coming from the miniature server rack in the right-hand tray, with gentle long shadows across the bench.

**Color palette:** Warm, restrained "Paper & Ink" palette. Deep ink-navy shadows fill the window, pegboard wall and edges of the frame. Cream/paper-toned midtones on the advisory sheets, the shirt and the bench surface. One warm amber/gold accent reserved for the glow of the miniature server rack in the right-hand tray (this is the single most important visual element and should draw the eye first, since it is the one place the advisories really matter). No neon, no saturated primaries, no default AI-generator color grading; the warning triangles on the sheets stay dark ink, not red.

**Line and rendering style:** Clean, dark ink outlines in a comic-book line-art style, filled with painterly digital shading and visible brushwork texture and a matte, slightly grainy paper feel. Not flat vector or cel-shaded, not photorealistic, not glossy 3D.

**Composition:** The rhino is positioned left-of-center as the main focal point, from roughly mid-thigh up, with the workbench running across the lower third. The left tray sits in front of the rhino; the small amber-lit right tray sits to the right of the rhino at the end of the bench, drawing the eye along the line of its arm. Leave open negative space in the upper right of the frame (dark navy wall and window) for a possible text overlay. Landscape orientation, single cohesive scene, no panel splits or collage.

**No-text constraint:** Render no legible text, labels, logos, numbers, or watermarks anywhere in the image. No letters on the advisory sheets, trays, badge, sticky note, pegboard, or rack. Sheets show only blank ruled lines and a generic triangle shape; the badge and sticky note stay blank. Anything that needs to be exact belongs in the article's prose, never in generated artwork.

**Aspect ratio / output:** 16:9 landscape, approximately 1280x720px (matching this site's existing hero images, confirmed against `securing-custom-endpoints-in-sfcc-hero.jpg`, which is 1280x720), single cohesive scene, high detail.

## Front Matter Snippet

```yaml
heroImage: "nodejs-and-sfcc-where-it-runs-cves-and-upgrades-hero.png"
heroImageAlt: >-
  A cartoon rhino developer calmly sorting security advisories into a build-tools tray and a production-servers tray
```

Note: the alt text is already in the draft front matter and matches this scene (115 characters, under the 125 limit). Keep the filename as given; the draft expects a `.png`.
