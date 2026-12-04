# ====================== 7. BACKEND FASTAPI CABAISCAN (GOOGLE COLAB) ======================
# Sel ini menggunakan model CNN MobileNetV2, validator CLIP Zero-Shot,
# basis pengetahuan Dataset.csv, dan split dataset yang sudah dimuat pada sel sebelumnya.
# Tidak melakukan training ulang atau mengubah pipeline Machine Learning.

import asyncio
import base64
import collections
import importlib.util
import io
import os
import re
import socket
import subprocess
import sys
import threading
import time
import traceback
import urllib.request
from datetime import datetime
from typing import Optional

import numpy as np
from PIL import Image, ImageOps
from sklearn.metrics import classification_report, confusion_matrix

# 0. Pastikan sel ML (1-6) sudah dijalankan terlebih dahulu
_WAJIB = [
    'model', 'classes', 'IMG_SIZE', 'MODE', 'validate_chili_leaf',
    'cari_keterangan', 'df_keterangan', 'CSV_PATH',
    'X_all', 'y_all', 'X_train', 'y_train', 'X_val', 'y_val', 'X_test', 'y_test',
    'LEAF_SCORE_THRESHOLD', 'LEAF_MARGIN_THRESHOLD', 'CHILI_MARGIN_THRESHOLD',
    'CNN_CONFIDENCE_THRESHOLD',
]
_hilang = [v for v in _WAJIB if v not in globals()]
if _hilang:
    raise RuntimeError(
        'Sel Machine Learning belum dijalankan atau runtime Colab ter-reset. '
        f'Variabel belum tersedia: {_hilang}. '
        'Jalankan sel 1 sampai 6 terlebih dahulu (Runtime -> Run all).'
    )

# 1. Instalasi dependensi FastAPI jika belum tersedia di runtime Colab
_NEED_PIP = []
for pkg, mod in [('fastapi', 'fastapi'), ('uvicorn', 'uvicorn'), ('python-multipart', 'multipart')]:
    if importlib.util.find_spec(mod) is None:
        _NEED_PIP.append(pkg)
if _NEED_PIP:
    print('Menginstal dependensi API:', ', '.join(_NEED_PIP))
    subprocess.check_call([sys.executable, '-m', 'pip', '-q', 'install', *_NEED_PIP])

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

# Hentikan server / tunnel lama jika sel ini dijalankan ulang
if '_CABAI_SERVER' in globals() and _CABAI_SERVER is not None:
    try:
        _CABAI_SERVER.should_exit = True
        time.sleep(0.8)
    except Exception:
        pass

if '_CABAI_CF_PROC' in globals() and _CABAI_CF_PROC is not None:
    try:
        _CABAI_CF_PROC.terminate()
        _CABAI_CF_PROC.wait(timeout=3)
    except Exception:
        pass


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


