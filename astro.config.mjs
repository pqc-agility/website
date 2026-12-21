import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

// SITE_URL and SITE_BASE are set by the deploy workflow: the GitHub address now, pqcagility.dev later.
export default defineConfig({
  site: process.env.SITE_URL ?? "https://pqc-agility.github.io",
  base: process.env.SITE_BASE ?? "/website",
  trailingSlash: "always",
  integrations: [
    starlight({
      title: "PQC Agility",
      description: "Post-quantum protection for connections today and for application data over the long term.",
      favicon: "/favicon.svg",
      customCss: ["./src/styles/site.css"],
      components: { SiteTitle: "./src/components/SiteTitle.astro", Footer: "./src/components/Footer.astro" },
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/pqc-agility" }],
      editLink: { baseUrl: "https://github.com/pqc-agility/website/edit/main/" },
      sidebar: [
        { label: "Why PQC", items: [{ slug: "why-pqc" }, { slug: "why-pqc/deadlines" }] },
        { label: "Protect Now", items: [{ slug: "protect-now" }] },
        {
          label: "Stay Protected",
          items: [
            { slug: "stay-protected" },
            { slug: "stay-protected/banking" },
            { slug: "stay-protected/healthcare" },
            { slug: "stay-protected/aerospace" },
            { slug: "stay-protected/defence" },
          ],
        },
        {
          label: "Docs",
          items: [
            { slug: "docs" },
            { slug: "docs/concepts" },
            { slug: "docs/python" },
            { slug: "docs/rust" },
            { slug: "docs/configuration" },
            { slug: "docs/local-environment" },
          ],
        },
        { label: "About", items: [{ slug: "about" }, { slug: "contact" }] },
      ],
    }),
  ],
});
