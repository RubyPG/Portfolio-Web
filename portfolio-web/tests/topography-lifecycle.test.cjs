// Runs the supplied renderer's real lifecycle with a recording WebGL stand-in.
// Shader appearance is checked separately in the real browser.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs
  .readFileSync(
    path.join(__dirname, "../src/components/ui/topography-engine.js"),
    "utf8",
  )
  .replace("export function createTopography", "function createTopography");
const PARALLEL = "KHR_parallel_shader_compile";

class Target {
  handlers = new Map();
  addEventListener(name, fn) {
    this.handlers.set(name, fn);
  }
  removeEventListener(name) {
    this.handlers.delete(name);
  }
  emit(name, event = {}) {
    this.handlers.get(name)?.(event);
  }
}

function setup({
  gpu = true,
  reduced = false,
  floatTargets = true,
  parallel = true,
  links = () => true,
} = {}) {
  const frames = new Map();
  const idle = new Map();
  const timers = new Map();
  // While the driver compiles, any other question freezes the page.
  const driver = {
    compiling: false,
    enabled: false,
    waits: [],
    programs: new Set(),
  };
  const fragments = [];
  const waiting =
    (name, answer) =>
    (...args) => {
      if (driver.compiling) driver.waits.push(name);
      return answer(...args);
    };
  const observers = [];
  const uniforms = new Map();
  const trackedUniforms = [
    "uCamFrac",
    "uMorph",
    "uPulses",
    "uBase",
    "uCell",
    "uViewProj",
    "uFocus",
    "uHeights",
  ];
  let programCount = 0,
    currentProgram = null,
    terrainFrames = 0,
    fieldFrames = 0,
    matrixUploads = 0,
    bufferWrites = 0;
  let id = 0,
    now = 0,
    draws = 0,
    bounds = 0;
  const motion = Object.assign(new Target(), { matches: reduced });
  const window = Object.assign(new Target(), {
    devicePixelRatio: 3,
    matchMedia: () => motion,
    requestIdleCallback(fn) {
      idle.set(++id, fn);
      return id;
    },
    cancelIdleCallback(token) {
      idle.delete(token);
    },
    setTimeout(fn) {
      timers.set(++id, fn);
      return id;
    },
    clearTimeout(token) {
      timers.delete(token);
    },
  });
  const document = Object.assign(new Target(), {
    hidden: false,
    documentElement: new Target(),
  });
  const container = {
    dataset: {},
    clientWidth: 390,
    clientHeight: 844,
    getBoundingClientRect() {
      bounds++;
      return { left: 0, top: 0, width: 390, height: 844 };
    },
  };
  let constant = 0;
  const gl = new Proxy(
    {
      isContextLost: () => false,
      getExtension(name) {
        if (name === PARALLEL) {
          driver.enabled = true;
          return parallel ? { COMPLETION_STATUS_KHR: PARALLEL } : null;
        }
        return name === "EXT_color_buffer_float" && !floatTargets ? null : {};
      },
      createShader: (type) => ({ type }),
      shaderSource({ type }, text) {
        if (type === gl.FRAGMENT_SHADER) fragments.push(text);
      },
      createProgram() {
        const program = { id: ++programCount };
        driver.programs.add(program);
        return program;
      },
      linkProgram() {
        // Enabled later, asking whether this link is ready would also wait.
        if (!driver.enabled) driver.waits.push("linkProgram");
      },
      deleteProgram: (program) => driver.programs.delete(program),
      useProgram(program) {
        currentProgram = program;
      },
      getShaderParameter: waiting("getShaderParameter", () => true),
      getProgramParameter(program, flag) {
        if (flag === PARALLEL) return !driver.compiling;
        if (driver.compiling) driver.waits.push("getProgramParameter");
        return flag === gl.ACTIVE_UNIFORMS
          ? trackedUniforms.length
          : links(program.id);
      },
      getActiveUniform: waiting("getActiveUniform", (_, index) => ({
        name: trackedUniforms[index],
      })),
      getUniformLocation: waiting(
        "getUniformLocation",
        (program, name) => `${program.id}:${name}`,
      ),
      uniform1f(location, value) {
        uniforms.set(location, value);
      },
      uniform2f(location, x, y) {
        uniforms.set(location, [x, y]);
      },
      uniform3f(location, x, y, z) {
        uniforms.set(location, [x, y, z]);
      },
      uniformMatrix4fv() {
        matrixUploads++;
      },
      drawArrays: waiting("drawArrays", () => {
        draws++;
        // The relief takes two passes: the second one fills the heights.
        if (currentProgram?.id === 2 && uniforms.get("2:uHeights") === 1)
          fieldFrames++;
      }),
      drawArraysInstanced: waiting("drawArraysInstanced", () => {
        draws++;
        if (currentProgram?.id === 1) terrainFrames++;
      }),
    },
    {
      get(object, key) {
        if (key in object) return object[key];
        if (/^[A-Z_0-9]+$/.test(key)) return (object[key] = ++constant);
        return (object[key] = () => ({}));
      },
    },
  );
  const canvas = Object.assign(new Target(), {
    width: 1,
    height: 1,
    getContext: () => (gpu ? gl : null),
  });
  let width = 1,
    height = 1;
  Object.defineProperties(canvas, {
    width: {
      get: () => width,
      set: (value) => {
        width = value;
        bufferWrites++;
      },
    },
    height: {
      get: () => height,
      set: (value) => {
        height = value;
        bufferWrites++;
      },
    },
  });
  class Observer {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      observers.push(this);
    }
    observe() {}
    disconnect() {
      this.disconnected = true;
    }
  }
  const context = vm.createContext({
    window,
    document,
    ResizeObserver: Observer,
    IntersectionObserver: Observer,
    requestAnimationFrame(fn) {
      frames.set(++id, fn);
      return id;
    },
    cancelAnimationFrame(token) {
      frames.delete(token);
    },
  });
  vm.runInContext(`${source}\nthis.create = createTopography;`, context);
  const run = (queue) => {
    const current = [...queue.values()];
    queue.clear();
    current.forEach((fn) => fn());
  };
  return {
    /** Ready at once, unless the driver is still compiling. */
    create(p = 1, active = false) {
      const controller = context.create(container, canvas, p, active);
      run(timers);
      return controller;
    },
    /** The next look at the driver. */
    check: () => run(timers),
    rest: () => run(idle),
    frame(elapsed = 1000 / 30) {
      now += elapsed;
      const current = [...frames.values()];
      frames.clear();
      current.forEach((fn) => fn(now));
    },
    get draws() {
      return draws;
    },
    get bounds() {
      return bounds;
    },
    get terrainFrames() {
      return terrainFrames;
    },
    get fieldFrames() {
      return fieldFrames;
    },
    get matrixUploads() {
      return matrixUploads;
    },
    get bufferWrites() {
      return bufferWrites;
    },
    uniforms,
    frames,
    idle,
    timers,
    driver,
    fragments,
    observers,
    window,
    document,
    canvas,
    container,
    motion,
  };
}

