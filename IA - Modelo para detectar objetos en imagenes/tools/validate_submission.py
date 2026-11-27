"""Valida un submission.csv contra sample_submission.csv, scene_schema.json y el benchmark de preguntas.

Uso:  python tools/validate_submission.py [ruta_submission.csv] [carpeta_data]
      (por defecto: outputs/submission.csv y data/)
Sale con código 1 si hay errores.
"""
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

import jsonschema
import pandas as pd

sub_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("outputs/submission.csv")
data_dir = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("data")

schema = json.load(open(data_dir / "scene_schema.json", encoding="utf-8"))
validator = jsonschema.Draft202012Validator(schema)
sample = pd.read_csv(data_dir / "sample_submission.csv")
qa_ids = defaultdict(set)
for line in open(data_dir / "tpi_2026_qa_public" / "questions_dev.jsonl", encoding="utf-8"):
    if line.strip():
        q = json.loads(line)
        qa_ids[Path(q["image_file"]).stem].add(q["question_id"])

sub = pd.read_csv(sub_path)
errors, warnings = [], []
if list(sub.columns) != ["image_id", "SceneJSON"]:
    errors.append(f"columnas {list(sub.columns)} != ['image_id', 'SceneJSON']")
if sub.image_id.tolist() != sample.image_id.tolist():
    errors.append(f"image_id no coincide con sample_submission ({len(sub)} filas vs {len(sample)}, mismo orden requerido)")

n_objects, n_relations = [], []
for image_id, raw in zip(sub.image_id, sub.SceneJSON):
    try:
        scene = json.loads(raw)
    except (TypeError, json.JSONDecodeError) as e:
        errors.append(f"{image_id}: JSON inválido ({e})")
        continue
    for e in validator.iter_errors(scene):
        errors.append(f"{image_id}: esquema {e.json_path}: {e.message[:150]}")
    image = scene.get("image", {})
    if image.get("id") != image_id:
        errors.append(f"{image_id}: image.id = {image.get('id')!r}")
    W, H = image.get("width"), image.get("height")
    if not isinstance(W, int) or not isinstance(H, int):
        continue   # ya reportado por el esquema
    objects = scene.get("objects", [])
    ids = {o.get("id") for o in objects}
    if len(ids) != len(objects):
        errors.append(f"{image_id}: ids de objetos duplicados")
    for o in objects:
        mask, bbox = o.get("mask", {}), o.get("bbox", [0, 0, 0, 0])
        if mask.get("size") != [H, W]:
            errors.append(f"{image_id}/{o.get('id')}: mask.size {mask.get('size')} != [alto, ancho] = {[H, W]}")
        elif sum(mask.get("counts", [])) != W * H:
            errors.append(f"{image_id}/{o.get('id')}: suma de counts != alto*ancho")
        if not (0 <= bbox[0] < bbox[2] <= W + 1 and 0 <= bbox[1] < bbox[3] <= H + 1):
            errors.append(f"{image_id}/{o.get('id')}: bbox {bbox} no es xyxy válida dentro de la imagen")
    for r in scene.get("relations", []):
        if r.get("subject") not in ids or r.get("object") not in ids:
            errors.append(f"{image_id}: relación con id inexistente {r}")
    for field in ("questions", "questions_llm"):
        for a in scene.get(field, []) or []:
            missing = set(a.get("evidence", [])) - ids
            if missing:
                errors.append(f"{image_id}/{field}/{a.get('question_id')}: evidencia inexistente {sorted(missing)[:3]}")
    if image_id in qa_ids:
        got = {a.get("question_id") for a in scene.get("questions", []) or []}
        if qa_ids[image_id] - got:
            errors.append(f"{image_id}: faltan en questions {sorted(qa_ids[image_id] - got)}")
        got_llm = {a.get("question_id") for a in scene.get("questions_llm", []) or []}
        if qa_ids[image_id] - got_llm:
            warnings.append(f"{image_id}: questions_llm incompleto ({len(got_llm)}/{len(qa_ids[image_id])}) — obligatorio para promoción")
    n_objects.append(len(objects))
    n_relations.append(len(scene.get("relations", [])))

print(f"Archivo: {sub_path} ({sub_path.stat().st_size / 1e6:.1f} MB, {len(sub)} filas)")
if n_objects:
    print(f"Objetos por imagen: min {min(n_objects)}, media {sum(n_objects) / len(n_objects):.1f}, max {max(n_objects)} | "
          f"relaciones media {sum(n_relations) / len(n_relations):.0f}, max {max(n_relations)}")
    print(f"Imágenes sin objetos: {n_objects.count(0)}")
if warnings:
    print(f"\nADVERTENCIAS ({len(warnings)}):")
    for w in warnings[:10]:
        print("  -", w)
if errors:
    kinds = Counter(e.split(":")[1].strip().split(" ")[0] if ":" in e else "otro" for e in errors)
    print(f"\nERRORES ({len(errors)}): {dict(kinds)}")
    for e in errors[:30]:
        print("  -", e)
    print("\nENTREGA INVÁLIDA")
    sys.exit(1)
print("\nENTREGA VÁLIDA")
