import base64
import collections
import io
import json
import os
import re
import threading
import unicodedata
from datetime import datetime
from typing import Optional

import numpy as np
import pandas as pd
import tensorflow as tf
import torch
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from huggingface_hub import hf_hub_download
from PIL import Image, ImageFile, ImageOps
from pydantic import BaseModel
from transformers import CLIPModel, CLIPProcessor

ImageFile.LOAD_TRUNCATED_IMAGES = True

APP_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(APP_DIR, 'model_cnn_daun_cabai.keras')
CLASSES_PATH = os.path.join(APP_DIR, 'model_cnn_daun_cabai_classes.json')
CSV_PATH = os.path.join(APP_DIR, 'Dataset.csv')
EVAL_STATS_PATH = os.path.join(APP_DIR, 'eval_stats.json')
HISTORY_FILE = '/tmp/cabaiscan_history.json'

HF_DATASET_REPO = os.environ.get('HF_DATASET_REPO', 'tokisak1/CabaiScan-Dataset')
CLIP_MODEL_NAME = 'openai/clip-vit-base-patch32'

# ====================== THRESHOLD & PROMPT ASLI NOTEBOOK ======================
LEAF_PROMPTS = [
    'a photo of a plant leaf', 'a close up photo of a green leaf with veins',
    'a single leaf on a plant', 'a photograph of foliage and leaves',
    'a leaf from a crop plant',
]
NON_LEAF_PROMPTS = [
    'a photo of an animal', 'a photo of a dog or cat', 'a photo of a person',
    'a photo of a car or vehicle', 'a photo of a building', 'a photo of food',
    'a photo of a landscape', 'a photo of a household object',
]
CHILI_PROMPTS = [
    'a photograph of a chili pepper plant leaf',
    'a green leaf of Capsicum annuum, chili pepper plant',
    'a close up of leaves growing on a chili pepper plant',
]
OTHER_PLANT_PROMPTS = [
    'a leaf from a tomato plant', 'a leaf from a potato plant',
    'a leaf from a cucumber plant', 'a leaf from a citrus tree',
]

LEAF_SCORE_THRESHOLD = 0.14
LEAF_MARGIN_THRESHOLD = -0.02
CHILI_MARGIN_THRESHOLD = -0.08
CNN_CONFIDENCE_THRESHOLD = 60.0

LABEL_ALIASES = {
    'daun kering': 'Daun Kering / Kurang Nutrisi',
    'daun kering kurang nutrisi': 'Daun Kering / Kurang Nutrisi',
    'daun bakteri': 'Daun Bakteri', 'penyakit bakteri': 'Daun Bakteri',
    'daun bercak': 'Daun Bercak', 'penyakit bercak': 'Daun Bercak', 'penyakit bintik': 'Daun Bercak',
    'daun kutu kebul': 'Daun Kutu Kebul / Ada Hama',
    'penyakit kutu kebul': 'Daun Kutu Kebul / Ada Hama',
    'kutu kebul': 'Daun Kutu Kebul / Ada Hama',
    'daun keriting': 'Daun Keriting', 'penyakit daun keriting': 'Daun Keriting',
    'daun sehat': 'Daun Sehat',
}


def normalisasi_label(teks: str) -> str:
    teks = unicodedata.normalize('NFKD', str(teks)).encode('ascii', 'ignore').decode('ascii')
    teks = re.sub(r'[^a-z0-9]+', ' ', teks.casefold().strip())
    return re.sub(r'\s+', ' ', teks).strip()


def _pretty_class(c: str) -> str:
    return ' '.join(w.capitalize() for w in str(c).split())


def _thumb_data_uri(img: Image.Image, size: int = 96) -> str:
    try:
        t = ImageOps.fit(img.convert('RGB'), (size, size), Image.BILINEAR)
        buf = io.BytesIO()
        t.save(buf, format='JPEG', quality=82)
        return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')
    except Exception:
        return ''


