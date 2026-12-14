// Pure pose of the project detail (former GSAP timeline) at given progress values.
// Style stand-ins only: no browser pixels.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");

function load(relative, dependencies = {}) {
  const loaded = { exports: {} };
  new Function(
    "exports",
    "require",
    "module",
    ts.transpileModule(
      fs.readFileSync(path.join(__dirname, "..", relative), "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText,
  )(loaded.exports, (name) => dependencies[name], loaded);
  return loaded.exports;
}

const card = load("src/lib/project-card.ts");
const motion = load("src/components/sections/project-detail-motion.ts", {
  "@/lib/project-card": card,
});

class Style {
  values = new Map();
  getPropertyValue(property) {
    return this.values.get(property) ?? "";
  }
  getPropertyPriority() {
    return "";
  }
  setProperty(property, value) {
    this.values.set(property, value);
  }
  removeProperty(property) {
    this.values.delete(property);
  }
}
const element = (dataset = {}) => ({ style: new Style(), dataset });

function fixture() {
  const elements = {
    background: element(),
    backgroundWash: element(),
    image: element(),
    copy: element(),
    cover: element(),
    corners: ["left", "right", "up", "down"].map((projectCorner) =>
      element({ projectCorner }),
    ),
    chrome: [element()],
    source: {
      x: 100,
      y: 50,
      width: 400,
      height: 200,
      logoX: 120,
      logoY: 60,
      logoSize: 40,
    },
  };
  elements.background.style.setProperty("transform", "translate(100px, 50px)");
  const layout = {
    width: 1200,
    height: 800,
    slot: { x: 30, y: 40, width: 80, height: 80 },
  };
  const writer = motion.createStyleWriter();
  const render = (progress) =>
    motion.renderProjectDetail(writer.write, progress, layout, elements);
  const css = (target, property = "transform") =>
    target.style.getPropertyValue(property);
  return { elements, render, writer, css };
}

test("closed pose matches the selected card", () => {
  const { elements, render, css } = fixture();
  render(0);
  assert.equal(css(elements.background), "translate(100px, 50px) scale(1, 1)");
  assert.equal(css(elements.background, "border-radius"), "4px");
  assert.equal(css(elements.image), "translate(120px, 60px) scale(1, 1)");
  assert.equal(css(elements.cover, "opacity"), "1");
  assert.equal(css(elements.copy, "visibility"), "hidden");
  assert.equal(css(elements.backgroundWash, "opacity"), "0");
  for (const corner of elements.corners)
    assert.equal(css(corner, "opacity"), "1");
  assert.equal(css(elements.chrome[0], "--chrome-backdrop-opacity"), "1");
});

test("open pose fills the page and docks the logo", () => {
  const { elements, render, css } = fixture();
  render(1);
  assert.equal(css(elements.background), "translate(0px, 0px) scale(3, 4)");
  assert.equal(css(elements.background, "border-radius"), "0px");
  assert.equal(css(elements.image), "translate(30px, 40px) scale(2, 2)");
  assert.equal(css(elements.cover, "visibility"), "hidden");
  assert.equal(css(elements.copy, "opacity"), "1");
  assert.equal(css(elements.copy, "visibility"), "inherit");
  assert.equal(css(elements.backgroundWash, "opacity"), "0.96");
  const [left, right, up, down] = elements.corners;
  assert.equal(css(left), "translate(-110%, 0%) translate(-84px, 0px)");
  assert.equal(css(right), "translate(110%, 0%) translate(84px, 0px)");
  assert.equal(css(up), "translate(0%, -110%) translate(0px, -56px)");
  assert.equal(css(down), "translate(0%, 110%) translate(0px, 56px)");
  assert.equal(css(left, "visibility"), "hidden");
  assert.equal(css(elements.chrome[0], "--chrome-backdrop-opacity"), "0");
});

test("segments keep the former timing: corners leave first, copy arrives last", () => {
  const { elements, render, css } = fixture();
  render(0.5); // 400 ms
  assert.equal(css(elements.corners[0], "visibility"), "hidden");
  assert.equal(css(elements.copy, "visibility"), "hidden");
  render(0.7); // 560 ms
  const copy = Number(css(elements.copy, "opacity"));
  assert.ok(copy > 0 && copy < 1);
});

test("restore hands back the original inline styles", () => {
  const { elements, render, writer, css } = fixture();
  render(0.3);
  writer.restore();
  assert.equal(css(elements.background), "translate(100px, 50px)");
  assert.equal(css(elements.copy, "opacity"), "");
  assert.equal(css(elements.corners[0]), "");
});
