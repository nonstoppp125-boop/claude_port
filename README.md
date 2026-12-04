<div align="center">

![Claude Port — cinematic dark portfolio](assets/github/README-hero.svg)

### A focused space for learning, building, and documenting.

**DATA ANALYSIS · WEB CRAFT · CREATIVE ENGINEERING**

[Explore the project](../../tree/main) · [Open the source](../../)

</div>

---

## The project

A responsive, dark-navy portfolio template for an aspiring Data Analyst. Built with **HTML5, CSS3, and vanilla JavaScript (ES Modules)** — no framework, no build step, and no external libraries.

> **Transparency note:** This repository is a template. Personal details, qualifications, skill levels, project records, and contact information remain placeholders until replaced with verified information.

## Design direction

- Deep charcoal surfaces, restrained warm accents, and layered glass materials
- Cinematic loading sequence, subtle motion, scroll reveals, and a progress orb
- Responsive navigation and layouts designed for desktop and mobile
- Interactive Design Studio for accent, glass intensity, typography, motion, density, and visual effects
- Accessibility-first behavior: keyboard support, focus management, reduced motion, forced-colours, and reduced-transparency fallbacks

## Inside the experience

| Area | Purpose |
| --- | --- |
| Hero & About | Introduce the portfolio and its direction |
| Education & Skills | Present learning progress with an honest four-level scale |
| Research & Projects | Organize work and filter project cards |
| Learning Dashboard | Track study activity and progress |
| AI & Analytics Workflow | Document tools and working methods |
| Roadmap | Show planned learning milestones |
| Contact | Provide a contact route when real details are configured |

## Technology

**HTML5** · **CSS3** · **Vanilla JavaScript** · **ES Modules** · **SVG** · **GitHub Pages**

No package installation or compilation is required.

## Project structure

```text
claude_port/
├── index.html
├── 404.html
├── .nojekyll
├── README.md
├── css/
│   ├── tokens.css
│   ├── base.css
│   ├── glass.css
│   ├── layout.css
│   ├── sections.css
│   ├── studio.css
│   └── motion.css
├── js/
│   ├── main.js
│   ├── content.js
│   ├── utils.js
│   ├── preloader.js
│   ├── nav.js
│   ├── reveal.js
│   ├── progress.js
│   ├── character.js
│   └── studio.js
└── assets/
    ├── favicon.svg
    ├── github/
    │   └── README-hero.svg
    └── svg/
        ├── noise.svg
        ├── grid.svg
        └── icons.svg
```

## Run locally

Serve the project over HTTP so ES modules and the SVG icon sprite load correctly:

```bash
python3 -m http.server 8000
```

Then open **http://localhost:8000**.

## Personalize the template

1. Edit **js/content.js** and replace placeholders with accurate personal information.
2. Set the real email in **SITE.email**; the contact form uses **mailto:** and has no backend.
3. Update **index.html** metadata, canonical URL, title, and JSON-LD placeholders.
4. Optionally add a 1200×630 Open Graph image and reference it in the metadata.

## Design Studio controls

| Control | Available values |
| --- | --- |
| Accent | cyan, azure, mint, violet, amber |
| Glass intensity | 0–100 |
| Text size | 90–125% |
| Motion | system, full, reduced |
| Density | comfortable, compact |
| Character, 3D tilt, film grain | on / off |

Preferences are stored in browser local storage under **claude_port:prefs**. Use **Reset to defaults** in the studio to clear the custom settings.

## Deploy with GitHub Pages

1. Open **Settings → Pages**.
2. Choose **Deploy from a branch**.
3. Select **main** and **/(root)**, then save.
4. The site will be available at **https://YOUR-USERNAME.github.io/claude_port/**.

If you publish under a different repository name, update the absolute paths and **BASE** constant in **404.html**.

## Accessibility & testing

The project includes skip navigation, focus management, a modal focus trap, a live region, reduced-motion support, and forced-colours / reduced-transparency fallbacks.

**Testing status:** the existing project documentation says cross-browser and phone testing has not yet been completed by the author. Test in current Chrome, Firefox, Safari, and on a phone before publishing.

## License

No license is currently specified. Add a **LICENSE** file if you want to grant reuse permissions.
