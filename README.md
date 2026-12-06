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


## Sex, age and surface anatomy roadmap

The next model architecture will support distinct male/female reference anatomy and real age-specific models (newborn, infant, child, adolescent, adult, and older adult where valid data exist). The current BodyParts3D model is **adult male only**; it must not be relabelled or simply scaled into a female or child model.

- NLM Visible Human provides adult male/female cryosection, CT and MRI source data; female whole-body reconstruction requires segmentation and expert review.
- HuBMAP/HRA has expert-approved male/female organs and skin/tissue reference objects under CC BY 4.0; those skin objects are not a complete full-body skin shell.
- IT'IS Virtual Family has real child/adult age profiles, but its 2024 V2.0 licence prohibits redistribution of original or derivative model data.
- Duke XCAT lists pediatric male/female models from newborn to 15 years plus additional 2–18 year models; access and public web distribution rights need written confirmation.

Surface anatomy is a first-phase requirement: external skin contour, skin proper, subcutaneous tissue, superficial/deep fascia, palpable bony landmarks and surface projections must be distinct, independently selectable layers. Details and current legal/source status: [Sex, Age and Surface Anatomy Plan](docs/SEX-AGE-SURFACE-ANATOMY.md) and `data/anatomy-model-profiles.json`.


## English-first anatomical terminology

All anatomical and clinical terms use **English first, Traditional Chinese second**. Latin is displayed only when a verified Latin term is available. English FMA labels are not mislabelled as Latin. Search supports English, Traditional Chinese, Simplified Chinese, Latin and structure identifiers.

## Individual structure visibility

Select a model mesh to display its English structure name with the Traditional Chinese name beneath it. A single muscle or structure can be hidden independently, then restored from the hidden-structure list. Composite search concepts can be hidden/restored as a group.

## Pose Editor and Clinical Movement Explorer

The floor plane, pedestal and grid have been removed from the viewer. Camera orbit changes the view, not the body's posture. The current anatomy mesh is static and is not yet attached to a validated skeleton rig; true articulation needs anatomical joint pivots, muscle attachment paths, soft-tissue deformation and continuous nerve/vessel geometry.

The planned **Pose Editor** will provide anatomical, standing, supine, prone and clinical examination positions. The **Clinical Movement Explorer** will connect movements (e.g. shoulder abduction, elbow flexion, knee extension and ankle dorsiflexion) to likely participating muscles, peripheral nerves and myotomes. A provisional data library already exists in `data/clinical-movement-library.json`; see [Pose and Clinical Exam Plan](docs/POSE-RIG-CLINICAL-EXAM.md) and `data/pose-editor-spec.json`.

Clinical findings are teaching associations, not automatic diagnoses. The future module must explain that several muscles participate in each movement and that weakness patterns must be interpreted with sensory, reflex, pain, ROM and other examination findings.
