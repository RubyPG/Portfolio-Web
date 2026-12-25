// The pictures that networks and messaging apps show next to a shared link.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const root = path.join(__dirname, "..");
function load(file, dependencies = {}) {
  const loaded = { exports: {} };
  new Function(
    "exports",
    "require",
    "module",
    ts.transpileModule(fs.readFileSync(path.join(root, file), "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
  )(loaded.exports, (request) => dependencies[request], loaded);
  return loaded.exports;
}

const site = load("src/config/site.ts");
const { projects } = load("src/data/projects.ts", {
  "@/lib/asset-path": { assetPath: (value) => value },
  "@/lib/project-media": { getProjectMedia: () => [] },
});
const { pageMetadata } = load("src/lib/page-metadata.ts", {
  "@/config/site": site,
});

/** It is in the JPEG frame header, right after the FFC0 or FFC2 mark. */
function jpegSize(file) {
  let at = 2;
  while (![0xc0, 0xc2].includes(file[at + 1]))
    at += 2 + file.readUInt16BE(at + 2);
  return {
    width: file.readUInt16BE(at + 7),
    height: file.readUInt16BE(at + 5),
  };
}

test("Shared pictures are light and have the size they announce", () => {
  const pictures = projects.flatMap(({ share }) => share?.image ?? []);
  for (const { url, width, height, alt } of [site.siteImage, ...pictures]) {
    const file = fs.readFileSync(path.join(root, "public", url));
    assert.ok(file.length < 300_000, `messaging apps skip it: ${url}`);
    assert.deepEqual(jpegSize(file), { width, height }, url);
    assert.ok(alt.length > 0, url);
  }
});

test("A page without its own picture shares the portfolio's", () => {
  const page = { path: "/sophos/", title: "Sophos", description: "Una IA." };
  const own = { url: "/propia.jpg", width: 1200, height: 630, alt: "Propia" };
  assert.equal(pageMetadata(page).openGraph.images, site.siteImage);
  assert.equal(pageMetadata({ ...page, image: own }).openGraph.images, own);
  assert.equal(pageMetadata(page).alternates.canonical, "/sophos/");
});
