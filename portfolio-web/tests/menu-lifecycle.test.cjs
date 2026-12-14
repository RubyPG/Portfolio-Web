// Actual menu controller + real Anime.js timelines, with plain-object DOM stand-ins.
// Does not render a browser or assert visual results.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const anime = require("animejs");
const app = path.resolve(__dirname, "..");
const ts = require(path.join(app, "node_modules/typescript"));
const compile = (text) =>
  ts.transpileModule(text, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  }).outputText;

const controllerCode = compile(
  fs.readFileSync(
    path.join(app, "src/components/ui/staggered-menu-controller.ts"),
    "utf8",
  ),
);
const componentSource = ts.createSourceFile(
  "StaggeredMenu.tsx",
  fs.readFileSync(
    path.join(app, "src/components/ui/StaggeredMenu.tsx"),
    "utf8",
  ),
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
let navigate;
(function visit(node) {
  if (
    ts.isVariableDeclaration(node) &&
    node.name.getText(componentSource) === "navigate"
  )
    navigate = node.initializer.getText(componentSource);
  ts.forEachChild(node, visit);
})(componentSource);
assert.ok(navigate, "navigate must remain independently exercisable");
assert.ok(
  !fs
    .readFileSync(path.join(app, "package.json"), "utf8")
    .match(/"(gsap|@gsap\/react)"/),
  "GSAP is no longer a dependency",
);

class Style {
  values = new Map();
  getPropertyValue(property) {
    return this.values.get(property) ?? "";
  }
  setProperty(property, value) {
    this.values.set(property, value);
  }
  removeProperty(property) {
    this.values.delete(property);
  }
}

function fixture(reduced = false) {
  const timelines = [],
    frames = new Map(),
    calls = [],
    state = {};
  let nextFrame = 0;
  const document = { activeElement: null };
  let selectors;
  class Element {
    constructor(name, parent) {
      Object.assign(this, {
        name,
        parent,
        style: new Style(),
        scrollTop: 0,
        inert: false,
        disabled: false,
        listeners: new Map(),
      });
    }
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] ?? null;
    }
    querySelectorAll(selector) {
      return selectors.get(selector) ?? [];
    }
    addEventListener(event, fn) {
      this.listeners.set(event, fn);
    }
    removeEventListener(event) {
      this.listeners.delete(event);
    }
    contains(target) {
      for (let n = target; n; n = n.parent) if (n === this) return true;
      return false;
    }
    closest(selector) {
      if (selector === "[inert]")
        return this.inert ? this : (this.parent?.closest(selector) ?? null);
      return null;
    }
    hasAttribute(name) {
      return name === "disabled" && this.disabled;
    }
    focus() {
      document.activeElement = this;
    }
  }
  const scope = new Element("root"),
    surface = new Element("surface", scope),
    trigger = new Element("trigger", scope);
  const layers = [new Element("jade", scope), new Element("sangria", scope)];
  const links = Array.from(
    { length: 7 },
    (_, i) => new Element("link" + i, surface),
  );
  const labels = links
    .slice(0, 5)
    .map((link, i) => new Element("label" + i, link));
  const numbers = links
    .slice(0, 5)
    .map((link, i) => new Element("number" + i, link));
  const socials = links.slice(5);
  const roll = new Element("roll", trigger),
    horizontal = new Element("horizontal", trigger),
    vertical = new Element("vertical", trigger),
    backdrop = new Element("backdrop", scope);
  selectors = new Map([
    ["[data-menu-layer]", layers],
    ["[data-menu-link]", links.slice(0, 5)],
    ["[data-menu-label]", labels],
    ["[data-menu-number]", numbers],
    ["[data-menu-social]", socials],
    ["[data-menu-toggle-text]", [roll]],
    ["[data-menu-plus-h]", [horizontal]],
    ["[data-menu-plus-v]", [vertical]],
    ["[data-menu-backdrop]", [backdrop]],
    ["a[href],button:not(:disabled)", links],
  ]);
  const motion = {
    matches: reduced,
    listeners: new Map(),
    addEventListener(event, fn) {
      this.listeners.set(event, fn);
    },
    removeEventListener(event) {
      this.listeners.delete(event);
    },
  };
  const controls = { current: null },
    phase = { current: "closed" },
    navigating = { current: false };
  const latest = {
    current: {
      ready: true,
      disabled: false,
      onOpenChange(open) {
        calls.push(open);
      },
    },
  };
  let resolveNavigation;
  const navigationDone = new Promise((resolve) => {
    resolveNavigation = resolve;
  });
  const requestAnimationFrame = (fn) => {
    frames.set(++nextFrame, fn);
    return nextFrame;
  };
  const cancelAnimationFrame = (id) => frames.delete(id);
  const loaded = { exports: {} };
  // Run in this realm so Anime.js recognizes the plain state objects.
  new Function(
    "exports",
    "require",
    "module",
    "document",
    "requestAnimationFrame",
    "cancelAnimationFrame",
    controllerCode,
  )(
    loaded.exports,
    () => ({}),
    loaded,
    document,
    requestAnimationFrame,
    cancelAnimationFrame,
  );
  const controller = loaded.exports.createMenuController(
    {
      createTimeline(options) {
        const timeline = anime.createTimeline(options);
        timelines.push(timeline);
        return timeline;
      },
    },
    {
      scope,
      surface,
      trigger,
      reducedMotion: motion,
      phase,
      navigating,
      latest,
      setPresent(value) {
        state.present = value;
      },
      setOpen(value) {
        state.open = value;
        surface.inert = !value;
      },
    },
  );
  controls.current = controller;
  const navigateTo = vm.runInNewContext(compile(`(${navigate})`), {
    controls,
    navigating,
    disabled: false,
    onNavigate(section) {
      calls.push(section);
      return navigationDone;
    },
  });
  const frame = () => {
    const queue = [...frames.values()];
    frames.clear();
    queue.forEach((fn) => fn());
  };
  const seek = (progress) => {
    const timeline = timelines.at(-1);
    timeline.pause().seek(timeline.duration * progress, false);
  };
  const finish = () => {
    seek(1);
    frame();
  };
  const event = (type, props = {}) => {
    const e = {
      type,
      target: backdrop,
      key: "",
      shiftKey: false,
      prevented: false,
      stopped: false,
      preventDefault() {
        this.prevented = true;
      },
      stopPropagation() {
        this.stopped = true;
      },
      ...props,
    };
    scope.listeners.get(type)?.(e);
    return e;
  };
  const dispose = () => {
    controller.dispose();
    controls.current = null;
    timelines.forEach((timeline) => timeline.cancel());
  };
  const css = (element, property = "transform") =>
    element.style.getPropertyValue(property);
  return {
    controls,
    phase,
    navigating,
    latest,
    state,
    calls,
    document,
    scope,
    surface,
    trigger,
    links,
    layers,
    labels,
    numbers,
    roll,
    horizontal,
    vertical,
    backdrop,
    motion,
    timelines,
    frames,
    navigateTo,
    resolveNavigation,
    frame,
    seek,
    finish,
    event,
    dispose,
    css,
  };
}