def _compute_eval_cache():
    """Hitung metrik evaluasi nyata pada X_test dan y_test dari model yang sudah dimuat."""
    if model is None:
        return None
    probs = model.predict(X_test, batch_size=128, verbose=0)
    y_pred = np.argmax(probs, axis=1)
    acc = float(np.mean(y_pred == y_test)) * 100.0

    test_loss = None
    try:
        eval_res = model.evaluate(X_test, y_test, batch_size=128, verbose=0)
        if isinstance(eval_res, (list, tuple)) and len(eval_res) > 0:
            test_loss = float(eval_res[0])
        elif eval_res is not None:
            test_loss = float(eval_res)
    except Exception:
        test_loss = None

    report = classification_report(
        y_test,
        y_pred,
        labels=np.arange(len(classes)),
        target_names=classes,
        output_dict=True,
        zero_division=0,
    )
    matrix = confusion_matrix(y_test, y_pred, labels=np.arange(len(classes))).tolist()

    per_class = []
    for c in classes:
        r = report.get(c, {})
        per_class.append({
            'class_name': c,
            'display_name': _pretty_class(c),
            'precision': float(r.get('precision', 0.0)) * 100.0,
            'recall': float(r.get('recall', 0.0)) * 100.0,
            'f1_score': float(r.get('f1-score', 0.0)) * 100.0,
            'support': int(r.get('support', 0)),
        })

    hist_obj = globals().get('history')
    train_loss = None
    val_loss = None
    epochs_trained = None
    best_val_acc = None
    if hist_obj is not None and hasattr(hist_obj, 'history'):
        h = hist_obj.history
        if h.get('loss'):
            train_loss = float(h['loss'][-1])
            epochs_trained = len(h['loss'])
        if h.get('val_loss'):
            val_loss = float(min(h['val_loss']))
        if h.get('val_accuracy'):
            best_val_acc = float(max(h['val_accuracy'])) * 100.0

    macro = report.get('macro avg', {})
    weighted = report.get('weighted avg', {})

    return {
        'accuracy': acc,
        'loss': test_loss,
        'train_loss': train_loss,
        'val_loss': val_loss,
        'macro_precision': float(macro.get('precision', 0.0)) * 100.0,
        'macro_recall': float(macro.get('recall', 0.0)) * 100.0,
        'macro_f1': float(macro.get('f1-score', 0.0)) * 100.0,
        'weighted_precision': float(weighted.get('precision', 0.0)) * 100.0,
        'weighted_recall': float(weighted.get('recall', 0.0)) * 100.0,
        'weighted_f1': float(weighted.get('f1-score', 0.0)) * 100.0,
        'per_class': per_class,
        'confusion_matrix': matrix,
        'classes': list(classes),
        'model_info': {
            'architecture': 'MobileNetV2 (alpha=0.35)' if MODE == 'transfer' else 'Custom Lightweight CNN',
            'mode': str(MODE),
            'img_size': list(IMG_SIZE),
            'total_train': int(len(X_train)),
            'total_val': int(len(X_val)),
            'total_test': int(len(X_test)),
            'epochs_trained': epochs_trained,
            'best_val_accuracy': best_val_acc,
        },
    }


print('Menyiapkan cache evaluasi model...')
EVAL_CACHE = _compute_eval_cache()
_HISTORY_LOCK = threading.Lock()
_INFER_LOCK = threading.Lock()
if '_HISTORY_STORE' not in globals():
    _HISTORY_STORE = []
if '_NEXT_HISTORY_ID' not in globals():
    _NEXT_HISTORY_ID = 1


class RenameHistoryPayload(BaseModel):
    nama: str


app = FastAPI(title='CabaiScan API', version='1.0.0')
app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=False,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.get('/api/health')
def api_health():
    cnn_ok = 'model' in globals() and model is not None
    clip_ok = 'clip_model' in globals() and clip_model is not None and 'clip_processor' in globals()
    csv_ok = 'df_keterangan' in globals() and df_keterangan is not None and len(df_keterangan) > 0
    return {
        'status': 'ok' if (cnn_ok and clip_ok and csv_ok) else 'degraded',
        'cnn_active': cnn_ok,
        'cnn_model_name': 'MobileNetV2' if globals().get('MODE', 'transfer') == 'transfer' else 'CNN Ringan',
        'clip_active': clip_ok,
        'clip_model_name': str(globals().get('CLIP_MODEL_NAME', 'openai/clip-vit-base-patch32')),
        'clip_device': str(globals().get('clip_device', 'cpu')),
        'csv_active': csv_ok,
        'csv_labels_count': int(len(df_keterangan)) if csv_ok else 0,
        'csv_filename': os.path.basename(CSV_PATH) if 'CSV_PATH' in globals() else 'Dataset.csv',
        'classes': list(classes) if 'classes' in globals() else [],
        'thresholds': {
            'leaf_score': float(LEAF_SCORE_THRESHOLD),
            'leaf_margin': float(LEAF_MARGIN_THRESHOLD),
            'chili_margin': float(CHILI_MARGIN_THRESHOLD),
            'cnn_confidence': float(CNN_CONFIDENCE_THRESHOLD),
        },
    }


