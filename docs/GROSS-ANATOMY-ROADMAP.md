# Anatomy Studio — Gross Anatomy Curriculum Roadmap

## Mission

The first major release is a medical-student-oriented **Gross Anatomy (大體／肉眼解剖學)** atlas. The application should be structured **regional-first**, with systemic overlays that can be turned on/off. This follows the eight-region organization in *Gray's Anatomy for Students*, while cross-mapping the different but complementary sections in Netter and Rohen.

## Web-verified core references (checked 2026-12-06)

### 1. Netter — *Atlas of Human Anatomy*, 6th edition

- Author: Frank H. Netter
- ISBN: 978-1-4557-0418-7
- Publisher: Saunders / Elsevier
- Elsevier product page: https://shop.elsevier.com/books/atlas-of-human-anatomy/netter/978-1-4557-0418-7
- Public publisher contents are organized as: Head and Neck (starts p. 1); Back and Spinal Cord (p. 149); Thorax (p. 175); Abdomen (p. 240); Pelvis and Perineum (p. 331); Upper Limb (p. 400); Lower Limb (p. 469); Cross-Sectional Anatomy (p. 532).
- Use: spatial and visual cross-check of topography, regional relationships, neurovascular corridors, and sectional anatomy.
- **Rights:** Netter Collection images are rights-managed. Elsevier says a licence purchased for an illustration permits one use in one specific project; the image must be relicensed for another project unless a bulk licence covers the planned use. This app will not publish Netter plates unless the licence explicitly covers web/app distribution. Source: https://www.elsevier.support/netterimages/answer/how-do-i-obtain-a-copyright-or-license-for-a-netter-imageillustration

### 2. Gray's — *Gray's Anatomy for Students*, 4th edition

- Authors: Richard L. Drake, A. Wayne Vogl, Adam W. M. Mitchell
- ISBN: 978-0-323-39304-1
- Publisher: Elsevier; publication year 2019.
- Publisher page: https://shop.elsevier.com/books/grays-anatomy-for-students/drake/978-0-323-39304-1
- Its eight regional chapters are: The Body; Back; Thorax; Abdomen; Pelvis/Perineum; Lower Limb; Upper Limb; Head and Neck.
- The eBook offers bonus systemic anatomy chapters: Cardiovascular, Respiratory, Gastrointestinal, Urogenital, Lymphatic, and Nervous systems.
- **Important neuro detail:** the publisher identifies “Neuroanatomy Essentials” as an **e-only bonus chapter**. It is suitable for introductory orientation, not a substitute for a dedicated neuroanatomy text.
- Use: main written framework for regional and systemic gross anatomy, clinical context, surface anatomy, and diagnostic image correlation.
- Rights: treat text, figures, diagrams, tables and ancillary materials as protected; use original educational explanations and source citations instead of reproducing substantial material.

### 3. Rohen, Yokochi & Lütjen-Drecoll — *Anatomy: A Photographic Atlas*, 8th edition

- Authors: Johannes W. Rohen, Chihiro Yokochi, Elke Lütjen-Drecoll
- Print eighth edition: 2016; ISBN 978-1-4511-9318-3 (also catalogued as 978-1-4963-0870-2 in another Wolters Kluwer print listing).
- LWW 8e interactive eBook product listing: ISBN 978-1-4511-1443-0, dated 2019.
- Institutional catalogue: https://iucat.iu.edu/catalog/15551269
- Official Wolters Kluwer 9e-to-8e syllabus conversion guide: https://assets.contenthub.wolterskluwer.com/api/public/content/f5994f08335549029405a8044655a51d
- Eighth-edition section starts: General Anatomy (p. 1); Head and Neck (p. 19); Trunk (p. 189); Thoracic Organs (p. 251); Abdominal Organs (p. 299); Retroperitoneal Organs (p. 333); Upper Limb (p. 380); Lower Limb (p. 446).
- Use: cadaveric morphology, dissection layers, topographic relationships, vascular/nerve routes, and the appearance of real specimens.
- Rights: use for factual cross-checking only; do not publish scanned pages, cadaver photographs, figures, or substantial text without permission.

## Why this structure is correct for the project

The three references have complementary rather than interchangeable roles:

| Need | Primary reference contribution |
|---|---|
| Region structure and prose | Gray's 4e |
| Visual spatial relationships and views | Netter 6e |
| Real specimens, dissection layers and topographic sequence | Rohen 8e |
| System-level cross-linking | Gray's bonus systemic chapters + Netter/Rohen regional views |
| Cross-sectional orientation | Netter section 8 + Rohen sectional material + Gray's correlative images |