async function run() {
  {
    const f = fixture();
    for (const sheet of [f.surface, ...f.layers])
      assert.equal(f.css(sheet), "translateX(100%)", "closed sheets offscreen");
    assert.equal(f.css(f.labels[0]), "translateY(140%) rotate(10deg)");
    assert.equal(f.css(f.numbers[0], "opacity"), "0");
    assert.equal(f.css(f.vertical), "rotate(90deg)");
    f.controls.current.open();
    f.seek(0.5);
    const midway = Number(/-?[\d.]+/.exec(f.css(f.surface))[0]);
    assert.ok(midway > 0 && midway < 100, "sheets travel progressively");
    f.finish();
    for (const sheet of [f.surface, ...f.layers])
      assert.equal(f.css(sheet), "translateX(0%)", "opened sheets in place");
    assert.equal(f.css(f.labels[4]), "translateY(0%) rotate(0deg)");
    assert.equal(f.css(f.numbers[4], "opacity"), "1");
    assert.equal(f.css(f.backdrop, "opacity"), "1");
    const closed = f.controls.current.close(false);
    f.finish();
    await closed;
    for (const sheet of [f.surface, ...f.layers])
      assert.equal(
        f.css(sheet),
        "translateX(100%)",
        "closing returns offscreen",
      );
    assert.equal(
      f.css(f.labels[0]),
      "translateY(140%) rotate(10deg)",
      "labels reset for the next opening",
    );
    f.dispose();
    assert.equal(f.css(f.surface), "", "dispose hands inline styles back");
  }
  {
    const f = fixture();
    f.controls.current.open();
    assert.equal(f.phase.current, "opening");
    assert.deepEqual(f.calls, [true]);
    const opening = f.timelines.at(-1);
    f.seek(0.2);
    const interrupted = f.css(f.surface);
    const close = f.controls.current.close(false);
    assert.equal(
      f.controls.current.close(true),
      close,
      "Repeated close shares one promise",
    );
    assert.equal(f.phase.current, "closing");
    assert.deepEqual(
      f.calls,
      [true],
      "Background remains blocked until exit completes",
    );
    assert.equal(
      opening._cancelled,
      1,
      "Opening timeline cancelled when close interrupts",
    );
    assert.equal(f.css(f.surface), interrupted, "close starts where open was");
    f.finish();
    await close;
    assert.equal(f.phase.current, "closed");
    assert.equal(f.css(f.surface), "translateX(100%)");
    assert.equal(f.state.present, false);
    assert.equal(
      f.document.activeElement,
      null,
      "Navigation close never steals focus",
    );
    assert.deepEqual(f.calls, [true, false]);
    f.controls.current.open();
    f.finish();
    assert.equal(f.document.activeElement, f.links[0]);
    assert.equal(f.css(f.surface), "translateX(0%)");
    assert.equal(f.css(f.roll), "translateY(-75%)");
    assert.equal(f.css(f.horizontal), "rotate(45deg)");
    assert.equal(f.css(f.vertical), "rotate(-45deg)");
    f.trigger.focus();
    assert.equal(
      f.event("keydown", { key: "Tab", shiftKey: true }).prevented,
      true,
    );
    assert.equal(f.document.activeElement, f.links.at(-1));
    assert.equal(f.event("keydown", { key: "Tab" }).prevented, true);
    assert.equal(f.document.activeElement, f.trigger);
    assert.equal(f.event("wheel").prevented, true);
    assert.equal(f.event("touchmove").prevented, true);
    assert.equal(
      f.event("wheel", { target: f.links[0] }).prevented,
      false,
      "Panel may scroll independently",
    );
    f.links[2].focus();
    const escape = f.event("keydown", { key: "Escape" });
    assert.equal(escape.stopped, true);
    assert.equal(
      f.document.activeElement,
      f.links[2],
      "Focus waits until exit finishes",
    );
    f.finish();
    assert.equal(
      f.document.activeElement,
      f.trigger,
      "Focus returns to toggle",
    );
    f.latest.current.disabled = true;
    f.controls.current.open();
    assert.equal(f.phase.current, "closed");
    f.latest.current.disabled = false;
    f.latest.current.ready = false;
    f.controls.current.open();
    assert.equal(f.phase.current, "closed");
    f.dispose();
    assert.equal(f.scope.listeners.size, 0);
    assert.equal(f.motion.listeners.size, 0);
    assert.equal(f.controls.current, null);
  }
  {
    const f = fixture(true);
    f.controls.current.open();
    assert.equal(f.phase.current, "open", "reduced motion opens instantly");
    assert.equal(f.timelines.length, 0, "no timeline with reduced motion");
    assert.equal(f.css(f.surface), "translateX(0%)");
    f.frame();
    assert.equal(f.document.activeElement, f.links[0]);
    await f.controls.current.close(true);
    assert.equal(f.phase.current, "closed");
    assert.equal(f.document.activeElement, f.trigger);
    assert.deepEqual(f.calls, [true, false]);
    f.dispose();
  }
  {
    const f = fixture();
    f.controls.current.open();
    f.motion.matches = true;
    f.motion.listeners.get("change")();
    assert.equal(f.phase.current, "open", "preference change jumps to end");
    f.frame();
    f.motion.matches = false;
    let prevented = false;
    const pending = f.navigateTo(
      {
        button: 0,
        preventDefault() {
          prevented = true;
        },
      },
      "contact",
    );
    assert.equal(prevented, true);
    assert.equal(f.navigating.current, true);
    assert.deepEqual(
      f.calls,
      [true, "contact"],
      "Scene starts while the menu closes",
    );
    f.finish();
    assert.equal(f.navigating.current, true, "Waits for scene navigation too");
    assert.equal(
      f.document.activeElement,
      f.links[0],
      "No toggle focus on navigation",
    );
    f.resolveNavigation();
    await pending;
    assert.equal(f.navigating.current, false);
    assert.deepEqual(f.calls, [true, "contact", false]);
    f.controls.current.open();
    f.finish();
    const close = f.controls.current.close(false);
    f.dispose();
    await close;
    assert.equal(f.frames.size, 0);
  }
  console.log(
    "PASS menu lifecycle: interruption, reopening, reduced motion, focus trap, backdrop scroll, concurrent navigation, cleanup",
  );
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
