# Graph Report - portfolio-web  (2026-12-26)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1179 nodes · 2280 edges · 63 communities (54 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 8 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0a2fb6ac`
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
- Community 62

## God Nodes (most connected - your core abstractions)
1. `react` - 33 edges
2. `createPatternWaves()` - 31 edges
3. `createRadar()` - 24 edges
4. `assetPath()` - 24 edges
5. `useEntrance()` - 23 edges
6. `useScores()` - 22 edges
7. `createDitherVeil()` - 22 edges
8. `createRenderer()` - 20 edges
9. `loadedMotion()` - 20 edges
10. `createMenuController()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `generateMetadata()` --calls--> `projectTitle()`  [EXTRACTED]
  src/app/(portfolio)/[project]/page.tsx → src/data/projects.ts
- `PortfolioLayout()` --calls--> `PortfolioIntro()`  [EXTRACTED]
  src/app/(portfolio)/layout.tsx → src/components/layout/PortfolioIntro.tsx
- `ProjectDetail()` --calls--> `CaseStudy()`  [EXTRACTED]
  src/components/sections/ProjectDetail.tsx → src/components/case-studies/CaseStudy.tsx
- `ProjectDetail()` --calls--> `hasCaseStudy()`  [EXTRACTED]
  src/components/sections/ProjectDetail.tsx → src/components/case-studies/index.ts
- `ProjectShowcase` --calls--> `preloadCaseStudy()`  [EXTRACTED]
  src/components/sections/ProjectShowcase.tsx → src/components/case-studies/index.ts

## Import Cycles
- None detected.

## Communities (63 total, 9 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.18
Nodes (18): measureDetailLayout(), ProjectDetail(), ProjectDetailProps, ProjectDetailRect, ProjectPreview, ProjectPreviewHandle, alignNativeScroll(), clamp() (+10 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (31): app, assert, broken, c, calls, canvas, coarse, container (+23 more)

### Community 2 - "Community 2"
Cohesion: 0.11
Nodes (24): ogl, DeferredProgram, createDitherVeil(), contextLost(), createMask(), destroy(), down(), frame() (+16 more)

### Community 3 - "Community 3"
Cohesion: 0.07
Nodes (48): buildAtlas(), Color, createPatternWaves(), acceptPointer(), availability(), canDraw(), consumePointerMove(), finishCompiling() (+40 more)

### Community 4 - "Community 4"
Cohesion: 0.06
Nodes (46): clamp(), createEnvironmentTransition(), getRadarView(), measure(), render(), write(), EnvironmentElements, mix() (+38 more)

### Community 5 - "Community 5"
Cohesion: 0.12
Nodes (27): Technology(), TechStack(), approach(), createTechText(), available(), blit(), drawFrame(), enabled() (+19 more)

### Community 6 - "Community 6"
Cohesion: 0.09
Nodes (19): CLOSED, createMenuController(), close(), closedPose(), keyboard(), open(), openPose(), paint() (+11 more)

### Community 7 - "Community 7"
Cohesion: 0.08
Nodes (22): clamp(), createStyleWriter(), DETAIL_DURATION, DETAIL_PLAYBACK, DetailElements, DetailLayout, fade(), inCubic (+14 more)

### Community 8 - "Community 8"
Cohesion: 0.18
Nodes (10): arc(), connections, NodeId, nodes, scores, stories, Story, SystemNode (+2 more)

### Community 9 - "Community 9"
Cohesion: 0.18
Nodes (7): looks, Score, settle(), Options, PlayState, useScores(), start()

### Community 10 - "Community 10"
Cohesion: 0.16
Nodes (15): Contact(), ContactChannels, OutwardArrow(), ContactForm(), focusError(), submit(), emptyMessage, endpoint (+7 more)

### Community 11 - "Community 11"
Cohesion: 0.07
Nodes (25): app, assert, controller, dispatch(), doc, element, ElementStub, fieldWheel() (+17 more)

### Community 12 - "Community 12"
Cohesion: 0.16
Nodes (19): CaseTimeline, prefersReducedMotion(), useEntrance(), useInView(), useMedia(), useReducedMotion(), whenSeen(), Phone() (+11 more)

### Community 13 - "Community 13"
Cohesion: 0.22
Nodes (6): assert, fs, loadedModule, path, test, ts

### Community 14 - "Community 14"
Cohesion: 0.15
Nodes (13): next, require, stopWatching, appRoot, compareNames(), imageExtensions, manifestPath, mediaRoot (+5 more)

### Community 15 - "Community 15"
Cohesion: 0.07
Nodes (7): assert, fs, path, Target, test, ts, vm

### Community 16 - "Community 16"
Cohesion: 0.15
Nodes (17): createRenderer(), advance(), bindTexture(), buildSprites(), emit(), push(), fit(), parseColor() (+9 more)

### Community 17 - "Community 17"
Cohesion: 0.18
Nodes (20): clamp(), corner(), createSurface(), DIRECTIONS, fineDetail(), lattice(), lens(), link() (+12 more)

### Community 18 - "Community 18"
Cohesion: 0.22
Nodes (19): findScroller(), clamp(), Leg, legAt(), nextStop(), planTour(), smooth(), Stop (+11 more)

### Community 19 - "Community 19"
Cohesion: 0.25
Nodes (17): createRadar(), acquire(), availability(), canDraw(), canWarm(), ensureRenderer(), fail(), finishWarming() (+9 more)

### Community 20 - "Community 20"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 21 - "Community 21"
Cohesion: 0.15
Nodes (8): assert, fs, path, setup(), source, Target, { test }, vm

### Community 22 - "Community 22"
Cohesion: 0.12
Nodes (15): assert, fs, { levels }, method, movesOf(), { nextTab }, panel, path (+7 more)

### Community 23 - "Community 23"
Cohesion: 0.16
Nodes (14): CommitRecord(), credits, Credits(), Decision(), decisions, Decisions(), draw(), bars (+6 more)

### Community 24 - "Community 24"
Cohesion: 0.13
Nodes (16): anime, app, assert, CLOCK, compile(), contact, controllerCode, fixture() (+8 more)

### Community 25 - "Community 25"
Cohesion: 0.16
Nodes (16): devDependencies, prettier@^3.9.10, tailwindcss@^4.3.3, @tailwindcss/postcss@^4.3.3, @types/node@^26.6.5, @types/react@^19.3.0, @types/react-dom@^19.3.0, name (+8 more)

### Community 26 - "Community 26"
Cohesion: 0.10
Nodes (20): nextConfig, next@16.4.6, next, amazedFont, handwrittenFont, leagueGothicFont, metadata, metadata (+12 more)

### Community 27 - "Community 27"
Cohesion: 0.21
Nodes (11): react, PortfolioLayout(), CaseStudy(), State, CaseStudyProps, hasCaseStudy(), loadCaseStudy(), loaders (+3 more)

### Community 28 - "Community 28"
Cohesion: 0.08
Nodes (44): buildRoute(), Leg, RouteStep, StationId, stations, Ticket, links, paintToken() (+36 more)

### Community 29 - "Community 29"
Cohesion: 0.12
Nodes (11): anime, assert, contact, { createEnvironmentTransition }, fixture(), fs, path, radarTechnologies (+3 more)

### Community 30 - "Community 30"
Cohesion: 0.24
Nodes (12): createSceneInput(), consume(), inScene(), key(), ownsNativeScroll(), touchMove(), touchStart(), wheel() (+4 more)

### Community 31 - "Community 31"
Cohesion: 0.15
Nodes (13): activeAttributes(), activeUniforms(), app, assert, compile(), createGpu(), createPage(), fs (+5 more)

### Community 32 - "Community 32"
Cohesion: 0.14
Nodes (10): assert, card, element(), fixture(), fs, motion, path, Style (+2 more)

### Community 33 - "Community 33"
Cohesion: 0.13
Nodes (20): Capitals(), Headline(), render(), HeadlineProps, gestures, LoopsCase(), complete(), showSystem() (+12 more)

### Community 34 - "Community 34"
Cohesion: 0.19
Nodes (12): between(), nodesOf(), passes, RETRY, score, Take, takes, claude (+4 more)

### Community 35 - "Community 35"
Cohesion: 0.15
Nodes (10): app, assert, compile(), fs, path, setup(), Target, test (+2 more)

### Community 36 - "Community 36"
Cohesion: 0.19
Nodes (12): links, rest, cables, Channel, channels, inWords(), listed, OutputId (+4 more)

### Community 37 - "Community 37"
Cohesion: 0.15
Nodes (10): app, assert, compile(), fs, path, setup(), Target, test (+2 more)

### Community 38 - "Community 38"
Cohesion: 0.28
Nodes (7): animejs, clamp(), createSceneClock(), progress(), run(), stop(), SceneClockOptions

### Community 39 - "Community 39"
Cohesion: 0.18
Nodes (12): anime, app, assert, compile(), componentSource, controllerCode, fixture(), fs (+4 more)

### Community 40 - "Community 40"
Cohesion: 0.17
Nodes (12): scripts, build, dev, format, format:check, lint, media:sync, prebuild (+4 more)

### Community 41 - "Community 41"
Cohesion: 0.17
Nodes (9): assert, fs, { pageMetadata }, path, { projects }, root, site, { test } (+1 more)

### Community 42 - "Community 42"
Cohesion: 0.18
Nodes (9): typescript@^6.0.3, typescript, assert, fs, path, { pathToFileURL }, pipeline, test (+1 more)

### Community 43 - "Community 43"
Cohesion: 0.11
Nodes (21): LandingStory(), menuAnchors, About(), items, MenuSection, StaggeredMenu(), StaggeredMenuProps, contactChannels (+13 more)

### Community 44 - "Community 44"
Cohesion: 0.18
Nodes (8): app, assert, fs, path, test, ts, values, vm

### Community 45 - "Community 45"
Cohesion: 0.18
Nodes (12): order, paintSlices(), SliceImage(), SliceImageProps, Hero(), DitherVeilController, DitherVeil(), DitherVeilHandle (+4 more)

### Community 46 - "Community 46"
Cohesion: 0.20
Nodes (10): dependencies, animejs@^4.5.0, @hugeicons/core-free-icons@^4.3.5, @hugeicons/react@^1.1.10, ogl@^1.0.11, react@^19.3.1, react-dom@^19.3.1, @hugeicons/core-free-icons (+2 more)

### Community 48 - "Community 48"
Cohesion: 0.22
Nodes (6): anime, assert, fs, path, test, ts

### Community 49 - "Community 49"
Cohesion: 0.29
Nodes (6): eslint@^9.39.5, eslint-config-next@16.4.6, eslint-config-prettier@^10.1.8, eslint, eslint-config-next, eslint-config-prettier

### Community 53 - "Community 53"
Cohesion: 0.50
Nodes (3): semi, singleQuote, trailingComma

### Community 54 - "Community 54"
Cohesion: 0.17
Nodes (10): Arrow(), MediaSlide(), ProjectMediaGallery(), ProjectMediaGalleryProps, projectDefinitions, projects, projectTitle(), getProjectMedia() (+2 more)

### Community 55 - "Community 55"
Cohesion: 0.22
Nodes (9): CallChip(), CallChipProps, CallChipStatus, ChipStyles, formatTime(), glyphOf(), ICONS, SHAKE (+1 more)

### Community 59 - "Community 59"
Cohesion: 0.28
Nodes (6): checked, isPage(), output, projects, verifyCss(), verifyUrl()

### Community 60 - "Community 60"
Cohesion: 0.22
Nodes (5): assert, fs, path, { test }, ts

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Community 27` to `Community 0`, `Community 3`, `Community 4`, `Community 5`, `Community 8`, `Community 9`, `Community 10`, `Community 12`, `Community 18`, `Community 23`, `Community 25`, `Community 28`, `Community 33`, `Community 34`, `Community 36`, `Community 43`, `Community 45`, `Community 46`, `Community 54`, `Community 55`?**
  _High betweenness centrality (0.383) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.05128205128205128 - nodes in this community are weakly interconnected._
- **Why does `typescript` connect `Community 42` to `Community 32`, `Community 35`, `Community 37`, `Community 41`, `Community 13`, `Community 15`, `Community 48`, `Community 22`, `Community 24`, `Community 25`, `Community 60`, `Community 29`, `Community 31`?**
  _High betweenness centrality (0.175) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.10756302521008404 - nodes in this community are weakly interconnected._
- **Why does `animejs` connect `Community 38` to `Community 4`, `Community 39`, `Community 46`, `Community 48`, `Community 24`, `Community 25`, `Community 29`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.07168458781362007 - nodes in this community are weakly interconnected._
- **Should `Community 4` be split into smaller, more focused modules?**
  _Cohesion score 0.05803571428571429 - nodes in this community are weakly interconnected._