The eight main app regions follow Gray's explicit regional chapter sequence. Netter and Rohen records keep their own section names and printed page references. **Do not pretend the books use identical order or granularity.** The data model should map their independently named sections onto a canonical application region.

## Phase 1 — Core gross anatomy

Each region must cover structures *and relationships*, not just isolated labels:
- Surface landmarks and anatomical planes/directions
- Bones, joints, and ligaments
- Individual muscles, compartments, origins/insertions where supported
- Arteries, veins, and major lymphatic pathways
- Peripheral nerves, roots, plexuses and relevant branches
- Organs, cavities, fasciae, spaces, and serous membranes
- Topographic relations, boundaries, contents, and clinically important passageways
- Relevant sectional anatomy and image orientation, where the sources support it

### Regional sequence and source crosswalk

1. **The Body / General Anatomy** — anatomical position, planes, directions, surface landmarks, introductory osteology, arthrology, myology, and organization of circulatory, lymphatic, and nervous systems. Gray's: The Body. Netter: regional terminology/topographic introductions within sections. Rohen: General Anatomy, pp. 1–18.
2. **Back** — vertebral column, joints, ligaments, back muscle layers, vertebral canal, spinal cord topography. Gray's: Back. Netter: Back and Spinal Cord, starts p.149. Rohen: material is divided between Head and Neck / Trunk sections; map individual TOC entries, not a fabricated single chapter match.
3. **Thorax** — thoracic wall, intercostal spaces, diaphragm, pleura, lungs, bronchial tree, mediastinum, heart, pericardium, and major vessels. Gray's: Thorax. Netter: Thorax, starts p.175. Rohen: Thoracic Organs, starts p.251, plus trunk material.
4. **Abdomen** — abdominal wall, peritoneum/spaces, GI tract, liver, biliary tree, pancreas, spleen, abdominal vessels and innervation. Gray's: Abdomen. Netter: Abdomen, starts p.240. Rohen: Abdominal Organs, starts p.299.
5. **Pelvis and Perineum** — pelvic walls/floor, pelvic viscera, pelvic vasculature and innervation, perineal compartments. Gray's: Pelvis/Perineum. Netter: Pelvis and Perineum, starts p.331. Rohen: relevant content is spread across Retroperitoneal Organs and Lower Limb; map by topic.
6. **Lower Limb** — hip, gluteal region, thigh, knee, leg, ankle/foot, joints, vessels, nerves, and surface anatomy. Gray's: Lower Limb. Netter: Lower Limb, starts p.469. Rohen: Lower Limb, starts p.446.
7. **Upper Limb** — pectoral/axillary regions, shoulder, arm, elbow, forearm, wrist, hand, joints, brachial plexus and peripheral nerves. Gray's: Upper Limb. Netter: Upper Limb, starts p.400. Rohen: Upper Limb, starts p.380.
8. **Head and Neck** — skull/foramina, face, scalp, orbit, nasal/oral cavities, pharynx, larynx, cervical fascia/spaces, glands, vessels and cranial nerves. Gray's: Head and Neck. Netter: Head and Neck, starts p.1. Rohen: Head and Neck, starts p.19.

Netter provides a separate Cross-Sectional Anatomy section starting p.532. Cross-sectional views should be attached across regions, rather than treated as a ninth body region.

## Phase 2 — Systemic cross-reference overlays

Same canonical structure IDs must be discoverable by region and system:
- Skeletal
- Articular and ligamentous
- Muscular
- Cardiovascular (heart, arteries, veins)
- Lymphatic
- Respiratory
- Digestive
- Urinary
- Reproductive
- Endocrine
- Nervous (introductory structures only)
- Integumentary and connective tissue

Gray's 4e publisher page explicitly lists separate eBook systemic chapters for cardiovascular, respiratory, gastrointestinal, urogenital, lymphatic, and nervous systems. These are an additional cross-reference, not a replacement for the regional framework.

## Phase 3 — Neuroanatomy specialist expansion (deferred)

Advanced neuroanatomy remains **out of Phase 1**. Gray's 4e includes an e-only “Neuroanatomy Essentials” bonus chapter and a systemic nervous-system chapter; these can support introductory orientation only.

Future textbook candidates, not yet selected:
- **Hal Blumenfeld, *Neuroanatomy through Clinical Cases*, 3e** (ISBN 978-1-60535-962-5; Oxford/Sinauer). Strong candidate for pathways, neurologic examination, neuroradiology, clinical localization, brainstem/cranial nerves, cerebellum, basal ganglia and higher-order systems. NLM catalogue: https://www.ncbi.nlm.nih.gov/nlmcatalog/101761728 ; OUP resource page: https://learninglink.oup.com/access/blumenfeld3e
- **Stephen G. Waxman, *Clinical Neuroanatomy*, 30e** (2024; ISBN 978-1-264-58362-1; McGraw Hill). Strong candidate as a concise visual clinical companion covering spinal cord, brain, functional systems, diagnostic aids and cases. Publisher: https://www.mheducation.com/highered/mhp/product/clinical-neuroanatomy-30th-edition.html