test("terrain renders only while its scene is active; batches pointer geometry and caps mobile DPR", () => {
  const h = setup();
  const c = h.create();
  assert.equal(h.frames.size, 0);
  assert.equal(h.terrainFrames, 1, "a paused scene only keeps its picture");
  assert.equal(h.canvas.width, Math.round(390 * 1.25));
  c.setActive(true);
  h.frame();
  assert.equal(h.terrainFrames, 2);
  const before = h.bounds;
  for (let i = 0; i < 100; i++)
    h.window.emit("pointermove", { clientX: 100 + i, clientY: 200 });
  assert.equal(h.bounds, before);
  h.frame();
  assert.equal(h.bounds, before + 1);
  c.setActive(false);
  const paused = h.draws;
  h.frame();
  assert.equal(h.frames.size, 0);
  assert.equal(h.draws, paused);
  c.destroy();
});

test("a scene covered before its first frame, or resized while paused, keeps its picture", () => {
  const h = setup();
  const c = h.create(0);
  h.rest();
  h.check();
  assert.equal(h.terrainFrames, 0, "nothing is drawn at Hero");
  c.setProgress(1);
  c.setActive(true);
  c.setActive(false);
  assert.equal(h.terrainFrames, 1, "one frame stays behind the cover");
  assert.equal(h.frames.size, 0);
  c.setActive(true);
  h.frame();
  c.setActive(false);
  assert.equal(h.terrainFrames, 2, "a drawn scene pauses without another one");
  h.container.clientWidth = 844;
  h.observers[0].callback();
  assert.equal(h.terrainFrames, 3, "a new size empties the canvas");
  assert.equal(h.frames.size, 0, "and the scene is still paused");
  c.destroy();
});

