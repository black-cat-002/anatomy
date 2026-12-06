# Sex, Age and Surface Anatomy Model Plan

## Product requirement

Anatomy Studio must ultimately support distinct anatomical reference profiles rather than a single adult male mesh with a changed label. The model selector should make the reference person's sex-related anatomy scope, actual donor age, developmental stage, model provenance, coverage and licence visible.

This is a source-backed roadmap. It does not claim that all these profiles are already built or that one reference subject represents an entire population.

## What can be used now and what still needs work

### Current model — adult male

BodyParts3D 4.0 is the current full-body reference model in the app. It provides a large set of separately identifiable meshes and FMA concepts, but it represents adult male reference anatomy. Its integumentary content is limited and is not yet a complete, reviewed external skin shell with surface landmarks.

### Adult female — strongest public-data path

The U.S. National Library of Medicine's Visible Human Project provides complete adult male and female cross-sectional cryosection, CT and MRI source data. NLM says that since July 2019 its data licence was replaced by Terms and Conditions and no registration is required for data on its FTP servers. The male anatomical image series has 1,871 sections at 1 mm spacing; the female series has more than 5,000 anatomical images at 0.33 mm spacing. These are source images, not ready-made individually labelled 3D organ meshes.

The HuBMAP / Human Reference Atlas CCF 3D Reference Object Library provides expert-reviewed male and female organ reference objects and is licensed CC BY 4.0. Its catalog includes male/female skin objects, integumentary system layer objects and subcutaneous abdominal adipose objects, alongside sex-specific organs. This is valuable for organ and tissue reference geometry. **It is not a complete full-body female skin shell or a complete female skeleton/muscle atlas.**

Recommended path: use NLM Visible Female as an independently documented image-volume source, add HRA female reference organs and tissue objects, then create named segmentations and a surface shell in separate stages with expert review. The single donor is 59 years old; disclose that donor-specific age/shape instead of presenting her as a generic average woman.

Sources:
- NLM data overview: https://www.nlm.nih.gov/research/visible/visible_human.html
- NLM data access and technical characteristics: https://www.nlm.nih.gov/research/visible/getting_data.html
- HRA 3D reference objects, contents and CC BY 4.0: https://hubmapconsortium.github.io/ccf/pages/ccf-3d-reference-library.html
- New HRA portal: https://humanatlas.io/3d-reference-library

## Pediatric and age-specific models

### IT'IS Virtual Family — scientifically useful, but not cleared for redistribution

The current IT'IS inventory lists whole-body references at multiple ages, including 6-year-old boy Thelonious, 11-year-old girl Billie, 5-year-old girl Roberta, 8-year-old boy Dizzy, 8-year-old girl Eartha, 14-year-old boy Louis, adult male/female references, and older-adult Glenn (84-year-old man). The V2.0 Thelonious page reports 22 grouped tissues and offers a separate whole-body shell generated from skin.

However, the official 2024 V2.0 licence says original or modified model data and derivative works must not be distributed or redistributed. Therefore **we must not download these models into the GitHub repository, bundle them with the app, or host them on GitHub Pages under the standard licence**. They remain a candidate only if the provider gives written permission for the exact public web distribution/use. Higher-resolution V3/V4 models include much more detail but the provider says their CAD models are Sim4Life-specific and cannot be exported to other formats.

Sources:
- IT'IS FAQ, model list and use terms: https://itis.swiss/virtual-population/virtual-population/overview-human-models/faq
- IT'IS model generations and ages: https://itis.swiss/virtual-population/virtual-population/vip3
- Thelonious 6-year-old profile and shell: https://itis.swiss/virtual-population/virtual-population/vip2/thelonious
- Ella 26-year-old female profile: https://itis.swiss/virtual-population/virtual-population/vip2/ella
- Official V2.0 licence (2024): https://itis.swiss/assets/Downloads/VirtualPopulation/License_Agreements/LicenseAgreementv2-0_2024.pdf

### Duke XCAT — high-priority request candidate

Duke's Center for Virtual Imaging Trials describes XCAT anatomy files with ICRP pediatric male and female models for newborn, 1, 5, 10 and 15 years, plus 58 additional pediatric models from ages 2–18 and 54 adult models. The resource is supplied on request. Public redistribution terms and a web-compatible licence have not yet been verified, so it must not be bundled or hosted until Duke approves those uses in writing.

Source: https://cvit.duke.edu/resource/xcat-anatomy-files/

### Neonatal brain datasets are not whole-body models

The Developing Human Connectome Project provides neonatal brain MRI and related imaging under a data-sharing agreement. It may be useful in the future neuroanatomy phase, but it is not a whole-body neonatal anatomy model and must not be used to fill the pediatric body-model gap.

Source: https://www.developingconnectome.org/data-release/second-data-release/information-registration-and-download/

## Target model selector

The eventual model selector should expose:
- Newborn
- Infant
- Toddler
- Child
- Adolescent
- Adult
- Older adult

Age categories are navigation groupings only; each displayed model must show its actual donor/reference age, and overlapping ranges should not imply a single universal biological boundary. It is better to have fewer well-documented profiles than to show all ages using an adult model scaled down.

Each profile record should include:
- sex-related anatomical scope; do not equate sex with every aspect of gender identity
- exact reference age and developmental stage
- source/donor description, height/weight if published and relevant
- model version and segmentation coverage
- organs, muscles, vessels, nerves and skeleton coverage
- surface skin-shell coverage
- individual-object naming coverage
- licence, attribution, and whether public hosting/derivatives are permitted
- visible limitations and review status

## Skin and Surface Anatomy — Phase 1 requirement

Surface anatomy is a core part of Gross Anatomy, not a cosmetic outer layer. The viewer should offer both:

1. **Surface mode:** show the external skin contour with named surface landmarks, palpable bony points, muscle contours, organ projections and regional lines.
2. **Layered dissection mode:** independently hide or make transparent the skin surface, subcutaneous tissue, superficial fascia, deep fascia, individual muscles, vessels, nerves and skeleton.

Keep the terminology anatomically precise:
- Skin proper: epidermis and dermis.
- Hypodermis/subcutaneous tissue: beneath the skin proper; do not simply call it skin.
- Superficial and deep fascia: separate layers where source segmentation supports them.
- External skin shell: the 3D external body contour, a different object from a regional skin tissue reference model.

Examples of surface landmarks to map include the jugular notch, clavicle, sternal angle, xiphoid, acromion, scapular spine, vertebral spinous processes, iliac crest, ASIS, pubic symphysis, patella, tibial tuberosity and malleoli. These must be placed on the correct sex/age reference profile and cross-checked against Netter, Gray's, Rohen and expert review. Each landmark should carry its own source and review state.

## Development and release gates

- Do not switch the public site to a sex/age profile until a source-backed model is present and validated.
- Do not build a child model by scaling the adult male mesh.
- Do not merge incompatible models into one undocumented composite. Display a provenance label on every profile and, where necessary, per organ/layer.
- Keep distinct structure IDs and per-part hide/restore controls across each profile.
- Any restricted child dataset stays out of the public repository unless an explicit redistribution licence is obtained.
- Every model and landmark needs a data-source record and attribution; expert review is required before calling anatomy clinically accurate.

The structured profile matrix lives in `data/anatomy-model-profiles.json`.
