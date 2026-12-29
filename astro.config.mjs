import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { remarkVersions } from "./src/versions.mjs";

// SITE_URL and SITE_BASE can override the address, for example for a preview under a sub-path.
export default defineConfig({
  site: process.env.SITE_URL ?? "https://pqcagility.dev",
  base: process.env.SITE_BASE ?? "/",
  trailingSlash: "always",
  markdown: { remarkPlugins: [remarkVersions] },
  // Old addresses, kept answering after pages were merged.
  redirects: {
    "/protect-now/checklist/": "/protect-now/summary/",
    "/protect-now/cheat-sheet/": "/protect-now/summary/",
    "/stay-protected/checklist/": "/stay-protected/summary/",
    "/stay-protected/cheat-sheet/": "/stay-protected/summary/",
  },
  integrations: [
    starlight({
      title: "PQC Agility",
      description: "Post-quantum protection for connections today and for application data over the long term.",
      favicon: "/favicon.svg",
      // Link previews (LinkedIn, X, Slack): one image for every page, from scripts/og-image.svg.
      head: [
        { tag: "meta", attrs: { property: "og:image", content: new URL("og.png", (process.env.SITE_URL ?? "https://pqcagility.dev") + (process.env.SITE_BASE ?? "/")).href } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        { tag: "meta", attrs: { property: "og:image:alt", content: "PQC Agility: protect today's data from tomorrow's quantum computers" } },
        { tag: "meta", attrs: { name: "twitter:image", content: new URL("og.png", (process.env.SITE_URL ?? "https://pqcagility.dev") + (process.env.SITE_BASE ?? "/")).href } },
      ],
      customCss: ["./src/styles/site.css"],
      components: { SiteTitle: "./src/components/SiteTitle.astro", Footer: "./src/components/Footer.astro" },
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/pqc-agility" }],
      editLink: { baseUrl: "https://github.com/pqc-agility/website/edit/main/" },
      sidebar: [
        { label: "Start here", items: [{ slug: "overview" }, { slug: "why-pqc" }, { slug: "why-pqc/deadlines" }, { slug: "why-pqc/abbreviations" }] },
        { label: "Protect Now", items: [{ slug: "protect-now" }, { slug: "protect-now/summary" }, { slug: "protect-now/cloud" }, { slug: "protect-now/inventory" }] },
        {
          label: "Stay Protected",
          items: [
            { slug: "stay-protected" },
            { slug: "stay-protected/summary" },
            { slug: "stay-protected/long-term-options" },
            { slug: "stay-protected/privacy" },
            {
              label: "By sector",
              collapsed: true,
              items: [
                { slug: "stay-protected/banking" },
                { slug: "stay-protected/healthcare" },
                { slug: "stay-protected/aerospace" },
                { slug: "stay-protected/defence" },
                { slug: "stay-protected/critical-infrastructure" },
                { slug: "stay-protected/other-sectors" },
              ],
            },
          ],
        },
        {
          label: "Docs",
          collapsed: true,
          items: [
            { slug: "docs" },
            { slug: "docs/concepts" },
            { slug: "docs/try-it" },
            { slug: "docs/java" },
            { slug: "docs/node" },
            { slug: "docs/php" },
            { slug: "docs/python" },
            { slug: "docs/rust" },
            { slug: "docs/configuration" },
            { slug: "docs/backend-support" },
            { slug: "docs/performance" },
            { slug: "docs/evidence" },
            { slug: "docs/local-environment" },
          ],
        },
        {
          label: "Guides",
          collapsed: true,
          items: [
            { slug: "docs/guides" },
            { slug: "docs/guides/policy" },
            { slug: "docs/guides/modes" },
            { slug: "docs/guides/storage" },
            { slug: "docs/guides/fields" },
            { slug: "docs/guides/envelope" },
            { slug: "docs/guides/erasure" },
            { slug: "docs/guides/rotation" },
            { slug: "docs/guides/files" },
            { slug: "docs/guides/messages" },
            { slug: "docs/guides/cbom" },
            { slug: "docs/guides/core" },
          ],
        },
        { label: "About", items: [{ slug: "about" }, { slug: "contact" }] },
      ],
    }),
  ],
});