test("terrain pauses at Hero, offscreen, and in a hidden document, and cleans all listeners", () => {
  const h = setup();
  const c = h.create(1, true);
  c.setProgress(0);
  assert.equal(h.frames.size, 0);
  c.setProgress(0.5);
  assert.equal(h.frames.size, 1);
  h.observers[1].callback([{ isIntersecting: false }]);
  assert.equal(h.frames.size, 0);
  h.observers[1].callback([{ isIntersecting: true }]);
  assert.equal(h.frames.size, 1);
  h.document.hidden = true;
  h.document.emit("visibilitychange");
  assert.equal(h.frames.size, 0);
  c.destroy();
  assert.ok(h.observers.every((observer) => observer.disconnected));
  assert.equal(h.window.handlers.size, 0);
  assert.equal(h.document.handlers.size, 0);
  assert.equal(h.canvas.handlers.size, 0);
  assert.equal(h.motion.handlers.size, 0);
});

test("reduced motion settles to one static terrain and disabled GPU retains the fallback", () => {
  const h = setup({ reduced: true });
  const c = h.create(1, true);
  for (let i = 0; i < 90; i++) h.frame();
  assert.equal(h.frames.size, 0);
  const staticDraws = h.draws;
  h.window.emit("pointermove", { clientX: 200, clientY: 200 });
  h.frame();
  assert.equal(h.draws, staticDraws);
  c.destroy();
  const fallback = setup({ gpu: false });
  const missing = fallback.create(1, true);
  assert.equal(fallback.container.dataset.topographyReady, undefined);
  assert.equal(fallback.frames.size, 0);
  missing.setProgress(0.6);
  missing.destroy();
});

test("context restoration rebuilds terrain once; unmount cancels delayed preparation", () => {
  const h = setup();
  const c = h.create(1, true);
  let prevented = false;
  h.canvas.emit("webglcontextlost", {
    preventDefault() {
      prevented = true;
    },
  });
  assert.ok(prevented);
  assert.equal(h.frames.size, 0);
  assert.equal(h.container.dataset.topographyReady, undefined);
  h.canvas.emit("webglcontextrestored");
  h.check();
  assert.equal(h.container.dataset.topographyReady, "");
  assert.equal(h.frames.size, 1);
  c.destroy();
  const delayed = setup();
  const next = delayed.create(0, false);
  assert.equal(delayed.idle.size, 1);
  next.destroy();
  assert.equal(delayed.idle.size, 0);
  assert.equal(delayed.frames.size, 0);
});

test("terrain pacing targets 60 frames across 60, 90 and 120 Hz without changing travel speed", () => {
  const positions = [];
  for (const hz of [60, 90, 120]) {
    const h = setup();
    const c = h.create();
    c.setActive(true);
    for (let i = 0; i < hz * 2; i++) h.frame(1000 / hz);
    assert.ok(
      h.terrainFrames >= 119 && h.terrainFrames <= 121,
      `${hz}Hz: ${h.terrainFrames} frames in two seconds`,
    );
    positions.push(h.uniforms.get("1:uCamFrac"));
    assert.equal(h.frames.size, 1, "only one future frame is scheduled");
    c.destroy();
  }
  for (const position of positions.slice(1)) {
    assert.ok(
      Math.abs(position[1] - positions[0][1]) < 0.001,
      "motion remains based on elapsed time",
    );
  }
});

