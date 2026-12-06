"""Batch-export the open Z-Anatomy Blender scene into browser-ready GLB layers.

Usage:
  1. Install the official Z-Anatomy.zip as a Blender Application Template.
  2. In Blender, choose File > New > Z-Anatomy to open the atlas scene.
  3. Switch to the Scripting workspace and open this file.
  4. Set OUTPUT_DIR to the Anatomy Studio public/models directory.
  5. Run Script.

Output:
  public/models/*.glb and public/models/manifest.json

The script classifies mesh objects using their names and collection names. Review
SYSTEM_KEYWORDS and the generated manifest before publishing: the source project
contains third-party assets with separate license terms.
"""

import bpy
import json
import re
from pathlib import Path

# Edit this path if you want the GLB bundle in another directory.
OUTPUT_DIR = Path(bpy.path.abspath("//")) / "anatomy-studio" / "public" / "models"

SYSTEM_KEYWORDS = {
    "nervous": ["nerv", "neuro", "brain", "enceph", "ganglion", "spinal cord", "mening"],
    "circulatory": ["arter", "vein", "vessel", "blood", "vascular", "cardio", "lymph"],
    "muscular": ["muscle", "muscular", "myo", "muscul", "tendon"],
    "organs": ["organ", "visc", "digest", "respirat", "lung", "heart", "liver", "kidney", "stomach", "spleen", "pancreas", "thyroid", "gland"],
    "skeleton": ["bone", "skeleton", "osse", "vertebr", "cartilage", "ligament", "joint", "rib", "skull", "pelvis"],
}

SYSTEM_LABELS = {
    "skeleton": "骨骼系統",
    "muscular": "肌肉系統",
    "organs": "內臟系統",
    "nervous": "神經系統",
    "circulatory": "血液循環",
    "other": "其他 / 未分類",
}


def collection_names(obj):
    names = []
    for collection in obj.users_collection:
        names.append(collection.name)
        parent = collection
        while parent and parent.name not in names:
            parent = parent
            # Blender collection parent links are indirect; root-layer names are
            # also gathered from the object's direct collection membership.
            break
    return names


def classify(obj):
    searchable = " ".join([obj.name] + collection_names(obj)).lower()
    for system_id, keywords in SYSTEM_KEYWORDS.items():
        if any(re.search(r"\b" + re.escape(word) + r"\b", searchable) or word in searchable for word in keywords):
            return system_id
    return "other"


def safe_name(value):
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", value.strip()).strip("_").lower()
    return slug or "anatomy"


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    mesh_objects = [obj for obj in bpy.context.scene.objects if obj.type == "MESH" and not obj.hide_render]
    if not mesh_objects:
        raise RuntimeError("目前場景找不到可匯出的 Mesh 物件，請確認已開啟 Z-Anatomy 人體模型。")

    buckets = {key: [] for key in SYSTEM_LABELS}
    for obj in mesh_objects:
        system_id = classify(obj)
        obj["system"] = system_id  # exported as glTF extras and used by the viewer
        obj["anatomy_label"] = obj.name
        buckets[system_id].append(obj)

    original_selection = list(bpy.context.selected_objects)
    original_active = bpy.context.view_layer.objects.active
    manifest_systems = []

    try:
        for system_id, objects in buckets.items():
            if not objects:
                continue
            bpy.ops.object.select_all(action="DESELECT")
            for obj in objects:
                obj.select_set(True)
            bpy.context.view_layer.objects.active = objects[0]

            filename = f"{system_id}.glb"
            filepath = OUTPUT_DIR / filename
            bpy.ops.export_scene.gltf(
                filepath=str(filepath),
                export_format="GLB",
                use_selection=True,
                export_apply=True,
                export_extras=True,
                export_yup=True,
                export_normals=True,
                export_materials="EXPORT",
                export_cameras=False,
                export_lights=False,
            )
            manifest_systems.append({
                "id": system_id,
                "name": SYSTEM_LABELS[system_id],
                "path": f"/models/{filename}",
                "objects": len(objects),
            })
            print(f"[Anatomy Studio] Exported {filename}: {len(objects)} mesh objects")
    finally:
        bpy.ops.object.select_all(action="DESELECT")
        for obj in original_selection:
            if obj.name in bpy.context.scene.objects:
                obj.select_set(True)
        if original_active and original_active.name in bpy.context.scene.objects:
            bpy.context.view_layer.objects.active = original_active

    manifest = {
        "version": 1,
        "source": "Z-Anatomy / Models-of-human-anatomy",
        "license": "CC BY-SA 4.0; review third-party model licenses before redistribution",
        "systems": manifest_systems,
    }
    manifest_path = OUTPUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nDone. {len(manifest_systems)} GLB layers written to: {OUTPUT_DIR}")
    print("Review manifest.json and the CC license notes before uploading the model bundle.")


main()

