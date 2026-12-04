# Jalankan sel ini SEKALI di Google Colab (setelah sel 1-6 selesai)
# untuk mengunduh bundel file model + evaluasi untuk di-upload ke Hugging Face Spaces (24/7).

import json
import os
import shutil
import zipfile
import numpy as np
from sklearn.metrics import classification_report, confusion_matrix
from google.colab import files

_WAJIB = ['MODEL_PATH', 'CLASSES_PATH', 'CSV_PATH', 'model', 'classes', 'X_all', 'y_all', 'X_train', 'y_train', 'X_val', 'y_val', 'X_test', 'y_test']
_hilang = [v for v in _WAJIB if v not in globals()]
if _hilang:
    raise RuntimeError(
        'Sel Machine Learning (1-6) belum dijalankan di sesi Colab ini. '
        f'Variabel belum ada: {_hilang}. Jalankan sel 1-6 terlebih dahulu.'
    )

BUNDLE_DIR = '/content/hf_bundle'
os.makedirs(BUNDLE_DIR, exist_ok=True)

# 1. Salin model, classes JSON, dan Dataset.csv
shutil.copy2(MODEL_PATH, os.path.join(BUNDLE_DIR, 'model_cnn_daun_cabai.keras'))
shutil.copy2(CLASSES_PATH, os.path.join(BUNDLE_DIR, 'model_cnn_daun_cabai_classes.json'))
shutil.copy2(CSV_PATH, os.path.join(BUNDLE_DIR, 'Dataset.csv'))

# 2. Ekspor statistik evaluasi nyata ke eval_stats.json
probs = model.predict(X_test, batch_size=128, verbose=0)
y_pred = np.argmax(probs, axis=1)
acc = float(np.mean(y_pred == y_test)) * 100.0

test_loss = None
try:
    ev = model.evaluate(X_test, y_test, batch_size=128, verbose=0)
    test_loss = float(ev[0]) if isinstance(ev, (list, tuple)) else float(ev)
except Exception:
    pass

report = classification_report(
    y_test, y_pred, labels=np.arange(len(classes)), target_names=classes, output_dict=True, zero_division=0
)
matrix = confusion_matrix(y_test, y_pred, labels=np.arange(len(classes))).tolist()

def _pretty(c):
    return ' '.join(w.capitalize() for w in str(c).split())

per_class = []
for c in classes:
    r = report.get(c, {})
    per_class.append({
        'class_name': c,
        'display_name': _pretty(c),
        'precision': float(r.get('precision', 0.0)) * 100.0,
        'recall': float(r.get('recall', 0.0)) * 100.0,
        'f1_score': float(r.get('f1-score', 0.0)) * 100.0,
        'support': int(r.get('support', 0)),
    })

hist_obj = globals().get('history')
train_loss, val_loss, epochs_trained, best_val_acc = None, None, None, None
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

eval_stats = {
    'total_dataset': int(len(X_all)),
    'class_distribution': [
        {
            'class_name': c,
            'display_name': _pretty(c),
            'count': int(np.sum(y_all == i)),
            'train': int(np.sum(y_train == i)),
            'val': int(np.sum(y_val == i)),
            'test': int(np.sum(y_test == i)),
        }
        for i, c in enumerate(classes)
    ],
    'model_performance': {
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
    },
}

with open(os.path.join(BUNDLE_DIR, 'eval_stats.json'), 'w', encoding='utf-8') as f:
    json.dump(eval_stats, f, ensure_ascii=False, indent=2)

zip_out = '/content/cabaiscan_hf_bundle.zip'
with zipfile.ZipFile(zip_out, 'w', zipfile.ZIP_DEFLATED) as zf:
    for fname in os.listdir(BUNDLE_DIR):
        zf.write(os.path.join(BUNDLE_DIR, fname), arcname=fname)

print('Bundel siap diunduh:', zip_out)
files.download(zip_out)
