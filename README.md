# Anatomy Studio｜台灣繁體中文 3D 人體解剖工作室

Anatomy Studio is a responsive React + Three.js anatomy explorer for desktop browsers, phones, and iPad. It supports PWA installation and a Capacitor path for native app packaging.

## Version branches — production is protected by process

- **`main` = Production / current public website.** Only this branch triggers GitHub Pages deployment.
- **`develop` = Development / next version.** Pushes and pull requests build and validate the app but do not deploy to the public website.
- Release path: work on `develop` → pass validation → open a Pull Request into `main` → review → merge → production deployment.

See [Branch and Release Workflow](docs/BRANCH-RELEASE-WORKFLOW.md). Server-side branch protection still needs to be enabled by a repository administrator in GitHub Settings.

## Current detailed 3D model

The viewer uses **BodyParts3D 4.0**, a male adult reference model:
- 2,234 individually selectable meshes
- 3,432 named anatomical concepts
- 15 anatomical system overlays
- 2,288,268 triangles
- Approximately 33 MB compressed geometry loaded in chunks, with skeletal and muscular structures prioritised
- Taiwan Traditional Chinese display labels alongside original English names and source/FMA identifiers

**Important scope:** this is an adult male reference anatomy, not a complete representation of all bodies, sexes, variants, or individual patients. A mesh label is not proof that its functional or clinical explanation is correct.

## Core textbook references

The first phase is **Gross Anatomy (大體／肉眼解剖學)**, organized regional-first and supported by systemic overlays.

1. **Netter Atlas of Human Anatomy, 6th edition** — visual and spatial cross-check for regional gross anatomy.
2. **Gray's Anatomy for Students, 4th edition** — principal written framework for gross anatomy, region/system integration and clinical correlations.
3. **Rohen, Yokochi & Lütjen-Drecoll, Anatomy: A Photographic Atlas, 8th edition** — cadaveric morphology, dissection layers, topographic relations and sectional anatomy.

Their source records and copyright constraints are tracked in `data/source-registry.json`. The scope and regional sequence are in [Gross Anatomy Roadmap](docs/GROSS-ANATOMY-ROADMAP.md).

No textbook PDF, Netter plate, protected figure, copied page scan, or substantial textbook prose should be added to this public Repository. Use the textbooks as factual cross-check references and write original explanations with edition/chapter/printed-page citations. Any protected artwork or substantive excerpts require rights-holder permission for the actual web/App use.

## Neuroanatomy

Advanced neuroanatomy is deferred until the gross anatomy foundation is stable and a dedicated specialist textbook has been selected and its copyright/edition reviewed. Gray's 4e contains a Neuroanatomy Essentials chapter for introductory orientation only.

## Local development

Requirements: Node.js 24 or newer.

```bash
npm install
npm run dev
```

## Model provenance and licence

BodyParts3D 4.0 from the Database Center for Life Science (DBCLS) is licensed **CC BY 4.0**. Required attribution:

> BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.

See [ATTRIBUTION.md](ATTRIBUTION.md) for full attribution, pinned source revision, dataset scope, and derivation details.

## GitHub Pages

The public site is built only from `main`:

<https://black-cat-002.github.io/anatomy/>

## Educational limitation

This is an educational anatomy explorer, not a diagnostic, treatment, surgical planning, or clinical decision-support system.
