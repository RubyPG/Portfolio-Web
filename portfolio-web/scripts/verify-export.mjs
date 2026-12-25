import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const output = path.resolve(fileURLToPath(new URL("../out/", import.meta.url)));
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const checked = new Set();
const isPage = ({ name }) =>
  !["404", "_not-found"].includes(name) &&
  fs.existsSync(path.join(output, name, "index.html"));
// The portfolio, and one folder for every project with its own address.
const projects = fs
  .readdirSync(output, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && isPage(entry))
  .map(({ name }) => name);

assert.ok(
  projects.includes("loops-grooves"),
  "the link to the Loops n' Grooves presentation must exist",
);

function verifyUrl(raw) {
  const url = raw.replaceAll("&amp;", "&");
  if (!url.startsWith("/") || url.startsWith("//")) return;
  const pathname = decodeURIComponent(url.split(/[?#]/, 1)[0]);
  assert.ok(
    !basePath || pathname.startsWith(`${basePath}/`),
    `Asset outside the deployment path: ${pathname}`,
  );
  const relative = pathname.slice(basePath.length).replace(/^\/+/, "");
  const file = path.resolve(output, relative || "index.html");
  assert.ok(
    file.startsWith(`${output}${path.sep}`),
    "Asset escapes the export",
  );
  assert.ok(fs.existsSync(file), `Missing exported asset: ${pathname}`);
  checked.add(file);
}

function verifyCss(text) {
  for (const match of text.matchAll(/url\(["']?([^\s"')]+)["']?\)/g)) {
    verifyUrl(match[1]);
  }
}

/** Shared links leave the site, so theirs are whole addresses. */
function verifyPublicUrl(raw, missing) {
  assert.ok(raw, missing);
  const url = new URL(raw);
  assert.equal(url.protocol, "https:", `${raw} must be public`);
  assert.notEqual(url.hostname, "localhost");
  return url.pathname;
}

for (const project of ["", ...projects]) {
  const html = fs
    .readFileSync(path.join(output, project, "index.html"), "utf8")
    .replaceAll("&quot;", '"');
  assert.ok(
    html.includes("FULLSTACK"),
    "the export must contain the new portfolio",
  );
  assert.ok(
    html.includes('id="stack"'),
    "the export must include the stack section",
  );
  assert.ok(
    html.includes('name="robots" content="noindex'),
    "the portfolio stays out of search engines",
  );
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    verifyUrl(match[1]);
  }
  verifyCss(html);
  const page = `${basePath}/${project && `${project}/`}`;
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(
    verifyPublicUrl(canonical, `${page} needs its public address`),
    page,
    "a shared page names its own address",
  );
  const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  verifyUrl(verifyPublicUrl(image, `${page} needs a picture to be shared`));
}
for (const file of checked) {
  if (file.endsWith(".css")) verifyCss(fs.readFileSync(file, "utf8"));
}
assert.ok(
  checked.size > 10,
  "Expected the portfolio's fonts, icons and bundles",
);
console.log(
  `Static export verified: ${projects.length + 1} pages, ${checked.size} local resources, base path ${basePath || "/"}.`,
);
