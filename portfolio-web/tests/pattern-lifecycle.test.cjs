// Actual controller logic with a recording GPU stand-in. No browser or shader rendering.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const app = path.resolve(__dirname, "..");
const ts = require(path.join(app, "node_modules/typescript"));
const compile = (file) =>
  ts.transpileModule(fs.readFileSync(path.join(app, file), "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  }).outputText;
const settings = { exports: {} };
vm.runInNewContext(compile("src/components/ui/pattern-waves-settings.ts"), {
  module: settings,
  exports: settings.exports,
});
const frames = new Map();
const timers = new Map();
const idle = [];
const gpu = { compiling: false, linked: true };
let counter = 0,
  now = 0,
  observer,
  resizeObserver,
  mutationObserver,
  styleReads = 0,
  boundsReads = 0;
class EventTarget {
  handlers = new Map();
  addEventListener(name, fn) {
    this.handlers.set(name, fn);
  }
  removeEventListener(name) {
    this.handlers.delete(name);
  }
  emit(name, value = {}) {
    this.handlers.get(name)?.(value);
  }
}
const motion = Object.assign(new EventTarget(), { matches: false });
const coarse = Object.assign(new EventTarget(), { matches: false });
const window = Object.assign(new EventTarget(), {
  devicePixelRatio: 2,
  matchMedia(query) {
    return query.includes("reduced") ? motion : coarse;
  },
  setTimeout(fn) {
    timers.set(++counter, fn);
    return counter;
  },
  clearTimeout(id) {
    timers.delete(id);
  },
  requestIdleCallback(fn) {
    idle.push(fn);
  },
});
const document = Object.assign(new EventTarget(), {
  hidden: false,
  createElement() {
    return {
      getContext() {
        return {
          fillRect() {},
          getImageData() {
            return { data: [71, 156, 115, 255] };
          },
        };
      },
    };
  },
});
const sceneSurface = {
  style: {},
  hidden: false,
  inert: false,
  parentElement: null,
};
const hero = {
  style: {},
  hidden: false,
  inert: false,
  parentElement: sceneSurface,
};
const container = Object.assign(new EventTarget(), {
  dataset: {},
  style: {},
  parentElement: hero,
  hidden: false,
  inert: false,
  clientWidth: 390,
  clientHeight: 844,
  closest(selector) {
    return selector === "[data-hero]" ? hero : null;
  },
  getBoundingClientRect() {
    boundsReads++;
    return { left: 0, top: 0, width: 390, height: 844 };
  },
});
const canvas = new EventTarget();
const calls = {
  draw: [],
  clear: 0,
  destroy: 0,
  resize: [],
  surfaces: 0,
  waves: [],
  statusReads: 0,
};
const fakeSurface = (_canvas, wave) => {
  calls.surfaces++;
  calls.waves.push(wave);
  return {
    compiling() {
      return gpu.compiling;
    },
    // The question that freezes the page if the driver has not finished.
    complete() {
      calls.statusReads++;
      return gpu.linked;
    },
    draw(...args) {
      calls.draw.push(args);
    },
    clear() {
      calls.clear++;
    },
    destroy() {
      calls.destroy++;
    },
    resize(...args) {
      calls.resize.push(args);
    },
    hasRipples() {
      return true;
    },
  };
};
const moduleObject = { exports: {} };
const sandbox = {
  module: moduleObject,
  exports: moduleObject.exports,
  require(name) {
    if (name.includes("settings")) return settings.exports;
    if (name.includes("effect-visibility")) return visibility.exports;
    return {};
  },
  window,
  document,
  getComputedStyle: () => {
    styleReads++;
    return { visibility: container.style.visibility ?? "visible" };
  },
  fakeSurface,
  requestAnimationFrame(fn) {
    frames.set(++counter, fn);
    return counter;
  },
  cancelAnimationFrame(id) {
    frames.delete(id);
  },
  ResizeObserver: class {
    constructor(fn) {
      resizeObserver = { callback: fn, disconnected: false };
    }
    observe() {}
    disconnect() {
      resizeObserver.disconnected = true;
    }
  },
  IntersectionObserver: class {
    constructor(fn) {
      observer = { callback: fn, disconnected: false };
    }
    observe() {}
    disconnect() {
      observer.disconnected = true;
    }
  },
  MutationObserver: class {
    constructor(fn) {
      mutationObserver = { callback: fn, disconnected: false };
    }
    observe() {}
    disconnect() {
      mutationObserver.disconnected = true;
    }
  },
};
const visibility = { exports: {} };
vm.runInNewContext(compile("src/components/ui/effect-visibility.ts"), {
  ...sandbox,
  module: visibility,
  exports: visibility.exports,
});
vm.runInNewContext(
  compile("src/components/ui/pattern-waves-engine.ts") +
    "\ncreateSurface = fakeSurface;",
  sandbox,
);
const { createPatternWaves } = moduleObject.exports;
const c = createPatternWaves(container, canvas, { active: false });
const runIdle = () => idle.splice(0).forEach((fn) => fn());
const runTimers = () => {
  const batch = [...timers.values()];
  timers.clear();
  batch.forEach((fn) => fn());
};
const flush = (elapsed = 34) => {
  now += elapsed;
  const batch = [...frames.values()];
  frames.clear();
  batch.forEach((fn) => fn(now));
};
observer.callback([{ isIntersecting: true }]);
assert.equal(calls.surfaces, 0, "hydration does not wait for a GPU context");
runIdle();
assert.equal(calls.surfaces, 1, "shaders compile under the loader");
assert.equal(frames.size, 0, "loader does not start rendering");
assert.equal(calls.statusReads, 0, "the link status is read when drawing");
c.update({ active: true });
flush();
assert.equal(calls.surfaces, 1);
assert.equal(calls.draw.length, 1);
assert.equal(frames.size, 1, "visible waves continue");
assert.equal(calls.resize[0][2], 1.75, "desktop DPR is bounded");

// LandingStory makes the Hero inert as its content starts fading. The visible
// decorative background must retain its own clock, without restoring deformation.
const beforeFade = calls.draw.length;
const beforeFadeTime = calls.draw.at(-1)[3];
hero.inert = true;
mutationObserver.callback([{ target: hero, attributeName: "inert" }]);
c.setTerrainProgress(0);
flush();
flush();
assert.ok(
  calls.draw.length > beforeFade,
  "visible background keeps drawing beneath inert Hero",
);
assert.ok(
  calls.draw.at(-1)[3] > beforeFadeTime,
  "wave time advances throughout the fade",
);
assert.ok(
  calls.draw.slice(beforeFade).every((args) => args[9] === 0),
  "continued motion never enables the deformation shader",
);

// Only the Hero's inert attribute is excepted: real hiding and a menu-owned
// inert ancestor still pause the same running background immediately.
hero.hidden = true;
mutationObserver.callback([{ target: hero, attributeName: "hidden" }]);
const beforeHidden = calls.draw.length;
flush();
assert.equal(
  frames.size,
  0,
  "hidden Hero pauses even while its inert is excepted",
);
assert.equal(calls.draw.length, beforeHidden);
hero.hidden = false;
mutationObserver.callback([{ target: hero, attributeName: "hidden" }]);
flush();
sceneSurface.inert = true;
mutationObserver.callback([{ target: sceneSurface, attributeName: "inert" }]);
const beforeMenu = calls.draw.length;
flush();
assert.equal(frames.size, 0, "menu ancestor inert remains effective");
assert.equal(calls.draw.length, beforeMenu);
sceneSurface.inert = false;
mutationObserver.callback([{ target: sceneSurface, attributeName: "inert" }]);
flush();
container.style.visibility = "hidden";
mutationObserver.callback([{ target: container, attributeName: "style" }]);
const beforeCssHidden = calls.draw.length;
flush();
assert.equal(frames.size, 0, "CSS visibility still pauses a moving surface");
assert.equal(calls.draw.length, beforeCssHidden);
container.style.visibility = "visible";
mutationObserver.callback([{ target: container, attributeName: "style" }]);
flush();

c.update({ active: false });
const beforeInactive = calls.draw.length;
const pausedTime = calls.draw.at(-1)[3];
flush();
assert.equal(
  frames.size,
  0,
  "fully faded background stops via its active gate",
);
assert.equal(calls.draw.length, beforeInactive);
c.update({ active: true });
flush();
assert.ok(
  calls.draw.at(-1)[3] > pausedTime,
  "reverse resumes before Hero becomes interactive again",
);
assert.equal(hero.inert, true);
assert.equal(calls.draw.at(-1)[9], 0);

c.setExitProgress(0.45);
flush();
assert.equal(calls.draw.at(-1)[5], 0.45);
c.setExitProgress(1);
c.update({ active: false });
assert.equal(frames.size, 0);
assert.equal(calls.clear, 1, "complete exit clears synchronously");
assert.ok("patternExited" in container.dataset);
c.setExitProgress(0.45);
c.update({ active: true });
flush();
assert.equal(calls.surfaces, 1, "reverse reuses the GPU context");
assert.equal(calls.draw.at(-1)[5], 0.45);
c.setExitProgress(0);
flush();
motion.matches = true;
motion.emit("change");
flush();
assert.equal(frames.size, 0, "reduced motion draws once and stops");
assert.equal(
  hero.inert,
  true,
  "reduced motion also respects the inert Hero exception",
);
const staticTime = calls.draw.at(-1)[3];
window.emit("pointermove", { clientX: 100, clientY: 100 });
assert.equal(frames.size, 0, "reduced motion ignores pointer ripples");
assert.equal(calls.draw.at(-1)[3], staticTime);
c.update({ active: true });
assert.equal(
  frames.size,
  0,
  "identical active setter keeps static mode asleep",
);
const beforeStyle = styleReads;
for (let i = 0; i < 60; i++) {
  container.style.transform = `translateX(${i}px)`;
  mutationObserver.callback([{ target: container, attributeName: "style" }]);
}
assert.equal(
  styleReads,
  beforeStyle,
  "transforms do not force style resolution",
);
assert.equal(frames.size, 0, "transforms do not redraw a static surface");
const beforeResize = calls.resize.length;
resizeObserver.callback();
window.emit("resize");
assert.equal(frames.size, 0, "duplicate resize notifications do not redraw");
assert.equal(calls.resize.length, beforeResize);
container.style.visibility = "hidden";
mutationObserver.callback([{ target: container, attributeName: "style" }]);
assert.equal(frames.size, 0);
container.style.visibility = "visible";
mutationObserver.callback([{ target: container, attributeName: "style" }]);
flush();
assert.equal(frames.size, 0, "genuine visibility restores one static frame");
motion.matches = false;
motion.emit("change");
flush();
const beforeCursor = boundsReads;
for (let i = 0; i < 100; i++)
  window.emit("pointermove", { clientX: 10 + i, clientY: 100 });
assert.equal(boundsReads, beforeCursor, "pointer events defer the layout read");
flush();
assert.equal(
  boundsReads,
  beforeCursor + 1,
  "one bounds read handles 100 events",
);
assert.equal(
  calls.draw.at(-1)[6].x,
  109,
  "latest pointer position is preserved",
);
window.emit("blur");
const beforeFrames = calls.draw.length;
for (let i = 0; i < 60; i++) {
  container.style.transform = `translateX(${i}px)`;
  mutationObserver.callback([{ target: container, attributeName: "style" }]);
  flush(1000 / 60);
}
const rendered = calls.draw.length - beforeFrames;
assert.ok(
  rendered >= 29 && rendered <= 31,
  `30fps cap survives transforms: ${rendered}`,
);
document.hidden = true;
document.emit("visibilitychange");
assert.equal(frames.size, 0, "hidden tab pauses");
document.hidden = false;
document.emit("visibilitychange");
flush();
observer.callback([{ isIntersecting: false }]);
assert.equal(frames.size, 0, "offscreen pauses");
observer.callback([{ isIntersecting: true }]);
flush();
const resizes = calls.resize.length;
let prevented = false;
canvas.emit("webglcontextlost", {
  preventDefault() {
    prevented = true;
  },
});
assert.equal(prevented, true);
assert.equal(frames.size, 0);
canvas.emit("webglcontextrestored");
flush();
assert.equal(calls.surfaces, 2, "restoration recreates only the lost surface");
assert.equal(calls.resize.length, resizes + 1, "with its current size");
c.destroy();
assert.equal(frames.size, 0);
assert.equal(window.handlers.size, 0);
assert.equal(document.handlers.size, 0);
assert.equal(canvas.handlers.size, 0);
assert.equal(motion.handlers.size, 0);
assert.equal(observer.disconnected, true);
assert.equal(resizeObserver.disconnected, true);
assert.equal(mutationObserver.disconnected, true);

// First visit: the loader leaves while the driver is still compiling. Whatever
// happens meanwhile, the page neither draws nor asks for the link status.
hero.inert = false;
const mount = () => {
  const controller = createPatternWaves(container, canvas, { active: true });
  observer.callback([{ isIntersecting: true }]);
  runIdle();
  return controller;
};
gpu.compiling = true;
const slow = mount();
let draws = calls.draw.length;
const { statusReads } = calls;
for (let i = 1; i <= 5; i++) {
  container.clientWidth = 390 + i;
  resizeObserver.callback();
  window.emit("pointermove", { clientX: i, clientY: i });
  slow.setTerrainProgress(i / 10);
  slow.update({ active: i % 2 === 1 });
  runTimers();
  assert.equal(frames.size, 0, "no frame is requested while compiling");
}
assert.equal(calls.draw.length, draws);
assert.equal(calls.statusReads, statusReads, "nothing blocks the page");
assert.ok(!("patternReady" in container.dataset));
gpu.compiling = false;
runTimers();
assert.equal(timers.size, 0, "polling ends with the compilation");
flush();
assert.equal(calls.draw.length, draws + 1);
assert.equal(calls.resize.at(-1)[0], 395, "the latest size is drawn");
assert.equal(calls.draw.at(-1)[9], 0.5, "and the latest terrain");
assert.ok("patternReady" in container.dataset);

// The wave is part of the shader: another one compiles again, as after a loss.
const surfaces = calls.surfaces;
gpu.compiling = true;
slow.update({ wave: "ripple" });
assert.equal(calls.surfaces, surfaces + 1);
assert.notEqual(calls.waves.at(-1), calls.waves.at(-2));
assert.equal(frames.size, 0);
assert.ok(!("patternReady" in container.dataset));
canvas.emit("webglcontextlost", { preventDefault() {} });
assert.equal(timers.size, 0, "a lost context stops polling");
canvas.emit("webglcontextrestored");
assert.equal(timers.size, 1);
assert.equal(calls.waves.at(-1), calls.waves.at(-2), "the wave is kept");
slow.destroy();
assert.equal(timers.size, 0, "unmounting stops polling");
assert.equal(calls.destroy, calls.surfaces, "every surface is released");

// Reduced motion waits the same way, and then draws its only frame.
motion.matches = true;
const still = mount();
draws = calls.draw.length;
runTimers();
gpu.compiling = false;
runTimers();
flush();
flush();
assert.equal(calls.draw.length, draws + 1);
assert.equal(calls.draw.at(-1)[4], 1, "without an entrance");
assert.equal(frames.size, 0);
still.destroy();
motion.matches = false;

// A failed shader leaves the page without waves, as before.
gpu.linked = false;
const broken = mount();
draws = calls.draw.length;
flush();
broken.setTerrainProgress(0.5);
flush();
assert.equal(calls.draw.length, draws);
assert.equal(frames.size, 0);
assert.ok(!("patternReady" in container.dataset));
broken.destroy();
gpu.linked = true;

// Unmounting before the idle task creates no context. Browsers without idle
// tasks prepare the waves with a timer.
const before = calls.surfaces;
createPatternWaves(container, canvas, {}).destroy();
runIdle();
assert.equal(calls.surfaces, before);
window.requestIdleCallback = undefined;
const older = mount();
assert.equal(calls.surfaces, before);
runTimers();
assert.equal(calls.surfaces, before + 1);
older.destroy();
assert.equal(calls.destroy, calls.surfaces);
console.log(
  "PASS: PatternWaves lifecycle and real visibility observer: inert Hero fade keeps moving without deformation; menu/hidden/inactive pause; reverse, reduced motion and cleanup; 100 pointer events/1 bounds read; 60 transforms/0 style reads; 30 draws/60 refreshes; no draw or link status read while shaders compile. GPU stand-in, no visual assertions.",
);
