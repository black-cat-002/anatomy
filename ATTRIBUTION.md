# Anatomy Studio — 3D model attribution and licences

## BodyParts3D 4.0 — primary 3D anatomy dataset

**Required attribution (retain this notice when redistributing the model or adaptations):**

> BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.

- Official dataset: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- Official license: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
- License: Creative Commons Attribution 4.0 International (CC BY 4.0)
- Source dataset: BodyParts3D 4.0, adult male reference anatomy
- Source publication: Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S, Takagi T, Okubo K. *BodyParts3D: 3D structure database for anatomical concepts*. Nucleic Acids Research. 2009;37(suppl_1):D782–D785. https://doi.org/10.1093/nar/gkn613

The official DBCLS licence page says that parts or all of the database may be accessed, redistributed, and adapted, provided the required attribution is retained. The licence page was last updated 2025-02-27. DBCLS published a further notice on 2026-11-26 explaining that some OBJ headers still carry a legacy CC BY-SA 2.1 Japan notice; the current effective licence for the download data is CC BY 4.0.

## Packaged browser model and metadata

This app uses a browser-ready representation distributed by:

- Repository: https://github.com/undergravity/human-atlas
- Pinned source revision: `d82f3e04602b83cf9a0847fa7497d93a7827e1fe`
- Data lineage: BodyParts3D 4.0, CC BY 4.0
- Browser model inventory: 2,234 individual meshes, 3,432 named FMA concepts, 15 anatomical systems, 2,288,268 triangles
- Scope: adult male reference anatomy only; it does not represent all anatomical variants or every human body.
- Chinese labels: the upstream fork supplies Simplified Chinese name fields. This app converts those labels to Taiwan Traditional Chinese at runtime with opencc-js. Original English structure names and FMA concept IDs are retained.

The underlying application code in the upstream human-atlas repository is stated to be MIT-licensed. Anatomy geometry is separately licensed as CC BY 4.0. These licences must not be conflated. This app's 3D engine was independently implemented for this repository and loads the pinned model dataset at runtime from jsDelivr, with a GitHub raw fallback.

## Adaptations in Anatomy Studio

- Reads the source mesh inventory and FMA concept-to-mesh relationships.
- Streams the model in binary chunks, prioritising skeletal and muscular systems.
- Merges render geometry by anatomical system for browser performance while retaining separately selectable source meshes for picking.
- Uses source mesh IDs and FMA concept IDs as model provenance.
- Converts Chinese display labels to Taiwan Traditional Chinese without altering the English source names.
- Does not use photographs, figures, page scans, or copied explanatory text from the Rohen textbook.

## Scope and educational limitations

BodyParts3D is an adult male reference model, not a universal or patient-specific representation. Individual structures and anatomical variations may be absent or simplified. Model geometry and source labels do not establish the correctness of a functional, clinical, or surgical explanation. Those explanations require separate textbook cross-checking and qualified expert review.

## Other assets

The earlier Z-Anatomy export workflow is not the source of the currently loaded BodyParts3D geometry. Z-Anatomy and any future third-party models must be reviewed separately, including third-party assets with non-commercial terms, before they are included in a public or commercial release.

## App and textbook separation

- Anatomy Studio application code and educational text are separate from the licensed 3D dataset.
- Rohen, Yokochi & Lütjen-Drecoll, *Anatomy: A Photographic Atlas*, 8th edition (2016), is all-rights-reserved. No textbook PDF, photograph, figure, table, scan, or substantial text is included in this repository.
- The second and third textbooks are not yet available in the current conversation. Their bibliographic and copyright metadata will be added after review.
