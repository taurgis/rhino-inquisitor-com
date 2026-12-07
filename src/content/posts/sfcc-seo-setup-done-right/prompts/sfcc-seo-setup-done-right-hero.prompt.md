# Prompt: sfcc-seo-setup-done-right-hero.png

## Purpose and placement

Hero image for the article "SFCC SEO Setup Done Right: Sitemaps, Hostnames, and SEO URLs". It is set through `heroImage:` in the front matter and shows at the very top of the post, above the opening paragraph ("You open sitemap_index.xml on a freshly configured French and English site..."). The article is about an unwanted instance hostname showing up in a sitemap next to the correct domain names, and about URL rules that append a path segment nobody asked for. The image should hint at "inspecting a long list of web addresses and spotting the one that does not belong".

Save the result as `src/content/posts/sfcc-seo-setup-done-right/sfcc-seo-setup-done-right-hero.png`. Existing hero images on the site are 2000x996 px (about 2:1); output 16:9 at 1920x1080 or larger, and it will be cropped or scaled to fit.

## Image-generation prompt (self-contained, copy everything below)

**Subject:** An anthropomorphic gray rhinoceros, the mascot of a technical blog. Stocky, humanoid proportions, upright two-legged stance, human-like five-fingered hands, heavy sloped brow, small rounded ears, one large horn plus one smaller horn behind it, textured wrinkled gray skin. He is dressed as a detective: a rumpled tan trench coat with the collar turned up and a soft flat cap sitting between the ears and behind the horns. His expression is focused and slightly sceptical, one eyebrow raised.

**Scene:** The rhino holds a large brass magnifying glass in one hand, leaning in to inspect a very long paper scroll that unrolls across the foreground and curls off the edge of the frame. The scroll is covered in many neat horizontal rows of abstract line marks, like a list of web addresses, but drawn only as short dashes, dots and slashes with no readable characters. Almost all rows are in dark ink. Exactly one row, seen magnified through the lens, is drawn in warm amber/gold, with a small hand-drawn amber circle around it. That row is slightly longer and more awkward than the others, suggesting it does not belong. The rhino's other hand rests on his hip or holds a pencil.

**Setting:** A cosy detective's study at night: a wooden desk edge, a single desk lamp casting a warm pool of light onto the scroll and the rhino's face, and dim shelves of archive boxes and rolled papers fading into dark navy shadow behind him. Subtle dust motes in the lamp light. Soft rim light on the horn and shoulder.

**Color palette:** Warm, restrained "Paper & Ink" palette. Cream and aged-paper midtones (scroll, lamp glow, shirt collar), deep ink-navy shadows (background, coat shadows, shelves), muted gray for the rhino's skin, tan for the coat. One warm amber/gold accent color, reserved only for the single highlighted row on the scroll and its circle (a faint amber reflection in the lamp glow is acceptable, nothing else). No neon, no saturated primaries, no purple/magenta, no default AI-generator color grading or teal-and-orange look.

**Line and rendering style:** Clean dark ink outlines (comic-book line art) filled with painterly digital shading and visible brushwork texture. Not flat vector or cel-shading, not photorealistic, not 3D render. Confident varied line weight, slight hand-inked wobble, gentle crosshatching in the deepest shadows.

**Composition:** Landscape orientation. The rhino and the magnifying glass sit in the right two thirds of the frame, with the lens and the amber row as the brightest, highest-contrast focal point, roughly on a right-hand third intersection. The scroll sweeps diagonally from the lower left toward the lens. Keep the upper-left area relatively open and dark (soft navy shadow and out-of-focus shelves) as negative space for a possible text overlay. Slight low-angle three-quarter view of the rhino.

**No-text constraint:** Do not render any legible text, letters, numbers, labels, logos, signage, URLs, or watermarks anywhere in the image. The scroll rows and the archive boxes must be abstract marks only (dashes, dots, slashes, scribbles), never real or fake words.

**Aspect ratio / output:** 16:9 landscape, minimum 1920x1080, high detail, single cohesive scene, no panel splits, no collage, no border or frame, no caption area.

## Front matter snippet

```yaml
heroImage: sfcc-seo-setup-done-right-hero.png
heroImageAlt: >-
  A cartoon rhino detective in a trench coat inspecting a long scroll of web addresses with a magnifying glass, one row circled in amber.
```

(Alt text is 126 characters if collapsed; if the content-quality gate complains, shorten to: "A cartoon rhino detective in a trench coat examining a long scroll of web addresses, one row circled in amber.")
