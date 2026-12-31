// Before the build: the code on the site is code that runs.
// 1. A program block written into a page (Java, JavaScript, PHP, Python, Rust, ...) must be marked
//    `fragment`, for a short excerpt of a call; a whole program comes from a file in a package's
//    examples/ (imported with ?raw), which that package's CI runs.
//    scripts/untested-blocks.txt lists the program blocks still to be replaced: the list may only
//    shrink (an entry that no longer matches a block fails too).
// 2. Each library submodule is at the release the site names (src/versions.mjs), so the imported
//    examples are the released ones.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { versions } from "../src/versions.mjs";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const PROGRAM = new Set(["java", "js", "javascript", "mjs", "ts", "typescript", "php", "python", "py", "rust", "rs", "go", "cs", "csharp", "c", "cpp", "kotlin", "kt"]);
const problems = [];
const known = new Set(
  readFileSync(join(root, "scripts", "untested-blocks.txt"), "utf8")
    .split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#")),
);
const seen = new Set();

function* pages(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* pages(path);
    else if (/\.mdx?$/.test(entry.name)) yield path;
  }
}

for (const page of pages(join(root, "src", "content", "docs"))) {
  const lines = readFileSync(page, "utf8").split(/\r?\n/);
  let open = null;
  lines.forEach((line, i) => {
    const fence = /^(\s*)(`{3,}|~{3,})(.*)$/.exec(line);
    if (!fence) return;
    if (open) {
      if (fence[2].startsWith(open)) open = null;
      return;
    }
    open = fence[2];
    const [lang = "", ...meta] = fence[3].trim().split(/\s+/);
    if (PROGRAM.has(lang.toLowerCase()) && !meta.includes("fragment")) {
      // Known by page and first line, which survive edits elsewhere on the page.
      const key = `${relative(root, page).replaceAll("\\", "/")} | ${(lines[i + 1] ?? "").trim()}`;
      if (known.has(key)) {
        seen.add(key);
        return;
      }
      problems.push(`${relative(root, page)}:${i + 1}: a ${lang} block that no CI runs: import it from a package's examples/, or mark a short excerpt \`fragment\``);
    }
  });
}

for (const key of known) {
  if (!seen.has(key)) problems.push(`scripts/untested-blocks.txt: "${key}" matches no block any more: remove it`);
}

const git = (dir, ...args) => execFileSync("git", ["-C", join(root, dir), ...args], { encoding: "utf8" }).trim();
const tag = `v${versions.VERSION}`;
for (const repo of ["pqc-agility-rust", "pqc-agility-php", "pqc-agility-node", "pqc-agility-java"]) {
  const head = git(repo, "rev-parse", "HEAD");
  // Local tags when there are any; CI checks submodules out without tags, so then ask the remote
  // (an annotated tag's commit is its peeled entry, ending in ^{}).
  let tagged = git(repo, "tag", "--points-at", "HEAD").split(/\s+/).includes(tag);
  if (!tagged) {
    const remote = git(repo, "ls-remote", "origin", `refs/tags/${tag}`, `refs/tags/${tag}^{}`).split("\n");
    const commit = (remote.find((l) => l.endsWith("^{}")) ?? remote[0] ?? "").split(/\s+/)[0];
    tagged = commit === head;
  }
  if (!tagged) problems.push(`${repo}: at ${git(repo, "rev-parse", "--short", "HEAD")}, not at ${tag} (the version the site shows)`);
}
// Python is released from a commit (not on PyPI yet): its pyproject names the version.
const pyproject = readFileSync(join(root, "pqc-agility-python", "pyproject.toml"), "utf8");
const python = /^version = "([^"]+)"/m.exec(pyproject)?.[1];
if (python !== versions.PYTHON_VERSION) problems.push(`pqc-agility-python: version ${python}, the site shows ${versions.PYTHON_VERSION}`);
const spec = git("spec", "rev-parse", "HEAD");
if (!spec.startsWith(versions.SPEC_COMMIT)) problems.push(`spec: at ${spec.slice(0, 7)}, the site names ${versions.SPEC_COMMIT}`);

if (problems.length) {
  console.error(`code check: ${problems.length} problem(s)\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`code check: submodules at ${tag}; program blocks from tested examples, ${known.size} still listed in scripts/untested-blocks.txt`);
