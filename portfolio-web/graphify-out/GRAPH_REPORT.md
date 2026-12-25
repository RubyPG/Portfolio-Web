# Graph Report - portfolio-web  (2026-12-25)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1172 nodes · 2285 edges · 64 communities (59 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `32fee3d1`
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
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53
- Community 54
- Community 55
- Community 56
- Community 57
- Community 58
- Community 59
- Community 60
- Community 61
- Community 62
- Community 63

## God Nodes (most connected - your core abstractions)
1. `react` - 34 edges
2. `createPatternWaves()` - 31 edges
3. `assetPath()` - 26 edges
4. `createRadar()` - 24 edges
5. `useScores()` - 22 edges
6. `createDitherVeil()` - 22 edges
7. `loadedMotion()` - 22 edges
8. `useEntrance()` - 20 edges
9. `createRenderer()` - 20 edges
10. `createMenuController()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `generateMetadata()` --calls--> `projectTitle()`  [EXTRACTED]
  src/app/(portfolio)/[project]/page.tsx → src/data/projects.ts
- `PortfolioLayout()` --calls--> `PortfolioIntro()`  [EXTRACTED]
  src/app/(portfolio)/layout.tsx → src/components/layout/PortfolioIntro.tsx
- `ProjectDetail()` --calls--> `CaseStudy()`  [EXTRACTED]
  src/components/sections/ProjectDetail.tsx → src/components/case-studies/CaseStudy.tsx
- `PortfolioIntro()` --calls--> `hasCaseStudy()`  [EXTRACTED]
  src/components/layout/PortfolioIntro.tsx → src/components/case-studies/index.ts
- `ProjectDetail()` --calls--> `hasCaseStudy()`  [EXTRACTED]
  src/components/sections/ProjectDetail.tsx → src/components/case-studies/index.ts

## Import Cycles
- None detected.

## Communities (64 total, 5 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.21
Nodes (15): ProjectDetail(), ProjectDetailRect, ProjectPreview, ProjectPreviewHandle, alignNativeScroll(), clamp(), InlineProject, mix() (+7 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (55): ogl@^1.0.11, ogl, DeferredProgram, diffuse(), DitherVeilController, inactiveController, rgb(), VeilOptions (+47 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (31): app, assert, broken, c, calls, canvas, coarse, container (+23 more)

### Community 3 - "Community 3"
Cohesion: 0.17
Nodes (6): Hero(), DitherVeil(), DitherVeilHandle, DitherVeilProps, PatternWaves(), PatternWavesHandle

### Community 4 - "Community 4"
Cohesion: 0.06
Nodes (46): clamp(), createEnvironmentTransition(), getRadarView(), measure(), render(), write(), EnvironmentElements, mix() (+38 more)

### Community 5 - "Community 5"
Cohesion: 0.12
Nodes (27): Technology(), TechStack(), approach(), createTechText(), available(), blit(), drawFrame(), enabled() (+19 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (25): app, assert, controller, dispatch(), doc, element, ElementStub, fieldWheel() (+17 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (7): assert, fs, path, Target, test, ts, vm

### Community 8 - "Community 8"
Cohesion: 0.15
Nodes (14): Leg, arc(), Beat, Signal, connections, NodeId, nodes, scores (+6 more)

### Community 9 - "Community 9"
Cohesion: 0.16
Nodes (13): MixingDesk(), rest, cables, Channel, channels, inWords(), listed, OutputId (+5 more)

### Community 10 - "Community 10"
Cohesion: 0.15
Nodes (16): Contact(), ContactChannels, OutwardArrow(), ContactForm(), focusError(), submit(), emptyMessage, endpoint (+8 more)

### Community 11 - "Community 11"
Cohesion: 0.15
Nodes (17): createRenderer(), advance(), bindTexture(), buildSprites(), emit(), push(), fit(), parseColor() (+9 more)

### Community 12 - "Community 12"
Cohesion: 0.15
Nodes (19): react, drawBar(), fitCanvas(), overshoot(), CaseTimeline, prefersReducedMotion(), reducedMotion(), useReducedMotion() (+11 more)

### Community 13 - "Community 13"
Cohesion: 0.12
Nodes (11): assert, fs, path, { test }, ts, anime, assert, fs (+3 more)

### Community 14 - "Community 14"
Cohesion: 0.15
Nodes (13): next, require, stopWatching, appRoot, compareNames(), imageExtensions, manifestPath, mediaRoot (+5 more)

### Community 15 - "Community 15"
Cohesion: 0.11
Nodes (15): clamp(), createStyleWriter(), DETAIL_DURATION, DETAIL_PLAYBACK, DetailElements, DetailLayout, fade(), inCubic (+7 more)

### Community 16 - "Community 16"
Cohesion: 0.18
Nodes (20): clamp(), compile(), corner(), createSurface(), createTopography(), DIRECTIONS, fineDetail(), lattice() (+12 more)

### Community 17 - "Community 17"
Cohesion: 0.22
Nodes (19): findScroller(), clamp(), Leg, legAt(), nextStop(), planTour(), smooth(), Stop (+11 more)

### Community 18 - "Community 18"
Cohesion: 0.25
Nodes (17): createRadar(), acquire(), availability(), canDraw(), canWarm(), ensureRenderer(), fail(), finishWarming() (+9 more)

### Community 19 - "Community 19"
Cohesion: 0.24
Nodes (17): createDitherVeil(), contextLost(), createMask(), destroy(), down(), frame(), layout(), leave() (+9 more)

### Community 20 - "Community 20"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 21 - "Community 21"
Cohesion: 0.15
Nodes (8): assert, fs, path, setup(), source, Target, { test }, vm

### Community 22 - "Community 22"
Cohesion: 0.25
Nodes (8): passes, score, takes, links, cable(), claude, links, scores

### Community 23 - "Community 23"
Cohesion: 0.13
Nodes (22): useEntrance(), useInView(), CommitRecord(), credits, Credits(), Decision(), decisions, Decisions() (+14 more)

### Community 24 - "Community 24"
Cohesion: 0.16
Nodes (11): groups, phoneImage(), Product(), choose(), show(), Screen, screens, wideImage() (+3 more)

### Community 25 - "Community 25"
Cohesion: 0.20
Nodes (11): createMenuController(), close(), closedPose(), keyboard(), open(), openPose(), paint(), resetContent() (+3 more)

### Community 26 - "Community 26"
Cohesion: 0.10
Nodes (20): nextConfig, next@16.4.6, next, amazedFont, handwrittenFont, leagueGothicFont, metadata, metadata (+12 more)

### Community 27 - "Community 27"
Cohesion: 0.16
Nodes (14): CaseStudy(), State, CaseStudyProps, hasCaseStudy(), loadCaseStudy(), loaders, preloadCaseStudy(), measureDetailLayout() (+6 more)

### Community 28 - "Community 28"
Cohesion: 0.08
Nodes (43): buildRoute(), RouteStep, StationId, stations, Ticket, links, OrderPath(), paintToken() (+35 more)

### Community 29 - "Community 29"
Cohesion: 0.13
Nodes (16): anime, app, assert, CLOCK, compile(), contact, controllerCode, fixture() (+8 more)

### Community 30 - "Community 30"
Cohesion: 0.16
Nodes (16): devDependencies, prettier@^3.9.10, tailwindcss@^4.3.3, @tailwindcss/postcss@^4.3.3, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, name (+8 more)

### Community 31 - "Community 31"
Cohesion: 0.12
Nodes (11): anime, assert, contact, { createEnvironmentTransition }, fixture(), fs, path, radarTechnologies (+3 more)

### Community 32 - "Community 32"
Cohesion: 0.15
Nodes (13): activeAttributes(), activeUniforms(), app, assert, compile(), createGpu(), createPage(), fs (+5 more)

### Community 33 - "Community 33"
Cohesion: 0.22
Nodes (9): gestures, LoopsCase(), complete(), showSystem(), start(), startFromOpening(), parts, PlayerBar() (+1 more)

### Community 34 - "Community 34"
Cohesion: 0.14
Nodes (10): assert, card, element(), fixture(), fs, motion, path, Style (+2 more)

### Community 35 - "Community 35"
Cohesion: 0.15
Nodes (10): app, assert, compile(), fs, path, setup(), Target, test (+2 more)

### Community 36 - "Community 36"
Cohesion: 0.13
Nodes (13): assert, fs, { levels }, method, { nextTab }, panel, path, route (+5 more)

### Community 37 - "Community 37"
Cohesion: 0.15
Nodes (10): app, assert, compile(), fs, path, setup(), Target, test (+2 more)

### Community 38 - "Community 38"
Cohesion: 0.15
Nodes (6): MenuController, items, MenuSection, StaggeredMenuProps, contactChannels, homePath

### Community 39 - "Community 39"
Cohesion: 0.28
Nodes (7): animejs, clamp(), createSceneClock(), progress(), run(), stop(), SceneClockOptions

### Community 40 - "Community 40"
Cohesion: 0.17
Nodes (8): CLOSED, Fade, Label, MenuControllerOptions, Phase, Sheet, Timeline, MotionKit

### Community 41 - "Community 41"
Cohesion: 0.18
Nodes (12): anime, app, assert, compile(), componentSource, controllerCode, fixture(), fs (+4 more)

### Community 42 - "Community 42"
Cohesion: 0.17
Nodes (12): scripts, build, dev, format, format:check, lint, media:sync, prebuild (+4 more)

### Community 43 - "Community 43"
Cohesion: 0.26
Nodes (7): menuAnchors, About(), fade(), getContactTransition(), HORIZON_VIEW, mix(), OVERHEAD_VIEW

### Community 44 - "Community 44"
Cohesion: 0.36
Nodes (9): createSceneInput(), consume(), inScene(), key(), ownsNativeScroll(), touchMove(), touchStart(), wheel() (+1 more)

### Community 45 - "Community 45"
Cohesion: 0.17
Nodes (9): assert, fs, { pageMetadata }, path, { projects }, root, site, { test } (+1 more)

### Community 46 - "Community 46"
Cohesion: 0.18
Nodes (9): typescript@^6.0.3, typescript, assert, fs, path, { pathToFileURL }, pipeline, test (+1 more)

### Community 47 - "Community 47"
Cohesion: 0.25
Nodes (7): AddressView, enterProject(), findProject(), followAddress(), follow(), leaveProject(), projectPath()

### Community 48 - "Community 48"
Cohesion: 0.18
Nodes (8): app, assert, fs, path, test, ts, values, vm

### Community 50 - "Community 50"
Cohesion: 0.26
Nodes (7): PortfolioLayout(), LandingStory(), IntroPhase, PortfolioIntro(), StaggeredMenu(), projectTitle(), loadMotion()

### Community 51 - "Community 51"
Cohesion: 0.22
Nodes (9): dependencies, animejs@^4.5.0, @hugeicons/core-free-icons@^4.3.5, @hugeicons/react@^1.1.10, react@^19.3.1, react-dom@^19.3.1, @hugeicons/core-free-icons, @hugeicons/react (+1 more)

### Community 52 - "Community 52"
Cohesion: 0.25
Nodes (7): createProjectCardBackgroundTexture(), createProjectCardTexture(), PROJECT_CARD_RADIUS, PROJECT_LOGO_SCALE, projectBackgrounds, ProjectCardBackground, whiteBackground

### Community 53 - "Community 53"
Cohesion: 0.22
Nodes (4): GestureRoute, SceneDirection, SceneInputOptions, TouchGesture

### Community 54 - "Community 54"
Cohesion: 0.36
Nodes (5): Arrow(), MediaSlide(), ProjectMediaGallery(), ProjectMediaGalleryProps, ProjectMedia

### Community 55 - "Community 55"
Cohesion: 0.22
Nodes (9): CallChip(), CallChipProps, CallChipStatus, ChipStyles, formatTime(), glyphOf(), ICONS, SHAKE (+1 more)

### Community 56 - "Community 56"
Cohesion: 0.29
Nodes (6): eslint@^9.39.5, eslint-config-next@16.4.6, eslint-config-prettier@^10.1.8, eslint, eslint-config-next, eslint-config-prettier

### Community 59 - "Community 59"
Cohesion: 0.28
Nodes (6): checked, isPage(), output, projects, verifyCss(), verifyUrl()

### Community 60 - "Community 60"
Cohesion: 0.22
Nodes (6): assert, fs, loadedModule, path, test, ts

### Community 61 - "Community 61"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Community 12` to `Community 0`, `Community 3`, `Community 4`, `Community 5`, `Community 8`, `Community 9`, `Community 10`, `Community 17`, `Community 22`, `Community 23`, `Community 24`, `Community 27`, `Community 28`, `Community 30`, `Community 33`, `Community 38`, `Community 43`, `Community 50`, `Community 51`, `Community 54`, `Community 55`?**
  _High betweenness centrality (0.408) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.054385964912280704 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `Community 46` to `Community 32`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 7`, `Community 13`, `Community 45`, `Community 60`, `Community 29`, `Community 30`, `Community 31`?**
  _High betweenness centrality (0.177) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._
- **Why does `animejs` connect `Community 39` to `Community 4`, `Community 41`, `Community 13`, `Community 51`, `Community 29`, `Community 30`, `Community 31`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Should `Community 4` be split into smaller, more focused modules?**
  _Cohesion score 0.05803571428571429 - nodes in this community are weakly interconnected._
- **Should `Community 5` be split into smaller, more focused modules?**
  _Cohesion score 0.11742424242424243 - nodes in this community are weakly interconnected._