# ====================== LOAD BASIS PENGETAHUAN CSV ======================
df_keterangan = None
if not os.path.isfile(CSV_PATH):
    try:
        downloaded_csv = hf_hub_download(
            repo_id=HF_DATASET_REPO,
            repo_type='dataset',
            filename='Keterangan/Dataset.csv',
        )
        CSV_PATH = downloaded_csv
    except Exception as exc:
        print(f'Peringatan: gagal mengunduh Dataset.csv dari Hugging Face: {exc}')

if os.path.isfile(CSV_PATH):
    df_keterangan = pd.read_csv(CSV_PATH)
    df_keterangan['Label'] = df_keterangan['Label'].astype(str).str.strip()
    df_keterangan['_norm'] = df_keterangan['Label'].map(normalisasi_label)
    print(f'Basis pengetahuan CSV dimuat ({len(df_keterangan)} label).')


def cari_keterangan(predicted_class: str):
    if df_keterangan is None:
        return None, str(predicted_class).strip()
    label_asli = str(predicted_class).strip()
    label_csv_tujuan = LABEL_ALIASES.get(normalisasi_label(label_asli), label_asli)
    cocok = df_keterangan[df_keterangan['_norm'] == normalisasi_label(label_csv_tujuan)]
    return (None if cocok.empty else cocok.iloc[0]), label_csv_tujuan


def _format_disease_info(row) -> Optional[dict]:
    if row is None:
        return None
    return {
        'id': str(row['ID']).strip(),
        'label': str(row['Label']).strip(),
        'penyebab': str(row['Penyebab']).strip(),
        'gejala': str(row['Gejala']).strip(),
        'solusi_pengobatan': str(row['Solusi_Pengobatan']).strip(),
        'rekomendasi_obat': str(row['Rekomendasi_Obat']).strip(),
        'pencegahan': str(row['Pencegahan']).strip(),
        'source': os.path.basename(CSV_PATH),
    }


# ====================== LOAD MODEL CNN MOBILENETV2 ======================
model = None
classes = [
    'daun bakteri',
    'daun bercak',
    'daun kering kurang nutrisi',
    'daun keriting',
    'daun kutu kebul',
    'daun sehat',
]
IMG_SIZE = (96, 96)
MODE = 'transfer'

if os.path.isfile(CLASSES_PATH):
    with open(CLASSES_PATH, 'r', encoding='utf-8') as f:
        cls_info = json.load(f)
    if isinstance(cls_info, dict):
        classes = cls_info.get('classes', classes)
        IMG_SIZE = tuple(cls_info.get('img_size', [96, 96]))
        MODE = cls_info.get('mode', 'transfer')

if os.path.isfile(MODEL_PATH):
    model = tf.keras.models.load_model(MODEL_PATH)
    print('Model CNN MobileNetV2 berhasil dimuat:', MODEL_PATH)
else:
    print('PERINGATAN: model_cnn_daun_cabai.keras belum ada di direktori Space.')


# ====================== LOAD CLIP ZERO-SHOT ======================
clip_device = 'cuda' if torch.cuda.is_available() else 'cpu'
clip_model = CLIPModel.from_pretrained(CLIP_MODEL_NAME).to(clip_device).eval()
clip_processor = CLIPProcessor.from_pretrained(CLIP_MODEL_NAME)

_GROUPS = [LEAF_PROMPTS, NON_LEAF_PROMPTS, CHILI_PROMPTS, OTHER_PLANT_PROMPTS]
_ALL_PROMPTS = [p for g in _GROUPS for p in g]
_SLICES, _s = [], 0
for g in _GROUPS:
    _SLICES.append(slice(_s, _s + len(g)))
    _s += len(g)
_text_inputs = {
    k: v.to(clip_device)
    for k, v in clip_processor.tokenizer(_ALL_PROMPTS, return_tensors='pt', padding=True).items()
}
print('CLIP siap di:', clip_device)


