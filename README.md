# Anatomy Studio｜台灣繁體中文 3D 人體解剖工作室

Anatomy Studio is a responsive React + Three.js anatomy explorer for desktop browsers, phones, and iPad. It supports PWA installation and a Capacitor path for native app packaging.

## Current 3D anatomy model

The main viewer now loads **BodyParts3D 4.0**, rather than the earlier hand-built sphere/cylinder mannequin preview.

- 2,234 individually selectable source meshes
- 3,432 named FMA anatomical concepts
- 15 anatomical system layers
- 2,288,268 triangles in the browser-ready model
- Approximately 33 MB compressed geometry, streamed in chunks
- Skeletal and muscular chunks are prioritised; other systems load in the background
- Each mesh retains its source mesh ID and FMA concept ID
- Search accepts English and Taiwan Traditional Chinese structure terms
- Searching a composite concept highlights all of its component meshes

**Model scope:** this is an adult male reference anatomy. It is not a complete representation of every body, sex, anatomical variation, or individual patient.

## Model source and licence

The geometry is based on BodyParts3D 4.0 from the Database Center for Life Science (DBCLS), licensed **CC BY 4.0**. Required attribution:

> BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.

The official licence allows redistribution and adaptation with attribution. DBCLS's 2026-11-26 notice clarifies that the current download-data licence is CC BY 4.0 despite legacy licence text in some OBJ headers. See [ATTRIBUTION.md](ATTRIBUTION.md) for source revision, derivation, scope, and full attribution details.

## Run locally

Requirements: Node.js 24 or newer.

```bash
npm install
npm run dev
```

## Textbook knowledge and medical review

The first uploaded textbook was Rohen, Yokochi & Lütjen-Drecoll, *Anatomy: A Photographic Atlas*, 8th edition (2016). Its copyright page says all rights reserved. The site may use independently written factual summaries and bibliographic references for research and checking; it must not redistribute the PDF or reuse its photographs, illustrations, tables, scans, page design, or substantial text without written permission.

The other two textbooks have not yet been received in this conversation. The current mesh labels and model IDs are **not** the same as expert-verified anatomical explanations. Each educational record remains in a provisional review state until textbook cross-checking and qualified anatomical expert review are completed.

FIPAT TA2 is the terminology reference baseline; see `data/source-registry.json` and `docs/CONTENT-GOVERNANCE.md`.

## Mobile and iPad

Once deployed over HTTPS, use Safari or Chrome's “Add to Home Screen” option to install the PWA. Android and iOS native packaging use Capacitor; iOS packaging requires macOS and Xcode.

## GitHub Pages

Pushes to `main` trigger the GitHub Actions Pages build and deployment workflow.

<https://black-cat-002.github.io/anatomy/>

## Medical use

This is an educational anatomy explorer. It is not a diagnostic, treatment, surgical planning, or clinical decision support system.
