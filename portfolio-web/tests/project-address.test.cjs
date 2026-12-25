// Real address rules over a small history that behaves like the browser's.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const code = ts.transpileModule(
  fs.readFileSync(
    path.join(__dirname, "../src/lib/project-address.ts"),
    "utf8",
  ),
  {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  },
).outputText;

function setup(address, { base = "/Portfolio-Web", state = null } = {}) {
  const entries = [{ url: `${base}${address}`, state }];
  const listeners = new Set();
  let index = 0;
  const url = () => new URL(entries[index].url, "https://example.com");
  const go = (step, event = {}) => {
    index += step;
    listeners.forEach((listener) => listener(event));
  };
  const window = {
    get location() {
      return url();
    },
    history: {
      get state() {
        return entries[index].state;
      },
      pushState(next, _title, address) {
        entries.splice(++index, Infinity, { url: address, state: next });
      },
      replaceState(next, _title, address) {
        entries[index] = { url: address, state: next };
      },
      back: () => go(-1),
    },
    addEventListener: (_name, listener) => listeners.add(listener),
    removeEventListener: (_name, listener) => listeners.delete(listener),
  };
  const loaded = { exports: {} };
  new Function("exports", "require", "module", "window", code)(
    loaded.exports,
    (name) =>
      ({
        "@/data/projects": {
          projects: [{ slug: "sophos" }, { slug: "loops-grooves" }],
        },
        "@/lib/asset-path": { assetPath: (value) => `${base}${value}` },
      })[name],
    loaded,
    window,
  );
  return {
    ...loaded.exports,
    window,
    entries,
    listeners,
    go,
    get address() {
      return entries[index].url;
    },
    get state() {
      return entries[index].state;
    },
  };
}

/** Records what the address asks the portfolio to show. */
function follow(site, { sheetOpen = false } = {}) {
  const calls = [];
  const stop = site.followAddress({
    openProject: (index) => calls.push(`open ${index}`),
    closeProject(instant) {
      if (sheetOpen) calls.push(instant ? "close at once" : "close");
      return sheetOpen;
    },
    showSection: (anchor) => calls.push(`section ${anchor}`),
  });
  return { calls, stop };
}

for (const base of ["", "/Portfolio-Web"])
  test(`every project is a page under "${base}/"`, () => {
    const site = setup("/", { base });
    assert.equal(site.homePath, `${base}/`);
    assert.equal(site.projectPath("sophos"), `${base}/sophos/`);
    assert.equal(site.findProject(`${base}/loops-grooves/`), 1);
    assert.equal(site.findProject(`${base}/loops-grooves`), 1);
    assert.equal(site.findProject(`${base}/`), -1);
    assert.equal(site.findProject(`${base}/other/`), -1);
  });

test("opening a project from the map adds one address, and closing goes back", () => {
  const site = setup("/?cv=1#proyectos", { state: { router: "tree" } });
  site.enterProject("loops-grooves");
  site.enterProject("loops-grooves");
  assert.equal(site.entries.length, 2, "the same address is not added twice");
  assert.equal(site.address, "/Portfolio-Web/loops-grooves/?cv=1");
  assert.equal(site.state.router, "tree", "the router's own state travels");
  site.leaveProject();
  assert.equal(site.address, "/Portfolio-Web/?cv=1#proyectos");
  assert.equal(site.entries.length, 2, "the project is one step forward");
});

test("closing a project opened by its link keeps the visitor on this page", () => {
  const site = setup("/loops-grooves/?cv=1", { state: { router: "tree" } });
  site.enterProject("loops-grooves");
  site.leaveProject();
  assert.equal(site.entries.length, 1);
  assert.equal(site.address, "/Portfolio-Web/?cv=1#proyectos");
  assert.equal(site.state.router, "tree");
});

test("a link to a project opens it, and other addresses start as always", () => {
  assert.deepEqual(follow(setup("/loops-grooves/")).calls, ["open 1"]);
  assert.deepEqual(follow(setup("/")).calls, []);
  assert.deepEqual(follow(setup("/#stack")).calls, []);
});

test("back and forward show what their address says", () => {
  const site = setup("/#proyectos");
  site.enterProject("sophos");
  const open = follow(site, { sheetOpen: true });
  site.go(-1);
  site.go(1);
  site.go(-1, { hasUAVisualTransition: true });
  assert.deepEqual(open.calls, ["open 0", "close", "open 0", "close at once"]);
  open.stop();
  const closed = follow(site);
  site.go(0);
  site.window.history.replaceState(null, "", "/Portfolio-Web/");
  site.go(0);
  assert.deepEqual(closed.calls, ["section proyectos", "section "]);
  closed.stop();
  assert.equal(site.listeners.size, 0);
});
