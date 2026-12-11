# Graph Report - portfolio-web  (2026-12-11)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 755 nodes · 1301 edges · 38 communities (34 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8a7b8654`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Community 37

## God Nodes (most connected - your core abstractions)
1. `createPatternWaves()` - 30 edges
2. `createDitherVeil()` - 21 edges
3. `createRenderer()` - 20 edges
4. `createTechText()` - 19 edges
5. `createRadar()` - 18 edges
6. `react` - 16 edges
7. `compilerOptions` - 16 edges
8. `LandingStory()` - 15 edges
9. `createSurface()` - 15 edges
10. `ProjectShowcase` - 14 edges

## Surprising Connections (you probably didn't know these)
- `applyTerrain()` --calls--> `clamp()`  [EXTRACTED]
  src/components/ui/PatternWaves.tsx → src/components/ui/pattern-waves-settings.ts
- `Home()` --calls--> `PortfolioIntro()`  [EXTRACTED]
  src/app/page.tsx → src/components/layout/PortfolioIntro.tsx
- `LandingStory()` --calls--> `createEnvironmentTransition()`  [EXTRACTED]
  src/components/layout/LandingStory.tsx → src/components/animations/environment-transition.ts
- `LandingStory()` --calls--> `measure()`  [EXTRACTED]
  src/components/layout/LandingStory.tsx → src/components/animations/environment-transition.ts
- `LandingStory()` --calls--> `About()`  [EXTRACTED]
  src/components/layout/LandingStory.tsx → src/components/sections/About.tsx

## Import Cycles
- None detected.

## Communities (38 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (46): react, ProjectDetail(), ProjectDetailProps, ProjectDetailRect, Arrow(), MediaSlide(), ProjectMediaGallery(), ProjectMediaGalleryProps (+38 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (46): clamp(), compile(), Contact, createRadar(), availability(), canDraw(), ensureRenderer(), fail() (+38 more)

### Community 2 - "Community 2"
Cohesion: 0.09
Nodes (41): buildAtlas(), Color, createPatternWaves(), acceptPointer(), availability(), canDraw(), consumePointerMove(), fail() (+33 more)

### Community 3 - "Community 3"
Cohesion: 0.08
Nodes (29): Hero(), createDitherVeil(), contextLost(), createMask(), destroy(), down(), frame(), layout() (+21 more)

### Community 4 - "Community 4"
Cohesion: 0.12
Nodes (26): clamp(), createEnvironmentTransition(), getRadarView(), measure(), render(), write(), EnvironmentElements, mix() (+18 more)

### Community 5 - "Community 5"
Cohesion: 0.12
Nodes (27): Technology(), TechStack(), approach(), createTechText(), available(), blit(), drawFrame(), enabled() (+19 more)