@torch.no_grad()
def validate_chili_leaf(image: Image.Image) -> dict:
    pix = clip_processor.image_processor(
        image.convert('RGB'), return_tensors='pt'
    )['pixel_values'].to(clip_device)
    out = clip_model(**_text_inputs, pixel_values=pix)
    img_f = out.image_embeds / out.image_embeds.norm(dim=-1, keepdim=True)
    txt_f = out.text_embeds / out.text_embeds.norm(dim=-1, keepdim=True)
    sims = (img_f @ txt_f.T).squeeze(0).cpu().numpy()
    leaf_s, nonleaf_s, chili_s, other_s = [float(np.max(sims[s])) for s in _SLICES]

    leaf_margin, chili_margin = leaf_s - nonleaf_s, chili_s - other_s
    accepted = (
        leaf_s >= LEAF_SCORE_THRESHOLD
        and leaf_margin >= LEAF_MARGIN_THRESHOLD
        and chili_margin >= CHILI_MARGIN_THRESHOLD
    )
    return {
        'accepted': bool(accepted),
        'leaf_score': leaf_s,
        'nonleaf_score': nonleaf_s,
        'leaf_margin': leaf_margin,
        'chili_score': chili_s,
        'otherplant_score': other_s,
        'chili_margin': chili_margin,
    }


# ====================== EVAL STATS & HISTORY STORE ======================
EVAL_STATS = None
if os.path.isfile(EVAL_STATS_PATH):
    with open(EVAL_STATS_PATH, 'r', encoding='utf-8') as f:
        EVAL_STATS = json.load(f)

_HISTORY_LOCK = threading.Lock()
_INFER_LOCK = threading.Lock()


def _load_history():
    if os.path.isfile(HISTORY_FILE):
        try:
            with open(HISTORY_FILE, 'r', encoding='utf-8') as f:
                data = json.load(f)
            if isinstance(data, list):
                return data
        except Exception:
            pass
    return []


def _save_history(items):
    try:
        with open(HISTORY_FILE, 'w', encoding='utf-8') as f:
            json.dump(items[-200:], f)
    except Exception:
        pass


_HISTORY_STORE = _load_history()
_NEXT_HISTORY_ID = max([int(r.get('id', 0)) for r in _HISTORY_STORE], default=0) + 1


class RenameHistoryPayload(BaseModel):
    nama: str


app = FastAPI(title='CabaiScan API (24/7)', version='1.0.0')
app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=False,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.get('/')
def root():
    return {
        'service': 'CabaiScan API (24/7)',
        'cnn_active': model is not None,
        'clip_active': clip_model is not None,
        'csv_active': df_keterangan is not None,
    }


@app.get('/api/health')
def api_health():
    cnn_ok = model is not None
    clip_ok = clip_model is not None and clip_processor is not None
    csv_ok = df_keterangan is not None and len(df_keterangan) > 0
    return {
        'status': 'ok' if (cnn_ok and clip_ok and csv_ok) else 'degraded',
        'cnn_active': cnn_ok,
        'cnn_model_name': 'MobileNetV2' if MODE == 'transfer' else 'CNN Ringan',
        'clip_active': clip_ok,
        'clip_model_name': CLIP_MODEL_NAME,
        'clip_device': clip_device,
        'csv_active': csv_ok,
        'csv_labels_count': int(len(df_keterangan)) if csv_ok else 0,
        'csv_filename': os.path.basename(CSV_PATH),
        'classes': list(classes),
        'thresholds': {
            'leaf_score': float(LEAF_SCORE_THRESHOLD),
            'leaf_margin': float(LEAF_MARGIN_THRESHOLD),
            'chili_margin': float(CHILI_MARGIN_THRESHOLD),
            'cnn_confidence': float(CNN_CONFIDENCE_THRESHOLD),
        },
    }