@app.get('/api/dashboard/stats')
def api_dashboard_stats():
    class_dist = []
    for i, c in enumerate(classes):
        class_dist.append({
            'class_name': c,
            'display_name': _pretty_class(c),
            'count': int(np.sum(y_all == i)),
            'train': int(np.sum(y_train == i)),
            'val': int(np.sum(y_val == i)),
            'test': int(np.sum(y_test == i)),
        })

    knowledge_list = []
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

    return {
        'model_accuracy': EVAL_CACHE['accuracy'] if EVAL_CACHE else None,
        'total_dataset': int(len(X_all)),
        'num_classes': int(len(classes)),
        'total_detections': len(hist_snapshot),
        'accepted_detections': accepted_cnt,
        'rejected_detections': rejected_cnt,
        'class_distribution': class_dist,
        'recent_activity': list(reversed(hist_snapshot[-8:])),
        'activity_timeline': list(bucket.values()),
        'knowledge_base': knowledge_list,
        'model_performance': EVAL_CACHE,
    }


@app.post('/api/predict')
def api_predict(file: UploadFile = File(...)):
    global _NEXT_HISTORY_ID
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
        # Preprocessing identik dengan notebook (IMG_SIZE = (96, 96), Image.BILINEAR, piksel 0-255)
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
    return {'deleted': True, 'id': item_id}


def _find_free_port(preferred=8000):
    for port in [preferred, 8001, 8002, 8003, 0]:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(('127.0.0.1', port))
                return s.getsockname()[1]
            except OSError:
                continue
    return 8000


API_PORT = _find_free_port(8000)
_server_err = None
_config = uvicorn.Config(app, host='0.0.0.0', port=API_PORT, log_level='warning', loop='asyncio')
_CABAI_SERVER = uvicorn.Server(_config)


def _run_uvicorn_loop():
    global _server_err
    try:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        loop.run_until_complete(_CABAI_SERVER.serve())
    except Exception:
        _server_err = traceback.format_exc()


_server_thread = threading.Thread(target=_run_uvicorn_loop, daemon=True)
_server_thread.start()

# Verifikasi FastAPI benar-benar aktif dan merespons /api/health
_api_ready = False
for _ in range(30):
    if _server_err:
        raise RuntimeError(f'FastAPI gagal dijalankan:\n{_server_err}')
    try:
        with urllib.request.urlopen(f'http://127.0.0.1:{API_PORT}/api/health', timeout=2) as resp:
            if resp.status == 200:
                _api_ready = True
                break
    except Exception:
        time.sleep(0.5)

if not _api_ready:
    raise RuntimeError(
        f'FastAPI tidak merespons di port {API_PORT} setelah 15 detik. '
        f'Detail error: {_server_err or "tidak ada detail"}'
    )

print(f'FastAPI aktif dan terverifikasi di http://127.0.0.1:{API_PORT}/api/health')

# ====================== TUNNEL PUBLIK (NGROK STATIS / CLOUDFLARED) ======================
# Disarankan memakai ngrok (gratis, domain permanen tidak berubah saat Colab restart).
# Cara isi aman: gunakan Colab Secrets (ikon kunci di kiri Colab) dengan nama:
#   NGROK_AUTHTOKEN  -> token dari dashboard ngrok
#   NGROK_DOMAIN     -> static domain gratis dari dashboard ngrok (misal: nama-anda.ngrok-free.app)
# Atau isi sementara langsung di dua variabel di bawah jika tidak memakai Colab Secrets:
NGROK_AUTHTOKEN = ''
NGROK_DOMAIN = ''

def _get_secret_or_var(key, fallback=''):
    val = (fallback or '').strip()
    if val:
        return val
    env_val = os.environ.get(key, '').strip()
    if env_val:
        return env_val
    try:
        from google.colab import userdata
        return (userdata.get(key) or '').strip()
    except Exception:
        return ''

