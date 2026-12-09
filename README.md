![Achxearon Portfolio](assets/portfolio-banner.svg)

# Achxearon Portfolio

Personal portfolio of Achxearon, an AI-assisted frontend and backend developer studying Industrial Technology and building web apps and tools.

## Live Preview

https://achxearon.is-a.dev

[![Live Demo](https://img.shields.io/badge/Live-Demo-2ec4a6?logo=github&logoColor=white)](https://achxearon.is-a.dev)
![HTML / CSS](https://img.shields.io/badge/HTML%20%2F%20CSS-e44d26?logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-f7df1e?logo=javascript&logoColor=black)
![Hosted on GitHub Pages](https://img.shields.io/badge/Hosted%20on%20GitHub%20Pages-121013?logo=github&logoColor=white)

## Stack

- Semantic HTML with accessible landmarks, headings, and skip navigation
- Modern CSS: custom properties, grid, `clamp()`, and reduced-motion support
- A small amount of vanilla JavaScript for a brief intro sequence, scroll reveals, active navigation, the typed hero name, and a live GitHub contribution calendar
- Contribution data comes from `github-contributions-api.jogruber.de` and is cached in `sessionStorage` for 10 minutes, with a link-only fallback if the API is unavailable
- Pixel display type (Silkscreen) paired with Inter, plus the original topographic artwork with a subtle scroll parallax
- No frameworks, package manager, or build step

## Structure

```text
.
├── index.html
├── style.css
├── script.js
├── CNAME
└── assets/
    ├── favicon.svg
    ├── og-image.svg / og-image.png
    └── project banners + background artwork
```

## Local development

The site is fully static. Serve the repository with any static file server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Deployment

Pushes to `main` deploy automatically to GitHub Pages through the workflow in
`.github/workflows/`.