@app.get('/api/dashboard/stats')
def api_dashboard_stats():
    knowledge_list = []
    if df_keterangan is not None:
        for _, row in df_keterangan.iterrows():
            knowledge_list.append(_format_disease_info(row))

    with _HISTORY_LOCK:
        hist_snapshot = list(_HISTORY_STORE)

    accepted_cnt = sum(1 for r in hist_snapshot if r['status'] != 'ditolak')
    rejected_cnt = len(hist_snapshot) - accepted_cnt

    bucket = collections.OrderedDict()
    for r in hist_snapshot:
        key = r['waktu'][:5]
        if key not in bucket:
            bucket[key] = {'label': key, 'total': 0, 'valid': 0, 'rejected': 0}
        bucket[key]['total'] += 1
        if r['status'] == 'ditolak':
            bucket[key]['rejected'] += 1
        else:
            bucket[key]['valid'] += 1

    class_dist = EVAL_STATS.get('class_distribution', []) if EVAL_STATS else []
    model_perf = EVAL_STATS.get('model_performance') if EVAL_STATS else {
        'accuracy': None,
        'loss': None,
        'train_loss': None,
        'val_loss': None,
        'macro_precision': None,
        'macro_recall': None,
        'macro_f1': None,
        'weighted_precision': None,
        'weighted_recall': None,
        'weighted_f1': None,
        'per_class': [],
        'confusion_matrix': None,
        'classes': list(classes),
        'model_info': {
            'architecture': 'MobileNetV2 (alpha=0.35)',
            'mode': MODE,
            'img_size': list(IMG_SIZE),
            'total_train': 0,
            'total_val': 0,
            'total_test': 0,
            'epochs_trained': None,
            'best_val_accuracy': None,
        },
    }

    return {
        'model_accuracy': model_perf.get('accuracy') if model_perf else None,
        'total_dataset': int(EVAL_STATS.get('total_dataset', 0)) if EVAL_STATS else 0,
        'num_classes': int(len(classes)),
        'total_detections': len(hist_snapshot),
        'accepted_detections': accepted_cnt,
        'rejected_detections': rejected_cnt,
        'class_distribution': class_dist,
        'recent_activity': list(reversed(hist_snapshot[-8:])),
        'activity_timeline': list(bucket.values()),
        'knowledge_base': knowledge_list,
        'model_performance': model_perf,
    }


