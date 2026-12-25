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

const history = load("history");
const beat = load("commit-beat", { "./history": history });
const route = load("order-route");
const tour = load("tour");
const { nextTab } = load("tabs");

test("The history holds the 176 commits in order, each one in a known track", () => {
  const { commits, days, tracks, totalSteps, commitLevel, commitStep } =
    history;
  assert.equal(commits.length, 176);
  const known = new Set(tracks.map(({ id }) => id));
  let previous = "";
  for (const { day, time, track, lines, text } of commits) {
    const stamp = `${day} ${time}`;
    assert.match(stamp, /^\d\d \d\d:\d\d$/);
    assert.ok(stamp >= previous, `${stamp} comes after ${previous}`);
    previous = stamp;
    assert.ok(known.has(track), track);
    assert.ok(Number.isInteger(lines) && lines >= 0);
    assert.ok(text.length > 0);
    assert.ok(commitLevel(lines) > 0 && commitLevel(lines) <= 1);
  }
  assert.deepEqual(
    days.map(({ day }) => day),
    [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
  );
  assert.equal(days.filter(({ commits: own }) => own.length).length, 9);
  // The page also says how many commits there were on the 18th.
  assert.equal(days.find(({ day }) => day === 18).commits.length, 23);
  let step = -1;
  for (const day of days)
    for (const commit of day.commits) {
      assert.ok(commitStep(commit, day) > step);
      step = commitStep(commit, day);
    }
  assert.ok(step < totalSteps);
});

test("The shared link tells the same figures and shows its real picture", () => {
  const { projects, projectTitle } = load(
    "projects",
    {
      "@/lib/asset-path": { assetPath: (value) => value },
      "@/lib/project-media": { getProjectMedia: () => [] },
    },
    "src/data",
  );
  const project = projects.find(({ slug }) => slug === "loops-grooves");
  const { title, description, image } = project.share;
  assert.ok(title.includes(`${history.days.length} días`), title);
  assert.ok(
    description.includes(`${history.commits.length} commits`),
    description,
  );
  assert.equal(projectTitle(project), `${title} · RubenPG`);
  const file = fs.readFileSync(path.join(__dirname, "../public", image.url));
  assert.ok(file.length < 300_000, "messaging apps skip heavy pictures");
  // Its size is in the JPEG frame header, right after the FFC0 or FFC2 mark.
  let at = 2;
  while (![0xc0, 0xc2].includes(file[at + 1]))
    at += 2 + file.readUInt16BE(at + 2);
  assert.deepEqual(
    [file.readUInt16BE(at + 7), file.readUInt16BE(at + 5)],
    [image.width, image.height],
  );
});

test("The beat plays every commit on its day and ends on a chord", () => {
  const notes = beat.composeBeat();
  const { days, totalSteps } = history;
  for (let i = 1; i < notes.length; i++)
    assert.ok(notes[i].step >= notes[i - 1].step);
  for (const { step, gain, pitches } of notes) {
    assert.ok(step >= 0 && step <= totalSteps);
    assert.ok(gain > 0 && gain <= 1);
    for (const pitch of pitches) assert.ok(pitch > 40 && pitch < 2000);
  }
  for (const { start, steps, commits } of days) {
    const own = notes.filter(
      ({ step }) => step >= start && step < start + steps,
    );
    if (!commits.length) assert.equal(own.length, 0, "quiet days stay quiet");
    else assert.ok(own.some(({ voice }) => voice !== "kick"));
  }
  assert.deepEqual(
    notes.filter(({ step }) => step === totalSteps).map(({ voice }) => voice),
    ["kick", "bass", "chord"],
  );
  assert.deepEqual(beat.composeBeat(), notes, "it always sounds the same");
});

test("The browser never sends the price, with or without Stripe's notice", () => {
  for (const lost of [false, true]) {
    const steps = route.buildRoute(lost);
    assert.equal(steps.length, 6);
    const priced = steps.findIndex(({ ticket }) => ticket.price);
    // WordPress sets it by itself, once the order has reached it.
    assert.equal(priced, 2);
    assert.deepEqual(
      steps[priced].legs.map(({ from, to }) => route.stations[from].id + to),
      ["wordpress2"],
    );
    for (const { legs } of steps)
      for (const { from, label } of legs)
        if (route.stations[from].id === "browser")
          assert.doesNotMatch(label, /€/);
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