test("passive frames reuse the height field and camera; sculpt interaction invalidates immediately", () => {
  const h = setup();
  const c = h.create();
  c.setActive(true);
  for (let i = 0; i < 120; i++) h.frame(1000 / 60);
  assert.ok(
    h.fieldFrames <= h.terrainFrames * 0.6,
    "height updates are shared by consecutive contour frames",
  );
  assert.equal(
    h.matrixUploads,
    1,
    "static camera uploads once while the terrain glides",
  );
  h.window.emit("pointermove", { clientX: 195, clientY: 422 });
  h.frame(1000 / 60);
  const before = h.fieldFrames;
  for (let i = 0; i < 10; i++) h.frame(1000 / 60);
  assert.equal(
    h.fieldFrames - before,
    10,
    "active sculpt refreshes the height field every contour frame",
  );
  c.destroy();
});

test("duplicate resize and activity notifications do not clear or redraw a static scene", () => {
  const h = setup({ reduced: true });
  const c = h.create(1, true);
  for (let i = 0; i < 90; i++) h.frame();
  const before = { draws: h.draws, writes: h.bufferWrites };
  h.observers[0].callback();
  h.observers[0].callback();
  c.setActive(true);
  h.frame();
  assert.equal(h.bufferWrites, before.writes);
  assert.equal(h.draws, before.draws);
  assert.equal(h.frames.size, 0);
  h.container.clientWidth = 768;
  h.observers[0].callback();
  assert.ok(
    h.bufferWrites > before.writes,
    "a real size change still resizes the drawing buffer",
  );
  assert.ok(h.draws > before.draws);
  c.destroy();
});

test("autofocus returns promptly after the pointer leaves, while sculpt trails can keep settling", () => {
  const h = setup();
  const c = h.create(1, true);
  const restingFocus = h.uniforms.get("1:uFocus")[0];
  h.window.emit("pointermove", { clientX: 10, clientY: 10 });
  for (let i = 0; i < 60; i++) h.frame(1000 / 60);
  const hoverDistance = Math.abs(h.uniforms.get("1:uFocus")[0] - restingFocus);
  assert.ok(hoverDistance > 0.5, "hover actually changes the focus plane");
  h.document.documentElement.emit("pointerleave");
  for (let i = 0; i < 45; i++) h.frame(1000 / 60);
  assert.ok(
    Math.abs(h.uniforms.get("1:uFocus")[0] - restingFocus) <
      hoverDistance * 0.2,
    "focus returns within 750ms instead of waiting for the retained hit to expire",
  );
  c.destroy();
});

test("the non-floating WebGL path retains a bounded 30fps cadence without height-cache passes", () => {
  const h = setup({ floatTargets: false });
  const c = h.create();
  c.setActive(true);
  for (let i = 0; i < 120; i++) h.frame(1000 / 120);
  assert.ok(h.terrainFrames >= 29 && h.terrainFrames <= 31);
  assert.equal(h.fieldFrames, 0);
  c.destroy();
});

test("the page never asks about shaders that are still compiling, and the SVG stays until they are ready", () => {
  const h = setup();
  h.driver.compiling = true;
  const c = h.create(0);
  h.rest();
  for (let i = 0; i < 40; i++) h.check();
  assert.equal(h.driver.programs.size, 3, "all of them were sent together");
  assert.deepEqual(h.driver.waits, []);
  assert.equal(h.container.dataset.topographyReady, undefined);
  h.driver.compiling = false;
  h.check();
  assert.equal(h.container.dataset.topographyReady, "");
  assert.equal(h.timers.size, 0, "nobody keeps asking");
  assert.equal(h.draws, 0, "and Hero still draws nothing");
  c.destroy();
  assert.equal(h.driver.programs.size, 0);
});

