# PQC Agility website

The website and documentation of [PQC Agility](https://github.com/pqc-agility), at [pqcagility.dev](https://pqcagility.dev). A static site built with [Astro](https://astro.build) and Starlight, published on GitHub Pages.

```bash
git clone --recurse-submodules https://github.com/pqc-agility/website.git
cd website
npm ci
npm run dev      # local preview
npm run build    # build to dist/ and check internal links
```

| Where | What |
| :--- | :--- |
| `src/content/docs/` | The pages |
| `src/data/software.ts` | Server configurations on Protect Now. Run a configuration before changing its `tested` text |
| `examples/` | The programs shown on the site. `examples/run.sh` runs them |
| `pqc-agility-rust/`, `-python/`, `-php/`, `-node/`, `-java/` | The pinned language repositories: the guides show their example programs, at the pinned commit. Move a submodule to show newer programs |
| `spec/` | The pinned specification: deadlines and JSON schemas are taken from it at build time. To update the deadlines, move the submodule |

Links between pages are relative, so the site works at any address.

Apache-2.0.

Built by a person with AI: see [who is behind it](https://pqcagility.dev/about/#who-is-behind-it).
