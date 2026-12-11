# YouTube channel links

## Change summary

The site now links to the Rhino Inquisitor YouTube channel,
`https://www.youtube.com/@rhino-inquisitor`, in three places:

- **Homepage hero:** a third call-to-action button after "Read latest" and
  "About Thomas". It is styled after YouTube's own Subscribe button: a
  near-black pill with the red play icon, the label "Subscribe" and the
  `@rhino-inquisitor` handle.
- **Footer:** a "YouTube" link between LinkedIn and GitHub, on every page.
- **Structured data:** the channel URL is added to `sameAs` on the Person
  entity (`[params.author].sameAs` in `hugo.toml`) and on the Organization
  entity (`partials/seo/json-ld-site.html`).

## Why this changed

The channel launched in December 2026. The homepage button promotes it to new
visitors. The footer link gives every page a way to reach it. The `sameAs`
entries tell search engines that the channel belongs to the same author and
site.

## Behavior details

- **Old:** The homepage hero had two buttons. The footer linked to Privacy,
  Cookies, RSS, LinkedIn, GitHub and Buy Me a Coffee. `sameAs` listed GitHub,
  LinkedIn and (Person only) Trailblazer.
- **New:** The hero has a third button,
  `.home-redesign__button--youtube`. It opens the channel in a new tab
  (`rel="noopener noreferrer"`). The play icon is an inline SVG with
  `aria-hidden="true"`, so the accessible name is
  "Subscribe @rhino-inquisitor".
- Colours: background `#0f0f0f`, hover `#272727`, label `#fff`, handle
  `#b8b8b8`. All pass WCAG AA contrast on the button background.
- Below `52.0625rem` the hero buttons stack full-width, the same as the
  existing two buttons.
- `src/assets/styles/critical-home.css` was regenerated with
  `npm run generate:critical-css`, so the button is styled in the inlined
  critical CSS and does not flash unstyled.

## Impact

- Homepage hero, the footer on all pages, and the JSON-LD graph on all pages.
- If the channel URL changes, update all four places: `src/layouts/home.html`,
  `src/layouts/partials/site/footer.html`, `hugo.toml` (`[params.author]
  sameAs`) and `src/layouts/partials/seo/json-ld-site.html`.
- `www.youtube.com` is already registered in
  `scripts/gates/external-link-domains.js`. No registry change was needed.

## Verification

1. `npm run build:prod` completes with no errors.
2. Homepage, desktop: three buttons in one row, and the dark Subscribe button
   is last. Mobile (390px): three full-width stacked buttons.
3. The footer shows "YouTube" after LinkedIn on any page.
4. View source: the `sameAs` arrays include the channel URL. Run
   `npm run check:structured-data`.
5. The full gate suite (`npm run gates:local`) passes.

## Related files

- `src/layouts/home.html`
- `src/layouts/partials/site/footer.html`
- `src/layouts/partials/seo/json-ld-site.html`
- `hugo.toml`
- `src/assets/styles/site.css`
- `src/assets/styles/critical-home.css` (regenerated)