test("reaching Projects before the terrain is ready keeps its progress and activity", () => {
  const h = setup();
  h.driver.compiling = true;
  const c = h.create(0);
  h.rest();
  c.setProgress(1);
  c.setActive(true);
  h.check();
  h.frame();
  assert.deepEqual(h.driver.waits, []);
  assert.equal(h.driver.programs.size, 3, "it does not start again");
  assert.equal(h.container.dataset.topographyReady, undefined);
  h.driver.compiling = false;
  h.check();
  assert.equal(h.container.dataset.topographyReady, "");
  assert.equal(h.terrainFrames, 1, "drawn before the SVG goes");
  h.frame();
  h.frame();
  assert.equal(h.terrainFrames, 3, "and moving");
  c.destroy();
});

test("a terrain that is ready behind an open menu or in a hidden tab still gets its picture", () => {
  for (const hidden of [false, true]) {
    const h = setup();
    h.driver.compiling = true;
    const c = h.create(0);
    c.setProgress(1);
    c.setActive(true);
    c.setActive(false);
    h.document.hidden = hidden;
    h.driver.compiling = false;
    h.check();
    assert.equal(h.container.dataset.topographyReady, "");
    assert.equal(h.terrainFrames, hidden ? 0 : 1);
    h.document.hidden = false;
    h.document.emit("visibilitychange");
    for (let i = 0; i < 3; i++) h.frame();
    assert.equal(h.terrainFrames, 1, "one picture, not an animation");
    assert.equal(h.frames.size, 0);
    c.destroy();
  }
});

test("losing the context or leaving while the terrain compiles drops what was pending", () => {
  const h = setup();
  h.driver.compiling = true;
  const c = h.create(1, true);
  h.canvas.emit("webglcontextlost", { preventDefault() {} });
  assert.equal(h.timers.size, 0);
  assert.equal(h.driver.programs.size, 0);
  h.canvas.emit("webglcontextrestored");
  assert.equal(h.timers.size, 1);
  assert.equal(h.driver.programs.size, 3, "sent again");
  h.driver.compiling = false;
  h.check();
  assert.equal(h.container.dataset.topographyReady, "");
  c.destroy();
  const left = setup();
  left.driver.compiling = true;
  left.create(1, true).destroy();
  assert.equal(left.timers.size, 0);
  assert.equal(left.driver.programs.size, 0);
  assert.equal(left.container.dataset.topographyReady, undefined);
});

test("shaders that fail leave the SVG for good; without the relief passes the terrain goes on", () => {
  const h = setup({ links: () => false });
  const c = h.create(0);
  h.rest();
  h.check();
  c.setProgress(1);
  c.setActive(true);
  h.frame();
  assert.equal(h.container.dataset.topographyReady, undefined);
  assert.equal(h.draws, 0);
  assert.equal(h.timers.size, 0, "it does not try again");
  assert.equal(h.driver.programs.size, 0);
  c.destroy();
  const flat = setup({ links: (id) => id === 1 });
  flat.create(1, true).destroy();
  assert.equal(flat.fieldFrames, 0);
  assert.equal(flat.terrainFrames, 1);
});

test("a browser that cannot tell when the shaders are ready asks once, as before", () => {
  const h = setup({ parallel: false });
  h.driver.compiling = true;
  const c = h.create(1, true);
  assert.equal(h.container.dataset.topographyReady, "");
  assert.equal(h.timers.size, 0);
  c.destroy();
});

test("each shader fills a single texture", () => {
  // Chrome on Windows compiles one with several outputs again, and on the
  // spot, when it first draws: a jump on the first way to Projects.
  const h = setup();
  h.create().destroy();
  assert.equal(h.fragments.length, 3);
  for (const text of h.fragments)
    assert.equal(text.match(/^(layout\(.*\) )?out /gm).length, 1);
});
