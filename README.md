# EMBER & OAK

**Where Every Bean Tells a Story.**

An artisan coffee house site — one long-scrolling page, built with **nothing but
HTML5, CSS3 and vanilla JavaScript**. No React, no TypeScript, no Vite, no Tailwind,
no animation or icon libraries, no npm packages, no external CDNs, no backend.

## Run it

Open `index.html` in a browser. That's it — no build step, no server, no install.

Or serve the folder if you prefer:

```bash
python3 -m http.server 8000    # then http://localhost:8000
```

## Structure

```
ember-and-oak/
├── index.html            # all markup, plus an inline SVG icon sprite
├── css/
│   ├── fonts.css         # @font-face (fonts inlined as base64, works from file://)
│   └── style.css         # design tokens, layout, components, keyframes, breakpoints
├── js/
│   └── script.js         # menu data + rendering, filters, search, nav, reveals, parallax
├── assets/
│   ├── images/           # 17 graded photographs
│   ├── videos/           # hero + ritual loops and their posters
│   ├── fonts/            # Anton + Chivo (SIL Open Font License)
│   └── icons/            # favicon
├── scripts/
│   └── make-media.py     # regenerates every image and video (Pillow + ffmpeg)
└── README.md
```

## Sections

Navbar · Hero · Marquee · About · Ritual (video) · Coffee Menu · Bakery ·
Why Choose Us · Contact · Footer, plus a back-to-top control.

## Interactions (all vanilla)

| Feature | Implementation |
| --- | --- |
| Smooth scrolling | CSS `scroll-behavior` + `scroll-margin-top` for the fixed header |
| Active nav link | `IntersectionObserver` across the watched sections |
| Mobile menu | `hidden` + class toggle, staggered CSS delays, scroll lock, Escape to close |
| Expandable search | Width transition on a class toggle; outside-click and Escape close it |
| Search | Filters coffees **and** bakery items by name, description and category |
| Category filters | `data-filter` buttons drive the same render pass |
| Reveal on scroll | `IntersectionObserver` adds `.is-visible` |
| Character headline | JS splits the text into `.char` spans; CSS keyframes stagger them via `--i` |
| Parallax | One `requestAnimationFrame` scroll handler writes `translate3d` |
| Marquee | CSS `@keyframes` translating a duplicated track by −50% |
| Glow behind cards | Blurred gradient element, opacity on hover |
| Image zoom | `transform: scale()` on `:hover`, eased |
| Video | Muted, looping, `playsInline`; `IntersectionObserver` pauses offscreen clips |

`prefers-reduced-motion: reduce` stops the marquee, reveals, parallax, character
animation and hides the videos (posters remain), and the JS pauses playback too.

## Editing content

- **Menu** — the `COFFEES` and `BAKES` arrays at the top of `js/script.js`. Prices are
  plain numbers rendered as `₹`.
- **Location** — Jhandewalan, New Delhi. The contact section embeds a keyless Google
  Maps frame (`maps.google.com/maps?q=<lat>,<lng>&output=embed`) and both “Find us” and
  “Get directions” point at the listing. To move the café, change the `q=` coordinates,
  the address lines in `index.html` (contact and footer) and that link.
- **Placeholders still to replace** — the phone (`+91 00000 00000`) and email
  (`hello@emberandoak.example`) in the contact section and footer.
- **Copy** — each section holds its own text in `index.html`.

## Design

Palette sampled from the reference site's own CSS custom properties:

| Token | Value | Role |
| --- | --- | --- |
| `--paper` | `#ffffff` | page ground |
| `--ink` | `#212121` | text |
| `--cream` | `#f5f5f5` | quiet sections |
| `--sand` | `#d9d4c9` | ticker text |
| `--khaki` | `#9a8c6f` | brand accent |
| `--olive` | `#423b2e` | dark bands |
| `--ember` | `#c00000` | reserved accent |

Type: **Chivo** for body (300), **Anton** as the condensed display face in place of the
reference's proprietary display font. Both self-hosted, no CDN.

## Media

Photography is from Unsplash (Unsplash License). Videos are generated locally — three
shots per clip with slow camera moves, crossfades, grain and a vignette, ping-ponged so
each loop is seamless. Rebuild everything with:

```bash
FFMPEG=/path/to/ffmpeg python3 scripts/make-media.py
```

The script also applies one shared grade (grey-world balance, matched luminance and
saturation, warm bias) so all seventeen photographs read as a single set.
