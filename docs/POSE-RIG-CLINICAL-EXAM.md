# Pose Editor and Clinical Movement Explorer

## Terminology policy

All anatomical and clinical terminology is displayed **English first, Traditional Chinese second**. Latin nomenclature is a separate field and is only shown when a verified Latin term exists. An English label must never be falsely presented as a Latin name.

Examples:
- **Pectoralis major** — 胸大肌
- **Deltoid** — 三角肌
- **Shoulder abduction** — 肩關節外展
- **Axillary nerve** — 腋神經
- **C5–C6 nerve roots** — C5–C6 神經根

Apply the same order to the 3D selection callout, structure list, inspector, search results, clinical movement cards, pose controls, references, and model selector. Search must match English, Traditional Chinese, Simplified Chinese, verified Latin and source identifiers.

## Current implementation boundary

The viewer supports orbit/zoom and camera orientations; these change the camera, not the body's joint posture. BodyParts3D 4.0 and the fallback preview are static geometry. The current detailed meshes are grouped for efficient rendering, not attached to a validated skeletal rig.

**Do not describe camera rotation as body posing. Do not rotate a whole upper limb, muscle, artery or nerve as a crude substitute for a rig.** Such manipulation can break muscle attachments and make vascular and neural continuity anatomically false.

The ground plane, floor circle, platform and grid have been removed from both detailed and fallback scenes to keep the model unobstructed.

## Pose Editor — planned architecture

The pose editor needs:
1. A skeleton hierarchy with explicit joint centres and parent/child segments.
2. Anatomically placed joint pivots and controlled degrees of freedom.
3. Muscle origin and insertion landmarks, tendon paths and the joints each muscle crosses.
4. Deformation/skin weights for skin and soft tissue. Multi-joint muscles must not move as a single rigid block.
5. Continuous nerve and vessel paths through the joint region.
6. Source-backed joint ranges and limits. Never invent a range of motion.
7. Presets and manual joint-angle controls, with reversible reset and left/right comparison.

Planned pose presets include Anatomical Position, Neutral Standing, Supine, Prone, Seated Examination, Shoulder Abduction Test, Elbow Flexion Test, Elbow Extension Test, Finger Abduction Test, Hip Flexion Test, Knee Extension Test, Ankle Dorsiflexion Test, and Single-leg Heel Raise. Each preset must link to a clinical movement record and disclose if it is only a teaching position rather than a dynamic simulation.

The structured pose specification is in `data/pose-editor-spec.json`.

## Clinical Movement Explorer — first data model

Each movement record contains:
- Movement name, English primary and Traditional Chinese secondary
- Patient starting position and movement instruction
- Examiner resistance direction and stabilisation notes
- Prime movers and relevant synergists/stabilisers
- Peripheral nerve(s) and commonly tested nerve root(s)
- MRC 0–5 grading context
- Common substitutions and limitations
- Source references and clinical review status

The initial provisional movement library covers shoulder abduction, elbow flexion/extension, wrist extension, finger flexion/abduction, hip flexion, knee extension, ankle dorsiflexion, great-toe extension and ankle plantarflexion.

Source-based examples use StatPearls *Neurologic Exam* (updated 2025-12-13), StatPearls *Muscle Strength Grading* (updated 2025-04-27), the official MRC scale and a peer-reviewed review on differentiating radiculopathy from mononeuropathy. The MRC scale is reusable under OGL 3.0 with Medical Research Council attribution; other articles are link/citation references only.

Data lives in `data/clinical-movement-library.json`.

## Teaching logic: movement → muscle → nerve → root

For example:
- **Shoulder abduction** — primarily Deltoid (Axillary nerve; C5–C6), assisted by Supraspinatus (Suprascapular nerve; C5–C6).
- **Elbow flexion** — Biceps brachii and Brachialis (Musculocutaneous nerve; mainly C5–C6), with Brachioradialis (Radial nerve; C5–C6).
- **Finger abduction** — Dorsal interossei (deep branch of Ulnar nerve; C8–T1, with T1 commonly emphasized).
- **Knee extension** — Quadriceps femoris (Femoral nerve; L2–L4).
- **Ankle dorsiflexion** — Tibialis anterior (Deep fibular nerve; L4–L5).
- **Great toe extension** — Extensor hallucis longus (Deep fibular nerve; L5).
- **Ankle plantarflexion** — Gastrocnemius and Soleus (Tibial nerve; S1–S2).

These are typical teaching associations, not exclusive one-to-one mappings. Individual muscles may receive multiple root contributions, and one movement is produced by several muscles.

## Possible muscle and nerve problems — safe teaching design

The future learning experience should compare patterns, not output diagnoses. Planned paired lessons:
- C8–T1 radiculopathy versus Ulnar neuropathy
- L4–L5 radiculopathy versus Common fibular neuropathy
- Axillary neuropathy versus C5–C6 root-level weakness
- Femoral neuropathy versus L2–L4 root-level weakness

For each comparison, learners should see:
- Muscle tests sharing the same nerve root but supplied by different peripheral nerves
- Other muscles supplied by the same peripheral nerve but different roots
- Sensory territories, reflexes and anatomical pathways
- Pain, joint range, effort and substitution as alternative explanations
- Why one weak test alone cannot localise a lesion

Never state that a particular weak movement proves a single nerve injury. The library is for education, not a clinical decision-support tool.

## Quality gate

All clinical movement data begins as `single-source-clinical-provisional`. It can become `cross-checked` only after its muscle, nerve, root, patient position and resistance method have been compared against the anatomy textbooks and clinical sources. It can become `expert-reviewed` only after a qualified clinician/anatomist reviews the record. Pediatric test positions and interpretation need separate developmental sources and must not be inferred from adult examination routines.
