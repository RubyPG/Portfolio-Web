// Data and pure logic of the Loops n' Grooves presentation. No browser needed.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");

const folder = "src/components/case-studies/loops-grooves";
function load(name, dependencies = {}, from = folder) {
  const loaded = { exports: {} };
  new Function(
    "exports",
    "require",
    "module",
    ts.transpileModule(
      fs.readFileSync(path.join(__dirname, "..", from, `${name}.ts`), "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText,
  )(loaded.exports, (request) => dependencies[request], loaded);
  return loaded.exports;
}

const { levels } = load("history");
const signal = load("signal");
const route = load("order-route");
const system = load("system", { "./signal": signal });
const panel = load("panel");
const method = load("method", { "./signal": signal });
const tour = load("tour");
const { nextTab } = load("tabs");

/** The signals of a step, in groups that leave at the same time. */
const movesOf = ({ signals }) => signals.map((move) => [move].flat());
const signalsOf = (step) => movesOf(step).flat();
const box = (x, y, width, height) => ({ x, y, width, height });

test("The record has a groove for each commit, and all of them show", () => {
  assert.equal(levels.length, 176);
  assert.equal(Math.max(...levels), 1);
  for (const level of levels) assert.ok(level > 0 && level <= 1);
});

test("A shared link says the same as the cover, and the shop is one click away", () => {
  const opening = fs.readFileSync(
    path.join(__dirname, "..", folder, "Opening.tsx"),
    "utf8",
  );
  const [, lines] = opening.match(/lines=\{(\[[^\]]+\])\}/);
  const { projects, projectTitle } = load(
    "projects",
    {
      "@/lib/asset-path": { assetPath: (value) => value },
      "@/lib/project-media": { getProjectMedia: () => [] },
    },
    "src/data",
  );
  const project = projects.find(({ slug }) => slug === "loops-grooves");
  assert.equal(
    `${project.share.title}.`.toLowerCase(),
    `${project.title}: ${JSON.parse(lines).join(" ")}`.toLowerCase(),
  );
  assert.equal(projectTitle(project), `${project.share.title} · RubenPG`);
  assert.equal(new URL(project.website).protocol, "https:");
});

test("A string only swings behind the signal, and its ends never move", () => {
  const length = 300;
  for (let head = 0; head <= 4; head += 0.05) {
    assert.ok(Math.abs(signal.swing(0, head, length)) < 1e-9);
    assert.ok(Math.abs(signal.swing(1, head, length)) < 1e-9);
    for (let place = 0; place <= 1; place += 0.05)
      if (place >= head) assert.equal(signal.swing(place, head, length), 0);
  }
  for (const seconds of [0, 0.2, 1])
    for (const end of [0, 1])
      assert.ok(Math.abs(signal.ring(end, seconds)) < 1e-9);

  const line = signal.measure(
    signal.straight({ x: 0, y: 0 }, { x: length, y: 0 }),
  );
  assert.ok(Math.abs(line.length - length) < 0.01);
  assert.equal(signal.isSettled({ head: 1 }, line), false);
  assert.equal(signal.isSettled({ head: 3 }, line), true);
  assert.equal(signal.isSettled({ head: 3, chord: 0.5 }, line), false);
  assert.notEqual(signal.trace(line, { head: 0.7 }), signal.trace(line));
  // Settled, it draws the string at rest whatever it was doing.
  const still = signal.settle({ head: 0.4, reverse: true, chord: 0.1 });
  assert.equal(signal.isSettled(still, line), true);
  assert.equal(signal.settle(undefined), undefined);
  // It counts as still only when no movement can be seen any more.
  for (let head = 1; head < 5; head += 0.02)
    if (signal.isSettled({ head }, line))
      for (let place = 0; place <= 1; place += 0.02)
        assert.ok(Math.abs(signal.swing(place, head, length)) < 0.25);
  for (let place = 0; place <= 1; place += 0.02)
    assert.ok(Math.abs(signal.ring(place, 1.6)) < 0.25);
});

test("Curves join their two ends, and the loop goes the shorter way round", () => {
  const near = (point, x, y) =>
    assert.ok(Math.hypot(point.x - x, point.y - y) < 1e-6);
  const west = { x: 16, y: 50 };
  const north = { x: 50, y: 16 };
  for (const curve of [
    signal.straight(west, north),
    signal.over(west, north, 20),
    signal.arc({ x: 50, y: 50 }, west, north),
    signal.cable(west, north, "x"),
    signal.cable(west, north, "y"),
  ]) {
    near(curve(0), west.x, west.y);
    near(curve(1), north.x, north.y);
  }
  const loop = signal.measure(signal.arc({ x: 50, y: 50 }, west, north));
  assert.ok(Math.abs(loop.length - (34 * Math.PI) / 2) < 0.1, "a quarter");
});

test("Strings between boxes end under them, and leave the words beside them alone", () => {
  const inside = (point, { x, y, width, height }) =>
    assert.ok(
      Math.abs(point.x - x) < width / 2 && Math.abs(point.y - y) < height / 2,
    );
  const pad = box(34, 334, 68, 68);
  for (const piece of [
    box(53, 600, 107, 74),
    box(289, 600, 107, 74),
    box(289, 200, 107, 74),
  ]) {
    const curve = signal.along(pad, piece);
    inside(curve(0), pad);
    inside(curve(1), piece);
    // It goes straight along the text until it has only the gap to cross.
    for (let place = 0; place <= 1; place += 0.01) {
      const { x, y } = curve(place);
      const gap = Math.abs(y - piece.y) - piece.height / 2;
      if (gap > 75) assert.equal(x, pad.x, `${gap} px before the piece`);
    }
  }
  for (const piece of [box(360, 250, 187, 70), box(-300, 420, 187, 70)]) {
    const curve = signal.across(pad, piece);
    inside(curve(0), pad);
    inside(curve(1), piece);
    assert.equal(curve(1).y, piece.y);
  }
});

// With more than some fifty, Chrome on Windows stops drawing them in the GPU.
test("A string is drawn with a few curves, and they stay on it", () => {
  const start = { x: 0, y: 0 };
  const lines = [
    signal.straight(start, { x: 120, y: 0 }),
    signal.arc({ x: 300, y: 0 }, start, { x: 300, y: -300 }),
    signal.cable(start, { x: 900, y: 240 }, "y"),
    signal.across(box(71, 130, 141, 141), box(360, 35, 187, 70)),
    signal.along(box(34, 34, 68, 68), box(289, 300, 107, 74)),
    signal.along(box(34, 340, 68, 68), box(620, 220, 240, 60)),
  ].map(signal.measure);
  const poses = [
    undefined,
    { head: 1.3, chord: 0.07 },
    { head: 4, chord: 0.3 },
  ];
  for (let head = 0.1; head < 2; head += 0.15)
    poses.push({ head }, { head, reverse: true });
  for (const line of lines)
    for (const pose of poses) {
      const [x, y, ...rest] = signal
        .trace(line, pose)
        .match(/-?[\d.]+/g)
        .map(Number);
      const shape = Array.from({ length: 1501 }, (_, index) =>
        signal.placeOn(line, index / 1500, pose),
      );
      assert.ok(rest.length / 4 <= 33, `${rest.length / 4} curves`);
      let from = { x, y };
      for (let i = 0; i < rest.length; i += 4) {
        const bend = { x: rest[i], y: rest[i + 1] };
        const to = { x: rest[i + 2], y: rest[i + 3] };
        for (const part of [0.25, 0.5, 0.75]) {
          const point = signal.straight(
            signal.straight(from, bend)(part),
            signal.straight(bend, to)(part),
          )(part);
          const away = Math.min(
            ...shape.map((at) => Math.hypot(at.x - point.x, at.y - point.y)),
          );
          assert.ok(away < 1.25, `${away} px away from the string`);
        }
        from = to;
      }
    }
});

test("Signals play one after another, with time to read each step", () => {
  const score = signal.compose(
    [
      [
        { from: "a", to: "b" },
        { from: "b", to: "c" },
      ],
      [{ from: "c", to: "b", lost: true }],
    ],
    { reading: 1000, chord: true },
  );
  const [first, second, third] = score.beats;
  assert.deepEqual(
    score.beats.map(({ step }) => step),
    [0, 0, 1],
  );
  assert.equal(second.start, first.end);
  assert.equal(third.start, second.end + 1000);
  assert.ok(score.chord > third.end);
  // There is time for the last chord to fade away.
  assert.ok(score.duration - score.chord >= 1600);
  // One step alone never lets the next one start.
  assert.deepEqual(signal.spanOf(score, 0), {
    from: first.start,
    to: third.start - 1,
  });
  assert.deepEqual(signal.spanOf(score, 1), {
    from: third.start,
    to: score.duration,
  });

  const link = { from: "b", to: "c" };
  assert.equal(signal.poseAt(score, link, second.start - 1), undefined);
  const going = signal.poseAt(score, link, (second.start + second.end) / 2);
  assert.ok(going.head > 0.4 && going.head < 0.6);
  assert.equal(going.reverse, false);
  const back = signal.poseAt(score, link, third.start + 1);
  assert.equal(back.reverse, true);
  assert.equal(back.lost, true);

  assert.equal(signal.reachedAt(score, "a", 0), undefined);
  assert.equal(signal.reachedAt(score, "a", first.start), first.start);
  assert.equal(signal.reachedAt(score, "b", first.end - 1), undefined);
  // What is lost on the way does not reach anybody.
  assert.equal(signal.reachedAt(score, "b", third.end), first.end);
});

test("Signals that leave together arrive together, and the rest wait for them", () => {
  const { beats, duration } = signal.compose(
    [
      [
        [
          { from: "a", to: "b" },
          { from: "a", to: "c" },
        ],
        { from: "c", to: "d" },
      ],
      [{ from: "d", to: "a" }],
    ],
    { reading: 500 },
  );
  const [one, other, next, last] = beats;
  assert.deepEqual(
    beats.map(({ step }) => step),
    [0, 0, 0, 1],
  );
  assert.deepEqual([one.start, one.end], [other.start, other.end]);
  assert.equal(next.start, one.end);
  assert.equal(last.start, next.end + 500);
  assert.equal(duration, last.end + 500);
});

test("What travels falls halfway when it is lost, and arrives when it is not", () => {
  assert.deepEqual(signal.travel({ head: 0.5 }), { reach: 0.5, drop: 0 });
  assert.deepEqual(signal.travel({ head: 7 }), { reach: 1, drop: 0 });
  assert.deepEqual(signal.travel({ head: 0.6, lost: true }), {
    reach: 0.5,
    drop: 0,
  });
  assert.deepEqual(signal.travel({ head: 7, lost: true }), {
    reach: 0.5,
    drop: 1,
  });
});

test("Every signal of the shop goes along strings that exist, without jumping", () => {
  const { connections, nodes, stories, scores } = system;
  const joined = (a, b) =>
    connections.some(
      ({ from, to }) => (from === a && to === b) || (from === b && to === a),
    );
  const ids = new Set(nodes.map(({ id }) => id));
  for (const { from, to } of connections)
    assert.ok(ids.has(from) && ids.has(to));
  assert.equal(scores.length, stories.length);
  for (const { id, steps } of stories)
    for (const step of steps) {
      const moves = movesOf(step);
      assert.ok(moves.length > 0, step.text);
      moves.forEach((move, index) => {
        for (const { from, to, label } of move) {
          assert.ok(joined(from, to), `${id}: ${from} → ${to}`);
          assert.ok(label.length > 0 && label.length <= 11, label);
          if (index)
            assert.ok(
              moves[index - 1].some((before) => before.to === from),
              step.text,
            );
        }
      });
    }
});

test("A purchase goes all the way round the loop and back to the client", () => {
  const { connections, scores, stories } = system;
  const purchase = stories.findIndex(({ id }) => id === "compra");
  const trips = stories[purchase].steps.flatMap(signalsOf);
  assert.equal(trips[0].from, "client");
  assert.equal(trips.at(-1).to, "client");
  for (const { from, to } of connections.slice(0, 4))
    assert.ok(trips.some((trip) => trip.from === from && trip.to === to));
  // The download gets there by the web and by mail, both at once.
  const [web, mail, ...others] = scores[purchase].beats.filter(
    ({ to }) => to === "client",
  );
  assert.deepEqual([web.from, mail.from, others.length], ["web", "mail", 0]);
  assert.equal(web.end, mail.end);
  // The price is always the shop's: it never leaves from the client.
  for (const { from, label } of stories.flatMap(({ steps }) =>
    steps.flatMap(signalsOf),
  ))
    if (from === "client") assert.doesNotMatch(label, /€/);
});

test("With WordPress down, the catalogue does not ask it for anything", () => {
  const { steps, outage } = system.stories.find(({ id }) => id === "caida");
  assert.equal(signalsOf(steps[0])[0].lost, true);
  const meanwhile = steps
    .slice(0, outage.until)
    .flatMap(signalsOf)
    .filter(({ lost }) => !lost);
  assert.ok(meanwhile.length > 0);
  for (const { from, to } of meanwhile)
    assert.ok(from !== outage.node && to !== outage.node);
  assert.ok(
    signalsOf(steps[outage.until]).some(({ to }) => to === outage.node),
  );
});

test("Every section of the panel is plugged in, and nothing is left loose", () => {
  const { channels, outputs, cables, scores } = panel;
  const known = new Set(outputs.map(({ id }) => id));
  assert.equal(new Set(channels.map(({ id }) => id)).size, channels.length);
  for (const { id, moves } of channels) {
    assert.ok(moves.length > 0, id);
    for (const output of moves) assert.ok(known.has(output), output);
  }
  for (const id of known)
    assert.ok(
      cables.some(({ to }) => to === id),
      id,
    );
  channels.forEach(({ id, moves, listens }, index) => {
    const { beats, duration } = scores[index];
    assert.equal(beats.length, moves.length);
    for (const { from, to, end } of beats) {
      assert.equal(listens ? to : from, id);
      assert.ok(end < duration);
    }
  });
});

test("What the cables show is also said in words", () => {
  const { channels, outputs, inWords } = panel;
  const say = (id) => inWords(channels.find((channel) => channel.id === id));
  assert.equal(say("productos"), "Mueve: Catálogo y Descargas.");
  assert.equal(say("estadisticas"), "Escucha: Cobros.");
  for (const channel of channels)
    for (const { id, name } of outputs)
      assert.equal(
        inWords(channel).includes(name),
        channel.moves.includes(id),
        channel.name,
      );
});

test("A change starts with Rubén's architecture and ends with Rubén's approval", () => {
  const { takes, passes, score, RETRY } = method;
  assert.deepEqual(
    [takes[0], takes.at(-1)].map(({ id, who }) => [id, who]),
    [
      ["arquitectura", "ruben"],
      ["visto-bueno", "ruben"],
    ],
  );
  const pieces = takes.flatMap(
    ({ id, pieces }) => pieces?.map(({ id }) => id) ?? [id],
  );
  assert.equal(new Set(pieces).size, pieces.length);
  const at = (step) => score.beats.filter((beat) => beat.step === step);
  const names = (beats) => beats.map(({ from, to }) => `${from} ${to}`);
  for (const pass of names(passes))
    assert.ok(names(score.beats).includes(pass), pass);
  // Every signal leaves from a place that the ones before it have reached.
  const reached = new Set([takes[0].id]);
  for (let step = 0; at(step).length; step++) {
    for (const { from } of at(step)) assert.ok(reached.has(from), from);
    for (const { to } of at(step)) reached.add(to);
  }
  // What does not pass goes back to the code, and all of them look again.
  assert.deepEqual(names(at(RETRY)), ["verificador codigo"]);
  assert.deepEqual(names(at(RETRY + 1)), names(at(RETRY - 1)));
  assert.equal(score.beats.at(-1).to, takes.at(-1).id);
});

test("The browser never sends the price, with or without Stripe's notice", () => {
  const known = route.stations.map(({ id }) => id);
  for (const lost of [false, true]) {
    const steps = route.buildRoute(lost);
    assert.equal(steps.length, 6);
    const priced = steps.findIndex(({ ticket }) => ticket.price);
    // WordPress sets it by itself, once the order has reached it.
    assert.equal(priced, 2);
    assert.deepEqual(
      steps[priced].legs.map(({ from, to }) => [from, to]),
      [["wordpress", "wordpress"]],
    );
    for (const { legs } of steps)
      for (const { from, to, label } of legs) {
        assert.ok(known.includes(from) && known.includes(to));
        if (from === "browser") assert.doesNotMatch(label, /€/);
      }
    assert.deepEqual(
      steps.map(({ ticket }) => ticket.status),
      [
        "Sin crear",
        "Sin crear",
        "Pendiente",
        "Pendiente",
        "Pagado",
        "Entregado",
      ],
    );
  }
  const [notice, question, answer] = route.buildRoute(true)[4].legs;
  assert.equal(notice.lost, true);
  assert.deepEqual([question.from, question.to], [notice.to, notice.from]);
  assert.deepEqual([answer.from, answer.to], [notice.from, notice.to]);
});

test("The tour centres short blocks, pans tall ones and never jumps", () => {
  const stage = 700;
  const stops = [
    tour.stopFor(0, 700, stage, 5000),
    tour.stopFor(700, 1500, stage, 12000),
    tour.stopFor(2300, 400, stage, 6000),
  ];
  assert.deepEqual(stops, [
    { from: 0, to: 0, hold: 5000 },
    { from: 700, to: 1500, hold: 12000 },
    { from: 2150, to: 2150, hold: 6000 },
  ]);
  // Too short a time to read a tall block is made longer.
  assert.equal(tour.stopFor(700, 1500, stage, 2000).hold, 9800);
  // The room around a block only counts when the block fills the sheet.
  assert.deepEqual(tour.stopFor(700, 1500, stage, 12000, 28), {
    from: 672,
    to: 1528,
    hold: 12000,
  });
  assert.deepEqual(tour.stopFor(2300, 400, stage, 6000, 28), stops[2]);
  // A block near the top cannot be centred any higher.
  assert.equal(tour.stopFor(20, 100, stage, 1).from, 0);

  const trip = tour.planTour(stops, 0);
  assert.equal(trip.duration, 5000 + 1100 + 12000 + 1100 + 6000);
  assert.equal(tour.tripPosition(trip, 0), 0);
  assert.equal(tour.tripPosition(trip, trip.duration), 2150);
  let last = 0;
  for (let elapsed = 0; elapsed <= trip.duration; elapsed += 16) {
    const position = tour.tripPosition(trip, elapsed);
    assert.ok(position >= last - 1e-9, "it only moves forward");
    assert.ok(position - last < 40, "without jumps");
    last = position;
  }
  // It always knows what is on show, also while it glides to the next one.
  assert.equal(tour.tripStop(trip, 4999), 0);
  assert.equal(tour.tripStop(trip, 5001), 1);
  assert.equal(tour.tripStop(trip, trip.duration), 2);
  // The start of a tall block is held still before it is read.
  assert.equal(tour.tripPosition(trip, 5000 + 1100 + 600), 700);
});

test("The tour goes on from the block on screen and starts over at the end", () => {
  const stage = 700;
  const stops = [
    tour.stopFor(0, 700, stage, 1),
    tour.stopFor(700, 1500, stage, 1),
    tour.stopFor(2300, 700, stage, 1),
  ];
  assert.equal(tour.nextStop(stops, 0, stage), 0);
  assert.equal(tour.nextStop(stops, 200, stage), 0);
  assert.equal(tour.nextStop(stops, 500, stage), 1);
  assert.equal(tour.nextStop(stops, 1600, stage), 1);
  assert.equal(tour.nextStop(stops, 2100, stage), 2);
  assert.equal(tour.nextStop(stops, 2300, stage), 0);
});

test("The keys move through the tabs and wrap around", () => {
  assert.equal(nextTab("ArrowRight", 0, 5), 1);
  assert.equal(nextTab("ArrowRight", 4, 5), 0);
  assert.equal(nextTab("ArrowLeft", 0, 5), 4);
  assert.equal(nextTab("Home", 3, 5), 0);
  assert.equal(nextTab("End", 0, 5), 4);
  assert.equal(nextTab("Tab", 0, 5), undefined);
});
