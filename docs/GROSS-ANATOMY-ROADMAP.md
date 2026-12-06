# Anatomy Studio — Gross Anatomy Curriculum Roadmap

## Mission

The first major release is a medical-student-oriented **Gross Anatomy (大體／肉眼解剖學)** atlas. The curriculum is organized primarily by body region, with systemic overlays that can be toggled on and off. The platform is educational; it is not a clinical decision-support product.

## Core references and their roles

| Reference | Primary contribution | What it must not be used for |
|---|---|---|
| Netter, *Atlas of Human Anatomy*, 6e (2014) | Visual cross-check of gross anatomical relationships, regional views, landmarks, and spatial orientation | Reproducing, tracing, relabeling, cropping, or substantially redrawing protected Netter plates without a project-specific license |
| Drake, Vogl & Mitchell, *Gray's Anatomy for Students*, 4e (2019) | Written conceptual framework for regional and systemic anatomy, functional context, and clinical correlations | Copying or translating substantial prose, diagrams, tables, questions, or page layouts |
| Rohen, Yokochi & Lütjen-Drecoll, *Anatomy: A Photographic Atlas*, 8e (2016) | Real cadaveric appearance, dissection sequence, topographic/stratigraphic layers, and sectional imaging correlations | Publishing its PDF, photographs, plate reproductions, or substantial text without permission |
| FIPAT Terminologia Anatomica 2 (TA2) | Preferred Latin nomenclature and term hierarchy baseline | Republishing or adapting the whole standard publication when the publication's CC BY-ND terms prohibit derivatives |

Bibliographic, publication, and licensing records are maintained in `data/source-registry.json`. Only materials directly inspected or verified are marked as such. The Netter and Gray copyright pages from the user's own copies should still be checked before the corresponding textbook records are considered fully audited.

## Phase 1 — Core gross anatomy

The first phase covers the complete visible anatomy and its relations, not just isolated organs. Each region should expose:
- Surface landmarks and anatomical planes/directions
- Bones, joints, and ligaments
- Individual muscles and muscle compartments
- Arteries, veins, and major lymphatic pathways
- Peripheral nerves and relevant plexuses
- Organs, cavities, fasciae, spaces, and serous membranes
- Topographic relations, boundaries, contents, and clinically important passageways
- Relevant sectional anatomy and imaging orientation, where source material supports it

### Regional sequence

1. **General anatomy and anatomical language** — anatomical position, planes, directions, movements, basic tissue/structure terminology, and introductory osteology, arthrology and myology.
2. **Back** — vertebral column, joints, ligaments, back muscles, spinal canal, spinal cord relationships, and posterior surface/topography.
3. **Thorax** — thoracic wall, intercostal spaces, diaphragm, pleura, lungs, tracheobronchial tree, mediastinum, heart, pericardium, and major vessels.
4. **Abdomen** — abdominal wall, peritoneum and spaces, gastrointestinal tract, liver, gallbladder/biliary tree, pancreas, spleen, abdominal vessels, and autonomic relations.
5. **Pelvis and perineum** — pelvic walls and floor, pelvic viscera, vascular and neural pathways, perineal compartments and external genital structures.
6. **Lower limb** — hip, gluteal region, thigh compartments, knee, leg compartments, ankle, foot, joints, vessels, nerves, and surface anatomy.
7. **Upper limb** — pectoral/axillary regions, shoulder, arm, elbow, forearm compartments, wrist, hand, joints, brachial plexus and peripheral nerve pathways.
8. **Head and neck** — skull and foramina, face, scalp, orbit, nasal/oral cavities, pharynx, larynx, cervical fascia/spaces, major glands, vessels, cranial nerves, and regional relationships.

This is the project's learning architecture, synthesized from the compatible regional organization of the references. Exact chapter and page mappings must be attached to each anatomy record only after the relevant edition has been inspected.

## Phase 2 — Systemic cross-reference overlays

The same structures can also be explored by system:
- Skeletal
- Articular and ligamentous
- Muscular
- Cardiovascular (arteries, veins, heart)
- Lymphatic
- Respiratory
- Digestive
- Urinary
- Reproductive
- Endocrine
- Nervous (introductory structures only)
- Integumentary and connective tissue

An individual structure should be addressable by both region and system without duplicating its canonical identity.

## Phase 3 — Neuroanatomy specialist expansion (deferred)

Advanced neuroanatomy is deliberately **not** a Phase 1 scope item. Gray's Anatomy for Students 4e has a concise Neuroanatomy Essentials chapter, which can support introductory orientation once its pages are reviewed. A dedicated neuroanatomy textbook is still to be selected and its edition/licensing verified before advanced content is developed.

Future neuroanatomy scope may include CNS regional anatomy, brainstem nuclei and tracts, spinal pathways, cranial nerve nuclei and courses, vascular territories, meninges/CSF spaces, functional pathways, and cross-sectional neuroimaging. These subjects remain deferred until the core gross anatomy dataset is stable and the specialist source is approved.

## Knowledge record quality gates

Every structure record should retain:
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
- Source references with edition, chapter, printed page, and exactly what the source supports
- Review status and documented discrepancies

### Review states

`draft` → `single-source-provisional` → `cross-checked` → `expert-reviewed`

If sources differ, use `conflict` and record the discrepancy. Do not silently blend conflicting descriptions. Mesh names from BodyParts3D are model metadata, not proof that the accompanying function or clinical text is correct.

## Accuracy policy

- Use at least two independent textbook sources for core high-value factual records where possible.
- Distinguish textbook-derived findings from model metadata, FIPAT naming, and general explanatory synthesis.
- Do not mark records expert-reviewed without qualified human anatomy review.
- Never make the app imply surgical or patient-specific precision from a generalized reference model.
- BodyParts3D 4.0 is an adult male reference dataset; document its scope and limitations visibly.