### Community 6 - "Community 6"
Cohesion: 0.11
Nodes (23): PatternWavesController, PatternWavesOptions, PatternWavesProps, clamp(), compile(), corner(), createSurface(), createTopography() (+15 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (22): app, assert, c, calls, canvas, coarse, container, document (+14 more)

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (25): app, assert, controller, dispatch(), doc, element, ElementStub, fieldWheel() (+17 more)

### Community 9 - "Community 9"
Cohesion: 0.07
Nodes (7): assert, fs, path, Target, test, ts, vm

### Community 10 - "Community 10"
Cohesion: 0.16
Nodes (15): Contact(), ContactChannels, OutwardArrow(), ContactForm(), focusError(), submit(), emptyMessage, endpoint (+7 more)

### Community 11 - "Community 11"
Cohesion: 0.15
Nodes (18): devDependencies, prettier@^3.9.10, tailwindcss@^4.3.3, @tailwindcss/postcss@^4.3.3, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, typescript@^6.0.3 (+10 more)

### Community 12 - "Community 12"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 13 - "Community 13"
Cohesion: 0.12
Nodes (13): checked, decodedHtml, html, output, verifyCss(), verifyUrl(), assert, fs (+5 more)

### Community 14 - "Community 14"
Cohesion: 0.15
Nodes (13): next, require, stopWatching, appRoot, compareNames(), imageExtensions, manifestPath, mediaRoot (+5 more)

### Community 15 - "Community 15"
Cohesion: 0.16
Nodes (7): clamp(), createSceneClock(), progress(), run(), stop(), SceneClock, SceneClockOptions

### Community 16 - "Community 16"
Cohesion: 0.13
Nodes (15): anime, app, assert, CLOCK, compile(), contact, controllerCode, fixture() (+7 more)

### Community 17 - "Community 17"
Cohesion: 0.12
Nodes (11): anime, assert, contact, { createEnvironmentTransition }, fixture(), fs, path, radarTechnologies (+3 more)

### Community 18 - "Community 18"
Cohesion: 0.15
Nodes (10): app, assert, compile(), fs, path, setup(), Target, test (+2 more)

### Community 19 - "Community 19"
Cohesion: 0.15
Nodes (10): app, assert, compile(), fs, path, setup(), Target, test (+2 more)

### Community 20 - "Community 20"
Cohesion: 0.15
Nodes (9): gsap@^3.15.0, @gsap/react@^2.1.2, gsap, @gsap/react, items, MenuSection, StaggeredMenuProps, contactChannels (+1 more)

### Community 21 - "Community 21"
Cohesion: 0.15
Nodes (8): assert, fs, path, setup(), source, Target, { test }, vm

### Community 22 - "Community 22"
Cohesion: 0.18
Nodes (11): app, assert, compile(), fixture(), fs, { gsap }, path, run() (+3 more)

### Community 23 - "Community 23"
Cohesion: 0.17
Nodes (12): dependencies, animejs@^4.5.0, @hugeicons/core-free-icons@^4.3.5, @hugeicons/react@^1.1.10, ogl@^1.0.11, react@^19.3.1, react-dom@^19.3.1, animejs (+4 more)

### Community 24 - "Community 24"
Cohesion: 0.17
Nodes (12): scripts, build, dev, format, format:check, lint, media:sync, prebuild (+4 more)

### Community 25 - "Community 25"
Cohesion: 0.26
Nodes (7): menuAnchors, About(), fade(), getContactTransition(), HORIZON_VIEW, mix(), OVERHEAD_VIEW

### Community 26 - "Community 26"
Cohesion: 0.18
Nodes (7): nextConfig, next@16.4.6, next, amazedFont, handwrittenFont, leagueGothicFont, metadata

### Community 27 - "Community 27"
Cohesion: 0.22
Nodes (9): CallChip(), CallChipProps, CallChipStatus, ChipStyles, formatTime(), glyphOf(), ICONS, SHAKE (+1 more)

### Community 28 - "Community 28"
Cohesion: 0.18
Nodes (8): app, assert, fs, path, test, ts, values, vm

### Community 29 - "Community 29"
Cohesion: 0.31
Nodes (5): Home(), LandingStory(), IntroPhase, PortfolioIntro(), StaggeredMenu()

### Community 30 - "Community 30"
Cohesion: 0.22
Nodes (6): anime, assert, fs, path, test, ts

### Community 31 - "Community 31"
Cohesion: 0.22
Nodes (6): assert, fs, loadedModule, path, test, ts

### Community 33 - "Community 33"
Cohesion: 0.29
Nodes (6): eslint@^9.39.5, eslint-config-next@16.4.6, eslint-config-prettier@^10.1.8, eslint, eslint-config-next, eslint-config-prettier

### Community 35 - "Community 35"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `animejs` connect `Community 23` to `Community 0`, `Community 3`, `Community 4`, `Community 11`, `Community 15`, `Community 16`, `Community 17`, `Community 25`, `Community 30`?**
  _High betweenness centrality (0.296) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.061971830985915494 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Community 0` to `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 10`, `Community 11`, `Community 20`, `Community 23`, `Community 25`, `Community 27`, `Community 29`?**
  _High betweenness centrality (0.197) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06271186440677966 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `Community 11` to `Community 9`, `Community 13`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 30`, `Community 31`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.09438775510204081 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.08084163898117387 - nodes in this community are weakly interconnected._