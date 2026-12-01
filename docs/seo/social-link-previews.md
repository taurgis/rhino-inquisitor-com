# Social link previews

## Change summary

Article pages and the homepage now publish a JPEG social image (1200×630) and a real image description for X, LinkedIn, and Bluesky. `twitter:title`, `twitter:description`, and `twitter:image` stay aligned with the Open Graph tags. The single `twitter:*` block in `seo/open-graph.html` was already present, so this change fills image dimensions, MIME type, and alt text instead of emitting a second set of tags.

## Why this changed

LinkedIn's post inspector does not render WebP in link previews. The old `og:image` was a WebP derivative (`.Process "webp q80"`), and `og:image:alt` / `twitter:image:alt` repeated the page title. X large-card previews and Bluesky use the same tags.

## Behavior details

| | Old | New |
| --- | --- | --- |
| Social image format | WebP when the hero was processable; SVG for pages with no hero | JPEG, produced with Hugo `Fill "1200x630 jpg q85 #ffffff"` |
| Dimensions and type | Not emitted | `og:image:width`, `og:image:height`, and `og:image:type` from the generated file |
| Image URL | Absolute | Absolute (`Permalink` / `absURL`) |
| `twitter:image` | Same URL as `og:image` | Same JPEG URL as `og:image` |
| Alt text | Page title | `heroImageAlt` when that image is the hero; homepage `seo.ogImageAlt`; otherwise a description of the fallback image, never the title alone |
| Display images | WebP/AVIF in the page | Unchanged. The JPEG is an extra derivative. Source files stay as they are |
| Default card | `src/static/images/social-default.svg` | SVG remains the editable original. Hugo reads `src/assets/images/social-default.png` and publishes the JPEG. The card text uses `https://rhino-inquisitor.com/` |

`twitter:card` is `summary_large_image` whenever a social image exists (already the default in `seo/resolve.html`).

### `heroImageAlt`

Optional string on posts, pages, and category front matter, placed next to `heroImage`. Describe what the picture shows. The visible hero and the social cards both use it.

```yaml
heroImage: "article-hero.jpg"
heroImageAlt: "A cartoon rhino in work clothes stands on a wooden bridge holding a rolled blueprint."
```

When `heroImageAlt` is missing, or it is exactly the page title, article cards use: "Featured image from this Rhino Inquisitor article."

The homepage is not a Markdown file. Its image and alt live in `src/data/homepage.json` under `seo.ogImage` and `seo.ogImageAlt`. Pages with no hero and no `seo.ogImage` use the default card and its own description.

An optional `seo.ogImage` still overrides the hero. `seo.ogImageAlt` describes that override; if it is empty, `heroImageAlt` is used.

## Impact

- **Readers / social**: X, LinkedIn, and Bluesky can show a large JPEG and an image description. After deploy, refresh LinkedIn Post Inspector for URLs that were shared before this change (LinkedIn caches the old card).
- **Authors**: set `heroImageAlt` on new posts. Older posts without it keep the generic sentence until someone writes a description.
- **Build**: the production Hugo build generates one JPEG per distinct social image. Article WebP/AVIF generation is unchanged.

## Verification

```bash
hugo --gc --minify --environment production
```

Then inspect `public/index.html` and `public/what-still-runs-on-the-sfcc-backend-in-storefront-next/index.html` for `og:image`, `og:image:width`, `og:image:height`, `og:image:type`, `og:image:alt`, and the matching `twitter:*` tags. Confirm the `og:image` file exists under `public/`, that `file` reports JPEG (or PNG), and that the pixel size is 1200×630 and the byte size is under 5 MB.

`npm run validate:frontmatter` accepts `heroImageAlt`. `npm run check:social-preview` checks the built cards on the sample routes (dimensions below 1200×630 are warnings).

## Related files

- `src/layouts/partials/seo/social-image.html`
- `src/layouts/partials/seo/resolve.html`
- `src/layouts/partials/seo/open-graph.html`
- `src/layouts/home.html`
- `src/data/homepage.json`
- `hugo.toml` (`defaultSocialImage`)
- `src/assets/images/social-default.png` (processable raster of `src/static/images/social-default.svg`)
- `src/assets/images/home/home-social.jpg` (a real copy of `src/static/images/home/home-social.jpg`. Hugo does not follow a symlink out of `assets/`, so the asset has to be a file Hugo can open)
- `src/archetypes/posts.md`
- `scripts/validate-frontmatter.js`
