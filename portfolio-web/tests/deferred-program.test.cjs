// The real engines and the real OGL over a recording WebGL2 stand-in. While the
// driver compiles, any other question freezes the page: nobody may ask one.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");
const vm = require("node:vm");
const app = path.resolve(__dirname, "..");
const PARALLEL = "KHR_parallel_shader_compile";
const TYPES = {
  float: 5126,
  vec2: 35664,
  vec3: 35665,
  vec4: 35666,
  int: 5124,
  sampler2D: 35678,
};

const compile = (relative) =>
  ts.transpileModule(fs.readFileSync(path.join(app, relative), "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  }).outputText;

/** Lists what the sources declare, as the driver would once compiled. */
const activeUniforms = (text) =>
  [...text.matchAll(/^uniform (\w+) ([^;]+);/gm)].flatMap(([, type, names]) =>
    names.split(",").map((name) => ({
      name: name.trim().replace(/\[\d+\]$/, "[0]"),
      type: TYPES[type],
    })),
  );
const activeAttributes = (text) => [
  ...[...text.matchAll(/^in \w+ (\w+);/gm)].map(([, name]) => ({ name })),
  ...(text.includes("gl_VertexID") ? [{ name: "gl_VertexID" }] : []),
];

function createGpu({ parallel = true, linked = true } = {}) {
  const gpu = { compiling: true, waits: [], programs: 0, draws: 0 };
  const waiting =
    (name, answer) =>
    (...args) => {
      if (gpu.compiling) gpu.waits.push(name);
      return answer(...args);
    };
  const sources = (program, type) =>
    program.shaders.find((shader) => shader.type === type).source;
  const methods = {
    isContextLost: () => false,
    getExtension: (name) =>
      name !== PARALLEL
        ? { loseContext() {} }
        : parallel
          ? { COMPLETION_STATUS_KHR: name }
          : null,
    checkFramebufferStatus: () => "FRAMEBUFFER_COMPLETE",
    createShader: (type) => ({ type }),
    shaderSource: (shader, text) => (shader.source = text),
    createProgram: () => ({ id: ++gpu.programs, shaders: [] }),
    attachShader: (program, shader) => program.shaders.push(shader),
    getProgramParameter(program, flag) {
      if (flag === PARALLEL) return !gpu.compiling;
      if (gpu.compiling) gpu.waits.push(flag);
      if (flag === "ACTIVE_UNIFORMS")
        return activeUniforms(sources(program, "FRAGMENT_SHADER")).length;
      if (flag === "ACTIVE_ATTRIBUTES")
        return activeAttributes(sources(program, "VERTEX_SHADER")).length;
      return linked;
    },
    getShaderParameter: waiting("getShaderParameter", () => linked),
    getShaderInfoLog: waiting("getShaderInfoLog", ({ type }) =>
      linked ? "" : `${type} log`,
    ),
    getProgramInfoLog: waiting("getProgramInfoLog", () => "link log"),
    getActiveUniform: waiting(
      "getActiveUniform",
      (program, i) => activeUniforms(sources(program, "FRAGMENT_SHADER"))[i],
    ),
    getActiveAttrib: waiting(
      "getActiveAttrib",
      (program, i) => activeAttributes(sources(program, "VERTEX_SHADER"))[i],
    ),
    getUniformLocation: waiting("getUniformLocation", ({ id }, name) => ({
      id,
      name,
    })),
    getAttribLocation: waiting("getAttribLocation", (_program, name) =>
      ["position", "uv"].indexOf(name),
    ),
    drawArrays: waiting("drawArrays", () => gpu.draws++),
  };
  gpu.gl = new Proxy(methods, {
    get(object, key) {
      if (key in object) return object[key];
      return /^[A-Z][A-Z0-9_]+$/.test(String(key)) ? key : () => ({});
    },
  });
  return gpu;
}

/** Just enough page for either engine to mount, wait and draw. */
function createPage(ogl, gpu) {
  const timers = new Map();
  const frames = new Map();
  const idle = [];
  const intersections = [];
  let token = 0;
  let now = 0;
  const events = { addEventListener() {}, removeEventListener() {} };
  const element = (extra) => ({
    ...events,
    style: {},
    dataset: {},
    hidden: false,
    inert: false,
    parentElement: null,
    clientWidth: 90,
    clientHeight: 60,
    closest: () => null,
    getAttribute: () => null,
    appendChild() {},
    remove() {},
    ...extra,
  });
  const createCanvas = () => {
    const canvas = element({
      width: 1,
      height: 1,
      getContext(type) {
        if (type === "webgl2") return Object.assign(gpu.gl, { canvas });
        return {
          fillRect() {},
          drawImage() {},
          getImageData: (_x, _y, width, height) => ({
            data: new Uint8ClampedArray(width * height * 4).fill(255),
          }),
        };
      },
    });
    return canvas;
  };
  const observer = (list) =>
    class {
      constructor(callback) {
        list.push(callback);
      }
      observe() {}
      disconnect() {}
    };
  const schedule = (queue) => (callback) => {
    queue.set(++token, callback);
    return token;
  };
  const run = (queue, ...args) => {
    const callbacks = [...queue.values()];
    queue.clear();
    callbacks.forEach((callback) => callback(...args));
  };
  const context = vm.createContext({
    console,
    devicePixelRatio: 1,
    performance: { now: () => now },
    window: {
      ...events,
      devicePixelRatio: 1,
      matchMedia: () => ({ ...events, matches: false }),
      setTimeout: schedule(timers),
      clearTimeout: (id) => timers.delete(id),
      requestIdleCallback: (callback) => idle.push(callback),
    },
    document: { ...events, hidden: false, createElement: createCanvas },
    getComputedStyle: () => ({ visibility: "visible" }),
    requestAnimationFrame: schedule(frames),
    cancelAnimationFrame: (id) => frames.delete(id),
    ResizeObserver: observer([]),
    MutationObserver: observer([]),
    IntersectionObserver: observer(intersections),
  });
  const modules = new Map([["ogl", ogl]]);
  const load = (name) => {
    if (!modules.has(name)) {
      const file = name
        .replace("@/", "src/")
        .replace("./", "src/components/ui/");
      const loaded = { exports: {} };
      vm.runInContext(
        `(function (module, exports, require) {${compile(`${file}.ts`)}\n})`,
        context,
      )(loaded, loaded.exports, load);
      modules.set(name, loaded.exports);
    }
    return modules.get(name);
  };
  return {
    load,
    timers,
    container: element({ parentElement: element() }),
    canvas: createCanvas(),
    idle: () => idle.splice(0).forEach((callback) => callback()),
    see: () =>
      intersections.forEach((callback) => callback([{ isIntersecting: true }])),
    /** One poll and one frame. */
    step() {
      run(timers);
      run(frames, (now += 50));
    },
  };
}

const VERTEX = `in vec2 uv;
in vec2 position;
void main() { gl_Position = vec4(position + uv, gl_VertexID, 1.); }`;
const FRAGMENT = `uniform vec2 uSize, uFrom;
uniform vec4 uBursts[4];
uniform sampler2D tImage;`;

const locations = ({ uniformLocations, attributeLocations, attributeOrder }) =>
  JSON.stringify([
    [...uniformLocations].map(([info, location]) => [info, location.name]),
    [...attributeLocations],
    attributeOrder,
  ]);

test("a deferred program waits for nothing and ends like OGL's own", async () => {
  const ogl = await import("ogl");
  const gpu = createGpu();
  const { load } = createPage(ogl, gpu);
  const { DeferredProgram } = load("./deferred-program");
  const options = { vertex: VERTEX, fragment: FRAGMENT };
  gpu.gl.canvas = {};
  const program = new DeferredProgram(gpu.gl, options);
  assert.equal(program.compiling(), true);
  assert.deepEqual(gpu.waits, []);
  gpu.compiling = false;
  assert.equal(program.compiling(), false);
  assert.equal(program.complete(), true);
  assert.equal(program.attributeOrder, "positionuv");
  assert.equal(locations(program), locations(new ogl.Program(gpu.gl, options)));
});

test("a failed shader is reported, and a browser that cannot poll is not kept waiting", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const gpu = createGpu({ parallel: false, linked: false });
  const { load } = createPage(await import("ogl"), gpu);
  const { DeferredProgram } = load("./deferred-program");
  gpu.gl.canvas = {};
  const program = new DeferredProgram(gpu.gl, {
    vertex: VERTEX,
    fragment: FRAGMENT,
  });
  assert.equal(program.compiling(), false);
  assert.deepEqual(gpu.waits, [], "submitting still asks nothing");
  gpu.compiling = false;
  assert.equal(program.complete(), false);
  assert.deepEqual(
    [...warn.mock.calls[0].arguments],
    ["link log", "VERTEX_SHADER log", "FRAGMENT_SHADER log"],
  );
});

test("PatternWaves compiles under the loader without freezing the page", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const gpu = createGpu();
  const page = createPage(await import("ogl"), gpu);
  const { createPatternWaves } = page.load("./pattern-waves-engine");
  const waves = createPatternWaves(page.container, page.canvas, {
    active: false,
  });
  page.idle();
  assert.equal(gpu.programs, 3);
  page.see();
  waves.update({ active: true });
  for (let i = 0; i < 5; i++) page.step();
  assert.deepEqual(gpu.waits, []);
  assert.equal("patternReady" in page.container.dataset, false);
  gpu.compiling = false;
  for (let i = 0; i < 5; i++) page.step();
  assert.equal(gpu.draws, 0, "the graphics driver still needs a moment");
  page.step();
  assert.equal(gpu.draws, 2, "field and marks");
  assert.equal("patternReady" in page.container.dataset, true);
  assert.equal(page.timers.size, 0);
  assert.equal(warn.mock.callCount(), 0, "every uniform has its value");
  waves.destroy();
});

test("DitherVeil compiles without freezing the page", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const gpu = createGpu();
  const page = createPage(await import("ogl"), gpu);
  const { createDitherVeil } = page.load("./dither-veil");
  let ready = 0;
  const veil = createDitherVeil(
    page.container,
    {},
    {
      inkColor: "#27563f",
      paperColor: "#e4eae8",
      pixelSize: 1,
      revealRadius: 200,
      softness: 0.6,
      linger: 1,
      onReady: () => ready++,
      onFallback() {},
    },
  );
  assert.equal(gpu.programs, 2);
  for (let i = 0; i < 5; i++) page.step();
  assert.deepEqual(gpu.waits, []);
  assert.equal(ready, 0);
  gpu.compiling = false;
  page.step();
  assert.equal(gpu.draws, 2, "mask and view");
  assert.equal(ready, 1);
  assert.equal(page.timers.size, 0);
  assert.equal(warn.mock.callCount(), 0, "every uniform has its value");
  veil.destroy();
});