The project should select a primary text plus a complementary reference only after the Gross Anatomy curriculum is stable and the user approves the specific editions. A separate terminology source exists: FIPAT *Terminologia Neuroanatomica* (2017), officially recognized by IFAA; it is a nomenclature standard, **not** a textbook. See https://ifaa.net/committees/anatomical-terminology-fipat/fipat-ifaa-terminologies/

## Knowledge record quality gates

Each structure record should retain:
- Canonical internal ID
- Taiwan Traditional Chinese name, English name, Latin term, synonyms
- FIPAT term and source/version when applicable
- Parent/child and regional/system membership
- 3D source mesh ID(s), dataset and licence
- Anatomical position/topography and adjacent structures
- Function and clinically relevant relations
- For muscles: origin, insertion, action, innervation, blood supply
- For nerves: roots, course, branches, motor/sensory distribution
- For vessels: origin, course, branches, territory, anastomoses
- For organs: parts, surfaces, borders, relations, vessels, innervation
- Textbook source ID, edition, section/chapter, printed page, and what that source actually supports
- Review status and documented discrepancies

### Review states

`draft` → `single-source-provisional` → `cross-checked` → `expert-reviewed`

If sources differ, use `conflict` and record the discrepancy. Do not silently blend conflicting descriptions. Mesh names from BodyParts3D are model metadata, not proof that the accompanying functional or clinical text is correct.

## Accuracy policy

- Use at least two independent textbook sources for high-value factual records where possible.
- Distinguish textbook-derived findings from model metadata, FIPAT nomenclature, and general explanatory synthesis.
- Do not mark records expert-reviewed without qualified human anatomy review.
- Never imply surgical or patient-specific precision from a generalized reference model.
- BodyParts3D 4.0 is an adult male reference dataset; document its scope and limitations visibly.


## Additional core requirement — sex, age and surface anatomy

Gender/sex-related anatomy and actual developmental age must be represented by distinct, traceable model profiles. The existing BodyParts3D model remains an adult male reference only. The public-data route for an adult female reference is the NLM Visible Human Female image volume, supplemented by expert-reviewed HuBMAP/HRA female organs and tissue objects. This is not yet a complete named female whole-body mesh.

Child profiles are a separate workstream. IT'IS has real child reference models but the 2024 V2.0 licence prohibits distributing model data and derivative works. Duke XCAT lists male/female child reference models from newborn to 15 years plus additional pediatric models, but app redistribution rights need to be obtained. Do not use the adult mesh scaled down as pediatric anatomy.

Surface anatomy is a Phase 1 learning requirement. Separate the external body-surface shell from skin proper (epidermis/dermis), hypodermis/subcutaneous tissue, superficial fascia, deep fascia, muscles and skeleton. Add source-backed surface landmarks to the appropriate profile. HRA skin reference objects support tissue-level learning, but are not a complete full-body external skin shell.

See `docs/SEX-AGE-SURFACE-ANATOMY.md` and `data/anatomy-model-profiles.json` for source coverage, actual donor ages, candidate licences and the profile schema.


## Terminology display order

The application uses **English anatomical terminology as the primary label** and Traditional Chinese as the secondary helper label. Latin terminology is a separate field, shown only when an independently verified Latin term is available. Do not use an English FMA term as if it were a Latin name. Apply this policy in 3D callouts, structure lists, search, the inspector, model profiles, and future clinical movement cards.

## Pose Editor and Clinical Movement Explorer

Anatomical posture editing is a separate capability from changing the camera angle. The current BodyParts3D geometry is static and is not attached to a validated skeleton rig. True posing requires an anatomical joint hierarchy, correct pivots, muscle origin/insertion/tendon paths, soft-tissue skinning, and continuous nerves/vessels across joints. Until those are available, do not claim that rotating the view or moving a whole limb is a clinically accurate pose.

The future Clinical Movement Explorer should connect a movement to its patient starting position, examiner resistance direction, primary muscles, synergists/stabilisers, peripheral nerves, typical myotomes, and common localisation patterns. The first provisional records are in `data/clinical-movement-library.json`. They are based on NCBI StatPearls clinical references, the official MRC power scale and a peer-reviewed radiculopathy/mononeuropathy review; they remain provisional until anatomical textbook cross-check and clinician review.

See `docs/POSE-RIG-CLINICAL-EXAM.md` and `data/pose-editor-spec.json`.
