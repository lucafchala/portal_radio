# radio.lucafchala.com

> A community portal for amateur radio — a shared landing page plus one themed profile per operator (callsigns PU2XIK, PU5OEF, PV2KGB…), with live APRS tracking, embedded QRZ logbooks, and a PIX donations page.

**Live:** [radio.lucafchala.com](https://radio.lucafchala.com) · **Stack:** static HTML/CSS/JS served on Cloudflare Pages · **Build step:** none

Part of the [lucafchala.com ecosystem](https://github.com/lucafchala/lucafchala.com#the-ecosystem). The `pu2xik` profile uses the shared design system; the rest are intentionally themed per operator (see [Design](#design)).

---

## What it is

**One sentence:** `radio.lucafchala.com` is a no‑framework static site where each amateur‑radio operator gets a self‑contained, individually‑styled profile page under `/‹callsign›/`, tied together by a shared landing page and a donations page.

**In a paragraph:** The portal centers on people. The landing page (`index.html`) introduces the project and links to operator cards; each operator lives at `/‹callsign›/index.html` with its own `style.css` and its own visual identity. Some profiles are richer than others: PU5OEF pulls **live APRS telemetry** through a separate Cloudflare Worker and plots it on a Leaflet/OpenStreetMap map; most profiles embed that operator's QRZ logbook in an iframe. A `/doacoes/` page lets visitors support the portal via Brazilian **PIX**. There is no backend in this repo, no database, and no build — just files served at the edge.

---

## Architecture

- **Host:** Cloudflare Pages, serving the repository root as it is (so files like this README are public there too, as they already are on GitHub). A push to `main` triggers an automatic deploy. `wrangler.jsonc` is left over from a Workers experiment: Pages ignores it, and `npx wrangler deploy` would create a **separate** Worker instead of updating the site.
- **Pages:** the landing page, three operator profiles and the template for new ones, a donations page, and a custom `404` — all plain static HTML/CSS/(small)JS.
- **Live APRS (PU5OEF only):** `pu5oef/script.js` fetches from a **separate** Cloudflare Worker (`https://api-key-aprs-pu5oef.lucafchala.workers.dev/`) that proxies [aprs.fi](https://aprs.fi); the page renders last position/speed/altitude and a Leaflet map. That Worker is **not** part of this repo. Its address follows the account's `workers.dev` subdomain: when that subdomain was renamed (`lfchala4` → `lucafchala`) the page kept calling an address that no longer existed. The address is in `pu5oef/script.js` and in `connect-src` (`_headers`); CI checks that the two match, and the monthly run checks that the Worker answers.
- **Third‑party embeds:** QRZ logbooks via `logbook.qrz.com/lbstat/‹CALLSIGN›/` iframes; Leaflet + OSM tiles on the PU5OEF map.
- **No environment variables or secrets** live in this repo. The PIX key on the donations page is a public random‑key UUID.

---

## Site map

| Path | Operator / page | Highlights |
|---|---|---|
| `/` | Landing | Project intro, operator grid, "about" panels, links to GitHub & donations |
| `/pu2xik/` | **Luca Ferriani Chala — PU2XIK** | Bio, gear/interests, QRZ logbook iframe; uses the **shared** amber design system |
| `/pu5oef/` | **Edivaldo Filho — PU5OEF** | **Live APRS** (Worker + Leaflet map; how long ago the last packet was heard; still shows the data when the map library does not load), history, gear, logbook; cyan theme |
| `/pv2kgb/` | **Gustavo — PV2KGB** | Station photo, gear, bands & modes, links; blue theme |
| `/pu2xyz/` | **Template** | Heavily‑commented example to copy for a new operator (`[ALTERE AQUI]` markers). Its whole look, colours included, is in its own `style.css`; it is not listed as an operator on `/` or on the 404 |
| `/doacoes/` | **Donations** | PIX right on the page: QR image (`/pix-qr.jpg`), account holder, copyable random key. The button says "Copiado!" only when the copy worked; otherwise the key is left selected |
| `/404.html` | Not found | Styled error card linking back to the portal and registered callsigns |

---

## Prerequisites

- A text editor and `git`.
- (Optional) a static server for local preview — `npx serve`, `python3 -m http.server`, or Live Server. Serve from the repo root so absolute paths (`/pix-qr.jpg`, `/style.css`) resolve.

No accounts, env vars, or secrets are required to run the site.

## Install & deploy

```bash
git clone https://github.com/lucafchala/portal_radio.git
cd portal_radio
python3 -m http.server 8000        # preview at http://localhost:8000

# deploy: push to main (Cloudflare deploys automatically)
git push origin main
```

### Add an operator

1. Create a folder `‹callsign›/` with an `index.html` (copy `pu2xyz/` — the template — or `pu5oef/`, the most complete).
2. Add a `‹callsign›/style.css` defining that operator's palette (each profile sets its own CSS variables).
3. Replace the `[ALTERE AQUI]` placeholders (meta tags, name, callsign, bio, gear, links).
4. Add a card for them on the landing page and update its "N operadores" counter.
5. Add the page to `sitemap.xml` and to the list in `404.html`, commit, and push.

---

## File structure

```
.
├── wrangler.jsonc        # Unused by Cloudflare Pages (see Architecture)
├── index.html            # Landing page (operator grid, about, links)
├── index.css             # Landing styles — rust (#D97757) on #1F1E1B; Fraunces / Inter / JetBrains Mono
├── style.css             # Shared by all pages: box-sizing reset, keyboard focus ring (--accent), prefers-reduced-motion
├── 404.html, 404.js      # Error page and its "Voltar" button
├── fonts/                # Self-hosted fonts: fonts.css (@font-face) + .woff2 + OFL.txt
├── _headers              # CSP and security headers
├── robots.txt, sitemap.xml, favicon.svg
├── .well-known/security.txt  # renew with lucafchala.com, proof and status
├── pix-qr.jpg            # PIX payment QR image (used by /doacoes/)
├── doacoes/              # Donations: index.html + style.css + script.js (copy-to-clipboard)
├── pu2xik/               # PU2XIK profile (+ style.css) — shared amber design system
├── pu5oef/               # PU5OEF profile (+ style.css, script.js, og-image.png) — live APRS + Leaflet map
├── pv2kgb/               # PV2KGB profile (+ style.css, station.jpg) — blue theme
└── pu2xyz/               # Operator template (+ style.css) to copy for new callsigns
```

---

## Design

This portal is **per‑operator themed** — each profile carries its own palette and (sometimes) its own fonts, on purpose:

| Page | Background | Accent | Fonts |
|---|---|---|---|
| Landing + `/doacoes/` | `#1F1E1B` | `#D97757` (rust) | Fraunces + Inter + JetBrains Mono |
| `/pu2xik/` | `#0d0c0a` | `#c08030` (amber) | Cormorant Garamond + JetBrains Mono |
| `/pu5oef/` | `#060810` | `#00E5FF` (cyan) | Cormorant Garamond + JetBrains Mono |
| `/pv2kgb/` | `#06080F` | `#4F9EFF` (blue) | Fraunces + Inter + JetBrains Mono |

All fonts are **self‑hosted** in `/fonts/` (`fonts.css` + latin‑subset variable `.woff2`, SIL OFL in `fonts/OFL.txt`); every page that uses them loads `/fonts/fonts.css` and nothing is loaded from Google. The CSP in `_headers` therefore has `font-src 'self'`, no `'unsafe-inline'` in `script-src` (put JavaScript in a file, no `on*=` nor `javascript:` links), only the exact Leaflet 1.9.4 addresses from unpkg (it hosts every npm package, so the whole host would let any script in; a new version changes `_headers` together with `pu5oef/index.html`), and `frame-src https://logbook.qrz.com` lets the QRZ logbook iframes load. A new operator page should put the same `<link rel="stylesheet" href="/fonts/fonts.css">` in its `<head>`, before its own stylesheet, and never an `@import` inside a stylesheet: the browser only finds the import after it has downloaded the first file, and on a slow phone the page took about 200 ms longer to appear.

Only **`/pu2xik/`** follows a look from the [hub's design system](https://github.com/lucafchala/lucafchala.com#design-system): the homepage's (amber on near‑black, Cormorant + JetBrains Mono). The other subdomains use the ecosystem look (Inter, gold). The new‑operator template (`pu2xyz`) exposes `--accent` so each operator can pick their own color.

---

## Monitoring

status.lucafchala.com checks that the landing page contains the word `Radio`; keep it there.

## Search

- `/` and `/pu2xik/` describe Luca in JSON-LD with the same `@id` as the homepage (`https://lucafchala.com/#person`), so a search engine joins the callsign, the name and the other sites into one person. Don't change it here alone.
- His full name is visible text on both (operator card, bio, footer), and the footers link to lucafchala.com and to the [privacy notice](https://lucafchala.com/privacidade/).
- Bump `lastmod` in `sitemap.xml` when a page changes.

---

## Contact

| | |
|---|---|
| Website | [lucafchala.com](https://lucafchala.com) |
| QRZ | [qrz.com/db/PU2XIK](https://www.qrz.com/db/PU2XIK) |
| Email | `pagina.radio@lucafchala.com` |

---

## Status

**In production.** Operator profiles are added by hand (no CMS); the only live/dynamic feature is PU5OEF's APRS feed, which depends on its external Worker.

## License

Content belongs to the respective operators and authors.

## Aviso de lançamento de álbum (fotos)

Toda página (`index.html`, `404.html`, `doacoes/` e as de cada operador) carrega `https://fotos.lucafchala.com/destaque.js` (com `async fetchpriority="high"`, antes do `</body>`). O script já vem com os dados do álbum, não faz outro pedido e **só desenha algo quando o fotos lança um álbum com "Destaque máximo no site"** marcado: uma faixa azul no topo, "TURMA 2026 · COLÉGIO SANTA CRUZ **Entre Nós** · o álbum está no ar · Ver o álbum →". Em 21/12/2026 o destaque está ligado, com o Entre Nós; quando for desligado no painel do fotos, nada aparece.

- A faixa vive num shadow root fechado, então o CSS desta página não a afeta e ela não afeta a página. É montada sem `innerHTML` e sem cookie.
- O × esconde a faixa por 3 dias naquele aparelho (`localStorage`).
- Se o fotos estiver fora do ar, nada aparece e a página segue normal.
- **O `fetchpriority="high"` é o mesmo dos outros sites, mas aqui não evita o empurrão:** estas páginas aparecem sem esperar por nenhum script delas, então a faixa entra logo depois do primeiro desenho e empurra o resto 44 px para baixo. Medido em 24/12/2026 num celular lento simulado: uns 15 ms depois, CLS de 0,05 a 0,07 conforme a página (o limite do Google é 0,1), igual com e sem o atributo. No lucafchala.com, no url e no paste, que esperam os próprios scripts, ela já sai no primeiro desenho.
- **CSP (`_headers`):** `https://fotos.lucafchala.com` está só em `script-src`.
- Para tirar: apague a linha do script e tire `https://fotos.lucafchala.com` da CSP.
- O quadro de todos os sites (quais usam este script e quais usam a versão posta pelo servidor) está no `docs/ALBUM.md` do fotos, "Aviso nos outros sites".
