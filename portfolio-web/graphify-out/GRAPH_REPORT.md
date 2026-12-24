# Graph Report - portfolio-web  (2026-12-24)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 842 nodes · 1458 edges · 48 communities (44 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0dac604c`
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
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47

## God Nodes (most connected - your core abstractions)
1. `createPatternWaves()` - 30 edges
2. `createRadar()` - 24 edges
3. `createDitherVeil()` - 21 edges
4. `createRenderer()` - 20 edges
5. `createMenuController()` - 19 edges
6. `createTechText()` - 19 edges
7. `react` - 16 edges
8. `compilerOptions` - 16 edges
9. `ProjectDetail()` - 15 edges
10. `ProjectShowcase` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Home()` --calls--> `PortfolioIntro()`  [EXTRACTED]
  src/app/page.tsx → src/components/layout/PortfolioIntro.tsx
- `LandingStory()` --calls--> `About()`  [EXTRACTED]
  src/components/layout/LandingStory.tsx → src/components/sections/About.tsx
- `LandingStory()` --calls--> `Contact()`  [EXTRACTED]
  src/components/layout/LandingStory.tsx → src/components/sections/Contact.tsx
- `LandingStory()` --calls--> `ProjectShowcase`  [EXTRACTED]
  src/components/layout/LandingStory.tsx → src/components/sections/ProjectShowcase.tsx
- `LandingStory()` --calls--> `TechStack()`  [EXTRACTED]
  src/components/layout/LandingStory.tsx → src/components/sections/TechStack.tsx

## Import Cycles
- None detected.

## Communities (48 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.23
Nodes (13): ProjectDetail(), ProjectDetailRect, ProjectPreview, ProjectPreviewHandle, clamp(), InlineProject, mix(), ProjectShowcase (+5 more)

### Community 1 - "Community 1"
Cohesion: 0.07
Nodes (29): anime, app, assert, compile(), componentSource, controllerCode, fixture(), fs (+21 more)

### Community 2 - "Community 2"
Cohesion: 0.07
Nodes (22): app, assert, c, calls, canvas, coarse, container, document (+14 more)

### Community 3 - "Community 3"
Cohesion: 0.07
Nodes (47): buildAtlas(), Color, createPatternWaves(), acceptPointer(), availability(), canDraw(), consumePointerMove(), fail() (+39 more)

### Community 4 - "Community 4"
Cohesion: 0.06
Nodes (47): clamp(), createEnvironmentTransition(), getRadarView(), measure(), render(), write(), EnvironmentElements, mix() (+39 more)

### Community 5 - "Community 5"
Cohesion: 0.12
Nodes (27): Technology(), TechStack(), approach(), createTechText(), available(), blit(), drawFrame(), enabled() (+19 more)

### Community 6 - "Community 6"
Cohesion: 0.13
Nodes (22): createDitherVeil(), contextLost(), createMask(), destroy(), down(), frame(), layout(), leave() (+14 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (25): app, assert, controller, dispatch(), doc, element, ElementStub, fieldWheel() (+17 more)

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (7): assert, fs, path, Target, test, ts, vm

### Community 9 - "Community 9"
Cohesion: 0.10
Nodes (16): clamp(), createStyleWriter(), DETAIL_DURATION, DETAIL_PLAYBACK, DetailElements, DetailLayout, fade(), inCubic (+8 more)

### Community 10 - "Community 10"
Cohesion: 0.15
Nodes (16): Contact(), ContactChannels, OutwardArrow(), ContactForm(), focusError(), submit(), emptyMessage, endpoint (+8 more)

### Community 11 - "Community 11"
Cohesion: 0.16
Nodes (16): createRenderer(), advance(), bindTexture(), buildSprites(), emit(), push(), fit(), parseColor() (+8 more)

### Community 12 - "Community 12"
Cohesion: 0.25
Nodes (17): createRadar(), acquire(), availability(), canDraw(), canWarm(), ensureRenderer(), fail(), finishWarming() (+9 more)

### Community 13 - "Community 13"
Cohesion: 0.12
Nodes (13): checked, decodedHtml, html, output, verifyCss(), verifyUrl(), assert, fs (+5 more)

### Community 14 - "Community 14"
Cohesion: 0.16
Nodes (13): next, require, stopWatching, appRoot, compareNames(), imageExtensions, manifestPath, mediaRoot (+5 more)

### Community 15 - "Community 15"
Cohesion: 0.19
Nodes (19): clamp(), compile(), corner(), createSurface(), DIRECTIONS, fineDetail(), lattice(), lens() (+11 more)

### Community 16 - "Community 16"
Cohesion: 0.15
Nodes (8): animejs, clamp(), createSceneClock(), progress(), run(), stop(), SceneClock, SceneClockOptions

### Community 17 - "Community 17"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 18 - "Community 18"
Cohesion: 0.20
Nodes (11): createMenuController(), close(), closedPose(), keyboard(), open(), openPose(), paint(), resetContent() (+3 more)

### Community 19 - "Community 19"
Cohesion: 0.16
Nodes (16): devDependencies, prettier@^3.9.10, tailwindcss@^4.3.3, @tailwindcss/postcss@^4.3.3, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, name (+8 more)

### Community 20 - "Community 20"
Cohesion: 0.16
Nodes (12): Home(), IntroPhase, PortfolioIntro(), CallChip(), CallChipProps, CallChipStatus, ChipStyles, formatTime() (+4 more)

### Community 21 - "Community 21"
Cohesion: 0.15
Nodes (8): assert, fs, path, setup(), source, Target, { test }, vm

### Community 22 - "Community 22"
Cohesion: 0.12
Nodes (11): anime, assert, contact, { createEnvironmentTransition }, fixture(), fs, path, radarTechnologies (+3 more)

### Community 23 - "Community 23"
Cohesion: 0.14
Nodes (10): assert, card, element(), fixture(), fs, motion, path, Style (+2 more)

### Community 24 - "Community 24"
Cohesion: 0.15
Nodes (10): app, assert, compile(), fs, path, setup(), Target, test (+2 more)

### Community 25 - "Community 25"
Cohesion: 0.15
Nodes (10): app, assert, compile(), fs, path, setup(), Target, test (+2 more)

### Community 26 - "Community 26"
Cohesion: 0.18
Nodes (7): nextConfig, next@16.4.6, next, amazedFont, handwrittenFont, leagueGothicFont, metadata

### Community 27 - "Community 27"
Cohesion: 0.31
Nodes (7): ProjectDetailProps, Project, projectDefinitions, projects, assetPath(), getProjectMedia(), projects

### Community 28 - "Community 28"
Cohesion: 0.22
Nodes (8): menuAnchors, About(), contactChannels, fade(), getContactTransition(), HORIZON_VIEW, mix(), OVERHEAD_VIEW

### Community 29 - "Community 29"
Cohesion: 0.17
Nodes (12): scripts, build, dev, format, format:check, lint, media:sync, prebuild (+4 more)

### Community 30 - "Community 30"
Cohesion: 0.36
Nodes (9): createSceneInput(), consume(), inScene(), key(), ownsNativeScroll(), touchMove(), touchStart(), wheel() (+1 more)

### Community 31 - "Community 31"
Cohesion: 0.18
Nodes (8): typescript@^6.0.3, typescript, assert, fs, loadedModule, path, test, ts

### Community 32 - "Community 32"
Cohesion: 0.22
Nodes (6): anime, assert, fs, path, test, ts

### Community 33 - "Community 33"
Cohesion: 0.18
Nodes (11): dependencies, animejs@^4.5.0, @hugeicons/core-free-icons@^4.3.5, @hugeicons/react@^1.1.10, ogl@^1.0.11, react@^19.3.1, react-dom@^19.3.1, @hugeicons/core-free-icons (+3 more)

### Community 34 - "Community 34"
Cohesion: 0.36
Nodes (5): Arrow(), MediaSlide(), ProjectMediaGallery(), ProjectMediaGalleryProps, ProjectMedia

### Community 35 - "Community 35"
Cohesion: 0.35
Nodes (7): LandingStory(), Hero(), DitherVeil(), StaggeredMenu(), loadedMotion(), loadMotion(), MotionKit

### Community 36 - "Community 36"
Cohesion: 0.18
Nodes (4): MenuController, items, MenuSection, StaggeredMenuProps

### Community 37 - "Community 37"
Cohesion: 0.18
Nodes (7): CLOSED, Fade, Label, MenuControllerOptions, Phase, Sheet, Timeline

### Community 38 - "Community 38"
Cohesion: 0.18
Nodes (8): app, assert, fs, path, test, ts, values, vm

### Community 39 - "Community 39"
Cohesion: 0.25
Nodes (7): createProjectCardBackgroundTexture(), createProjectCardTexture(), PROJECT_CARD_RADIUS, PROJECT_LOGO_SCALE, projectBackgrounds, ProjectCardBackground, whiteBackground

### Community 40 - "Community 40"
Cohesion: 0.22
Nodes (4): GestureRoute, SceneDirection, SceneInputOptions, TouchGesture

### Community 42 - "Community 42"
Cohesion: 0.29
Nodes (6): eslint@^9.39.5, eslint-config-next@16.4.6, eslint-config-prettier@^10.1.8, eslint, eslint-config-next, eslint-config-prettier

### Community 43 - "Community 43"
Cohesion: 0.40
Nodes (3): react, DitherVeilHandle, DitherVeilProps

### Community 45 - "Community 45"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Community 43` to `Community 0`, `Community 33`, `Community 34`, `Community 35`, `Community 3`, `Community 4`, `Community 36`, `Community 5`, `Community 10`, `Community 19`, `Community 20`, `Community 27`, `Community 28`?**
  _High betweenness centrality (0.314) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06554621848739496 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `Community 31` to `Community 32`, `Community 1`, `Community 8`, `Community 13`, `Community 19`, `Community 22`, `Community 23`, `Community 24`, `Community 25`?**
  _High betweenness centrality (0.219) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `animejs` connect `Community 16` to `Community 32`, `Community 33`, `Community 1`, `Community 4`, `Community 19`, `Community 22`?**
  _High betweenness centrality (0.206) - this node is a cross-community bridge._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.07139079851930195 - nodes in this community are weakly interconnected._
- **Should `Community 4` be split into smaller, more focused modules?**
  _Cohesion score 0.05673076923076923 - nodes in this community are weakly interconnected._