_ngrok_token = _get_secret_or_var('NGROK_AUTHTOKEN', NGROK_AUTHTOKEN)
_ngrok_domain = _get_secret_or_var('NGROK_DOMAIN', NGROK_DOMAIN)
_ngrok_domain = re.sub(r'^https?://', '', _ngrok_domain).strip('/')

public_url = None

if _ngrok_token:
    if importlib.util.find_spec('pyngrok') is None:
        print('Menginstal pyngrok...')
        subprocess.check_call([sys.executable, '-m', 'pip', '-q', 'install', 'pyngrok'])
    from pyngrok import ngrok, conf

    # Tutup tunnel ngrok sebelumnya di sesi ini agar tidak bentrok
    try:
        for t in ngrok.get_tunnels():
            ngrok.disconnect(t.public_url)
    except Exception:
        pass

    conf.get_default().auth_token = _ngrok_token
    if _ngrok_domain:
        _tunnel = None
        _last_err = None
        for _kw in (
            {'url': f'https://{_ngrok_domain}'},
            {'domain': _ngrok_domain},
            {'hostname': _ngrok_domain},
        ):
            try:
                _tunnel = ngrok.connect(addr=API_PORT, proto='http', **_kw)
                break
            except Exception as _exc:
                _last_err = _exc
        if _tunnel is None:
            raise RuntimeError(f'Gagal membuka static domain ngrok ({_ngrok_domain}): {_last_err}')
    else:
        _tunnel = ngrok.connect(addr=API_PORT, proto='http')
    public_url = _tunnel.public_url
    if public_url.startswith('http://'):
        public_url = 'https://' + public_url[len('http://'):]

    print('\n==========================================================')
    print('BACKEND CABAISCAN (NGROK) SIAP!')
    print('Salin URL berikut ke VITE_API_BASE_URL di Vercel / Pengaturan:')
    print(f'VITE_API_BASE_URL={public_url}')
    print('==========================================================\n')
else:
    print('NGROK_AUTHTOKEN belum diisi -> memakai Cloudflare Quick Tunnel (URL sementara)...')
    _cf_bin = '/content/cloudflared'
    if not os.path.isfile(_cf_bin):
        print('Mengunduh cloudflared...')
        subprocess.check_call([
            'wget', '-q',
            'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64',
            '-O', _cf_bin,
        ])
        os.chmod(_cf_bin, 0o755)

    _cf_log_path = '/content/cloudflared.log'
    _cf_log_file = open(_cf_log_path, 'w', encoding='utf-8')
    _CABAI_CF_PROC = subprocess.Popen(
        [_cf_bin, 'tunnel', '--no-autoupdate', '--url', f'http://127.0.0.1:{API_PORT}'],
        stdout=_cf_log_file,
        stderr=subprocess.STDOUT,
    )

    deadline = time.time() + 45
    while time.time() < deadline:
        if _CABAI_CF_PROC.poll() is not None:
            break
        try:
            with open(_cf_log_path, 'r', encoding='utf-8', errors='ignore') as f:
                txt = f.read()
            m = re.search(r'https://[a-zA-Z0-9-]+\.trycloudflare\.com', txt)
            if m:
                public_url = m.group(0)
                break
        except Exception:
            pass
        time.sleep(0.7)

    if public_url:
        print('\n==========================================================')
        print('BACKEND CABAISCAN SIAP!')
        print('Salin URL berikut ke menu Pengaturan CabaiScan atau .env:')
        print(f'VITE_API_BASE_URL={public_url}')
        print('==========================================================\n')
    else:
        print('\nPERINGATAN: Cloudflare Tunnel belum mengembalikan URL publik.')
        try:
            with open(_cf_log_path, 'r', encoding='utf-8', errors='ignore') as f:
                print('--- Log cloudflared ---\n' + f.read()[-1500:])
        except Exception:
            pass
        print('Tips: gunakan NGROK_AUTHTOKEN agar tunnel stabil dan URL permanen.')
        print('FastAPI lokal tetap aktif di port', API_PORT)