@app.post('/api/predict')
def api_predict(file: UploadFile = File(...)):
    global _NEXT_HISTORY_ID
    if model is None:
        raise HTTPException(
            status_code=503,
            detail='Model CNN belum tersedia di server. Unggah model_cnn_daun_cabai.keras ke Space.',
        )

    raw_bytes = file.file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail='File gambar kosong.')

    try:
        img = Image.open(io.BytesIO(raw_bytes)).convert('RGB')
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f'File bukan gambar yang valid: {exc}')

    with _INFER_LOCK:
        clip_raw = validate_chili_leaf(img)

    clip_payload = {
        'accepted': bool(clip_raw['accepted']),
        'leaf_score': float(clip_raw['leaf_score']),
        'nonleaf_score': float(clip_raw['nonleaf_score']),
        'leaf_margin': float(clip_raw['leaf_margin']),
        'chili_score': float(clip_raw['chili_score']),
        'otherplant_score': float(clip_raw['otherplant_score']),
        'chili_margin': float(clip_raw['chili_margin']),
        'thresholds': {
            'leaf_score': float(LEAF_SCORE_THRESHOLD),
            'leaf_margin': float(LEAF_MARGIN_THRESHOLD),
            'chili_margin': float(CHILI_MARGIN_THRESHOLD),
        },
    }

    now = datetime.now()
    thumb = _thumb_data_uri(img)
    display_filename = (file.filename or '').strip() or f'Gambar_{now.strftime("%H%M%S")}.jpg'

    status = 'ditolak'
    hasil_label = 'Bukan daun cabai'
    kelas = None
    conf = None
    cnn_payload = None
    probs_list = None
    disease_info = None
    message = (
        'Gambar dinilai bukan daun cabai atau tidak memenuhi kriteria validasi CLIP. '
        'Klasifikasi CNN dihentikan.'
    )

    if clip_payload['accepted']:
        resized = img.resize(IMG_SIZE, Image.BILINEAR)
        x = np.asarray(resized, dtype=np.float32)[None, ...]
        with _INFER_LOCK:
            prob = np.asarray(model.predict(x, verbose=0)[0], dtype=np.float32)

        pred_idx = int(np.argmax(prob))
        conf = float(prob[pred_idx] * 100.0)
        kelas = classes[pred_idx]
        hasil_label = _pretty_class(kelas)
        low_conf = conf < float(CNN_CONFIDENCE_THRESHOLD)
        status = 'ragu' if low_conf else 'ok'

        probs_list = [
            {
                'class_name': classes[i],
                'display_name': _pretty_class(classes[i]),
                'probability': float(prob[i] * 100.0),
            }
            for i in range(len(classes))
        ]

        cnn_payload = {
            'predicted_class': kelas,
            'display_name': hasil_label,
            'confidence': conf,
            'confidence_threshold': float(CNN_CONFIDENCE_THRESHOLD),
            'low_confidence': low_conf,
            'probabilities': probs_list,
        }

        if not low_conf:
            row, _ = cari_keterangan(kelas)
            disease_info = _format_disease_info(row)
            message = 'Validasi CLIP dan klasifikasi CNN berhasil.'
        else:
            message = (
                f'Confidence CNN ({conf:.2f}%) di bawah ambang {CNN_CONFIDENCE_THRESHOLD:.0f}%. '
                'Perlu pemeriksaan ulang dengan foto lebih jelas.'
            )

    with _HISTORY_LOCK:
        rid = _NEXT_HISTORY_ID
        _NEXT_HISTORY_ID += 1
        record = {
            'id': rid,
            'nama': display_filename[:120],
            'waktu': now.strftime('%H:%M:%S'),
            'tgl': now.strftime('%d-%m-%Y'),
            'thumb': thumb,
            'status': status,
            'hasil': hasil_label,
            'kelas': kelas,
            'conf': conf,
            'clip_chili_score': clip_payload['chili_score'],
            'clip_data': clip_payload,
            'probabilities': probs_list,
            'disease_info': disease_info,
        }
        _HISTORY_STORE.append(record)
        _save_history(_HISTORY_STORE)

    return {
        'id': rid,
        'filename': record['nama'],
        'waktu': record['waktu'],
        'tgl': record['tgl'],
        'thumb': thumb,
        'status': status,
        'message': message,
        'clip': clip_payload,
        'cnn': cnn_payload,
        'disease_info': disease_info,
    }


@app.get('/api/history')
def api_get_history():
    with _HISTORY_LOCK:
        return list(_HISTORY_STORE)


@app.patch('/api/history/{item_id}')
def api_rename_history(item_id: int, payload: RenameHistoryPayload):
    new_name = (payload.nama or '').strip()
    if not new_name:
        raise HTTPException(status_code=400, detail='Nama gambar tidak boleh kosong.')
    with _HISTORY_LOCK:
        for item in _HISTORY_STORE:
            if item['id'] == item_id:
                item['nama'] = new_name[:120]
                _save_history(_HISTORY_STORE)
                return item
    raise HTTPException(status_code=404, detail='Riwayat tidak ditemukan.')


@app.delete('/api/history/{item_id}')
def api_delete_history(item_id: int):
    global _HISTORY_STORE
    with _HISTORY_LOCK:
        before = len(_HISTORY_STORE)
        _HISTORY_STORE = [item for item in _HISTORY_STORE if item['id'] != item_id]
        if len(_HISTORY_STORE) == before:
            raise HTTPException(status_code=404, detail='Riwayat tidak ditemukan.')
        _save_history(_HISTORY_STORE)
    return {'deleted': True, 'id': item_id}
