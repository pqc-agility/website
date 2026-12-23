// Takes the deadlines and the JSON schemas from the pinned specification (spec submodule).
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const packs = "spec/policy-packs/core";
const version = readdirSync(packs).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).at(-1);
const pack = JSON.parse(readFileSync(`${packs}/${version}/pack.json`, "utf8"));
const publication = Object.fromEntries(pack.publications.map((p) => [p.short_ref, p]));
const authority = Object.fromEntries(pack.authorities.map((a) => [a.short_name, a]));

// Only current facts, as in the library: a milestone or publication named by another entry's
// `supersedes` has been replaced, and superseded or withdrawn publications no longer apply.
const replaced = (list) => new Set(list.map((x) => x.supersedes).filter(Boolean));
const replacedMilestones = replaced(pack.milestones);
const replacedPublications = replaced(pack.publications);
const live = (p) => !replacedPublications.has(p.short_ref) && !["superseded", "withdrawn"].includes(p.lifecycle_status);

const milestones = pack.milestones
  .filter((m) => !replacedMilestones.has(m.key) && live(publication[m.publication]))
  .map((m) => {
    const p = publication[m.publication];
    const a = authority[p.authority];
    return {
      key: m.key, date: m.due_date, precision: m.due_date_precision, what: m.description, scope: m.scope,
      publication: m.publication, url: p.url ?? null, authority: a.name, jurisdiction: a.jurisdiction,
      proposed: p.legal_force === "not_yet_in_force", checked: m.verification_status,
    };
  })
  .sort((a, b) => a.date.localeCompare(b.date) || a.key.localeCompare(b.key));

writeFileSync("src/data/deadlines.json", JSON.stringify({
  version: pack.pack_version, published: pack.published_date, disclaimer: pack.disclaimer, milestones,
}, null, 2));
mkdirSync("public/schemas", { recursive: true });
cpSync("spec/interfaces/schemas", "public/schemas", { recursive: true });
console.log(`spec: policy pack ${version}, ${milestones.length} milestones`);
