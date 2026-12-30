// The released version, in one place. Pages write @VERSION@ (or @PYTHON_VERSION@, the same release
// in Python's spelling, or @SPEC_COMMIT@, the specification commit the release was built with) and the build puts the number in: text, inline code, code blocks and links.
export const versions = { VERSION: "0.1.0-beta.13", PYTHON_VERSION: "0.1.0b13", SPEC_COMMIT: "0f70a2d" };

const pattern = /@(VERSION|PYTHON_VERSION|SPEC_COMMIT)@/g;
const fill = (s) => s.replace(pattern, (_, name) => versions[name]);

export function remarkVersions() {
  const walk = (node) => {
    if (typeof node.value === "string") node.value = fill(node.value);
    if (typeof node.url === "string") node.url = fill(node.url);
    if (Array.isArray(node.attributes))
      for (const a of node.attributes) if (typeof a.value === "string") a.value = fill(a.value);
    if (Array.isArray(node.children)) node.children.forEach(walk);
  };
  return (tree) => walk(tree);
}
