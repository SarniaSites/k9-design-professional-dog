# K9 Design Professional Dog And Cat Groomer — website

Single-page site for Sarah Domaille's dog and cat grooming business in Guernsey. Plain HTML + Tailwind CSS v3 (compiled and committed) + a small vanilla JS file. No frameworks, no CDNs, all paths relative.

```
index.html            the page (sections separated by comment banners)
thanks.html           shown after the quote form is sent (FormSubmit _next)
404.html              not-found page in the same design
assets/css/styles.css compiled Tailwind (do not edit by hand; run npm run build)
assets/js/main.js     header, menu, hero groom slider, trim lines, services explorer,
                      before/after sliders, photo strip + lightbox, form validation
assets/fonts/         self-hosted woff2 files + OFL licences (Caprasimo, Onest, Kalam)
images/brand/         paw-mark.svg (the logo disc redrawn as SVG)
images/work/          photos, each as name.webp (1200px) + name-sm.webp (600px)
images/               favicons, og-image.jpg (1200×630), site.webmanifest,
                      diamond-tile.svg (card border pattern), chevron.svg
src/input.css         Tailwind source: @font-face, components, keyframes
tailwind.config.js    brand colours by role (with where each came from) + fonts
sitemap.xml, robots.txt
_fb-pack/             the Facebook research pack (not published: leading underscore)
_shots/               screenshots for the team (not published)
```

## Brand

| Name | Hex | Used for |
|---|---|---|
| ink | `#1c1f14` | Text, dark About band, footer (the business card's black ground) |
| surface | `#f2f5e8` / paper `#fbfcf5` | Page grounds (lime-tinted, never pure white) |
| highlight | `#c4dc50` | The paw disc, the "pinked" highlight word in each heading, trim line, diamond band (the card's lime border) |
| glow | `#eef07a` | Centre of the paw disc only |
| action | `#3d5a16` | Call / quote buttons and links only (the card lime at a deep shade, white text 8:1) |
| support | `#879967` | Thin lines, diamond rings, captions (sage greys from the banner photo) |
| paw | `#2e3a17` | The paw cut-out in the logo |

Fonts: **Caprasimo** (display, nearest open match to the chunky lettering on Sarah's card), **Onest Variable** (body), **Kalam** (hand-written notes and captions). The logo was redrawn as a clean SVG (`images/brand/paw-mark.svg`) from the paw-in-a-disc on her Facebook profile; the "K9 Design" wordmark is set in Caprasimo with a slight slant like the card.

Signature: the hero is the logo's lime disc blown up, with a real before/after groom inside it. A clipper sweeps across once on load (before → after) and visitors can drag it. Down the page a "trim line" turns from a scruffy, loopy coat into the card's neat zig-zag as the clipper passes on scroll, and finishes in the contact section with a paw stamp (which stamps again when the form is sent). Photos get pinking-shear edges top and bottom.

## Editing

- **Text**: edit `index.html` directly. No build is needed for text changes.
- **Colours / fonts**: edit `tailwind.config.js`, then `npm install` (first time) and `npm run build`.
- **Adding a work photo**: export a 1200px and a 600px WebP into `images/work/` (`name.webp`, `name-sm.webp`), then copy one of the `<button class="shot …">` blocks in the "More from the grooming table" strip and change the image and caption. The lightbox picks it up automatically.
- **Before/after**: each slider is a `<div data-ba>` with two images; the second has `class="after"`. Use photos of the same dog taken from the same spot and crop them so the dog lines up (the current pairs were scaled and cropped to match).
- **Services explorer**: three `role="tab"` buttons and three `role="tabpanel"` blocks with matching ids. The "Book a …" button's `data-pick` value pre-selects the form's service option, so keep those in step with the `<select>` options.

## Going live — checklist

- [ ] Client buys their domain in their own name (roughly £10 a year for .com, £30–40 for .gg)
- [ ] Help the client create a free Cloudflare account in their name; connect this repo to Cloudflare Pages on their account (production branch `main`, no build command, output = repo root) and add their domain to the Pages project
- [ ] Swap the GitHub Pages URL for the real domain everywhere: canonical, og tags, JSON-LD, sitemap, `_next`
- [ ] Switch the form from the team's email to the client's (`k9designsarah@hotmail.com`?) and activate FormSubmit
- [ ] Confirm phone/email; get the client to sign off the services wording
- [ ] Check with Sarah: how "mobile" works (does she come to the house, or is there a van/room?), which areas she covers, whether she wants the "Mats & nails" service shown on its own, and whether nail clips are offered without a full groom
- [ ] Assumptions: services and "what's included" lists are built from her photos, her credentials and one review (mats removed, coat checked, nails clipped, gentle with nervous cats). Breed captions (spaniel, terrier, retriever, curly coat) are read from the photos
- [ ] Left out: the December break notice ("back to work on Tuesday 1st December"), review and follower counts, the single review (a testimonials section needs at least three written reviews; ask Sarah for a few more)
- [ ] Optional: transfer the repo to the client's own GitHub if they want it

Source: built from the Facebook pack in `_fb-pack/` (not published on the live site).
