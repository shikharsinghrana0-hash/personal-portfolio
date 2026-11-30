# 01 — Personal Portfolio Website (Easy)

- **Live Demo**: https://shikharsinghrana0-hash.github.io/personal-portfolio/
- **Repository**: https://github.com/shikharsinghrana0-hash/personal-portfolio

A clean, editorial personal portfolio built with semantic HTML5, modern CSS, and vanilla JavaScript—with zero build tools or external dependencies.

## Features
- **Adaptive Navigation**: Single `<nav>` landmark that switches seamlessly between inline links and a native `popover="auto"` menu using `ResizeObserver`.
- **Light & Dark Theme**: Follows OS color-scheme preferences automatically via `color-scheme: light dark` and `light-dark()` tokens, plus a two-state header toggle persisted in `localStorage` without FOUC.
- **Filterable Projects & Case Study Modal**: Filter projects by category (`All`, `Web Apps`, `UI Systems`, `Open Source`) and inspect metrics in a native `<dialog closedby="any">` modal.
- **Scroll-Driven Reveals**: Uses CSS `animation-timeline: view()` with an `IntersectionObserver` fallback and `prefers-reduced-motion` support.
- **Accessible Contact Form**: Post-interaction validation (`:user-invalid`), synced `aria-invalid` / `aria-describedby`, polite live-region announcements, and `popover="manual"` toast notifications.

## Run Locally
Open `index.html` directly in a browser, or run any static server:
```sh
python3 -m http.server 8001
```
