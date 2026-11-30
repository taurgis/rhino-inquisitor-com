# Buy Me a Coffee support card

## Change summary

The site now asks for support in two places, in addition to the footer link
added in `353a0ba6`:

- Homepage: a paper card between the featured article and Explore SFCC.
- Article pages: a compact card under the sticky Contents rail on wide screens,
  and at the end of the article (still inside the article column) on narrow
  screens.

Both link to `https://buymeacoffee.com/taurgis` and open in a new tab.

## Why this changed

Readers who finish a post, or who are browsing the homepage, had no support
ask except the footer. The card uses the existing paper-and-ink palette so it
reads as part of the page.

## Behavior details

- **Old:** Buy Me a Coffee appeared only in the footer (and in this README).
- **New:** The footer link is unchanged. The homepage renders
  `partials/site/support-card.html` with `place: "home"` after the featured
  article. Post pages render the same partial with `place: "article"` inside
  `.article-rail`, after the table of contents.
- On viewports where the article shell is at least `48rem`, the rail is a
  sticky column: Contents, then the support card. Below that, the rail
  participates in the article grid with `display: contents`, and the card is
  ordered directly after the article body so it keeps the body's horizontal
  padding. It does not add a second inline margin.
- Other single pages (About, the video hub) do not render the card.

## Impact

- Readers see the card on the homepage and on posts.
- Maintainers changing the URL should update the partial and the footer
  partial together. The footer markup in `partials/site/footer.html` stays the
  source for the footer link.

## Verification

1. `hugo --minify --environment production` completes with no errors. Pending
   `when-published` notices for unpublished draft targets are existing build
   log lines, not regressions from this card.
2. Homepage, desktop and mobile: the card sits between the featured article
   and Explore SFCC, with the heading "Support the blog" and the sentence
   "Like what you read here? You can support the blog on Buy Me a Coffee."
3. Article, desktop: the card sits under Contents in the sticky rail.
4. Article, mobile (390px): the card's left and right edges line up with the
   article text and the related-post cards.

## Related files

- `src/layouts/partials/site/support-card.html`
- `src/layouts/home.html`
- `src/layouts/_default/single.html`
- `src/assets/styles/site.css`
- `src/layouts/partials/site/footer.html` (unchanged footer link)
