import React from 'react';
import {
  Activity,
  AlertCircle,
  Bug,
  Pill,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import type { DiseaseInfo, PredictResponse } from '../types';

interface DiseaseInfoCardsProps {
  diseaseInfo: DiseaseInfo | null;
  diseaseTitle?: string | null;
  resultStatus?: PredictResponse['status'] | null;
  confidence?: number | null;
  confidenceThreshold?: number;
}

const CARD_CONFIG: {
  key: keyof Pick<
    DiseaseInfo,
    'penyebab' | 'gejala' | 'solusi_pengobatan' | 'rekomendasi_obat' | 'pencegahan'
  >;
  title: string;
  icon: React.ReactNode;
  pastelBg: string;
  iconColor: string;
  accentColor: string;
}[] = [
  {
    key: 'penyebab',
    title: 'Penyebab',
    icon: <Bug className="w-4 h-4" />,
    pastelBg: 'bg-[#FDEEDD]',
    iconColor: 'text-[#8B3A1E]',
    accentColor: '#8B3A1E',
  },
  {
    key: 'gejala',
    title: 'Gejala',
    icon: <Activity className="w-4 h-4" />,
    pastelBg: 'bg-[#FDE4E6]',
    iconColor: 'text-[#D92F35]',
    accentColor: '#D92F35',
  },
  {
    key: 'solusi_pengobatan',
    title: 'Solusi Pengobatan',
    icon: <Stethoscope className="w-4 h-4" />,
    pastelBg: 'bg-[#E0ECFD]',
    iconColor: 'text-[#1D5FD8]',
    accentColor: '#1D5FD8',
  },
  {
    key: 'rekomendasi_obat',
    title: 'Rekomendasi Obat',
    icon: <Pill className="w-4 h-4" />,
    pastelBg: 'bg-[#EFE6FB]',
    iconColor: 'text-[#7B3FC4]',
    accentColor: '#7B3FC4',
  },
  {
    key: 'pencegahan',
    title: 'Pencegahan',
    icon: <ShieldCheck className="w-4 h-4" />,
    pastelBg: 'bg-[#E9F6EE]',
    iconColor: 'text-[#168A4B]',
    accentColor: '#168A4B',
  },
];

export const DiseaseInfoCards: React.FC<DiseaseInfoCardsProps> = ({
  diseaseInfo,
  diseaseTitle,
  resultStatus,
  confidence,
  confidenceThreshold = 60,
}) => {
  const headingTitle = diseaseInfo?.label || diseaseTitle || 'Menunggu Hasil Deteksi';

  return (
    <section className="rounded-[32px] bg-[#EBF6EF] border border-[#D7ECDF] p-5 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[17px] sm:text-[19px] font-extrabold text-[#12231A]">
          Analisis Penyakit — {headingTitle}
        </h2>
        <span className="text-xs font-semibold text-[#155B38] bg-white border border-[#C6E6D2] px-3.5 py-1 rounded-full">
          Sumber: Basis Pengetahuan Dataset.csv
        </span>
      </div>

      {!resultStatus ? (
        <div className="bg-white border border-[#E0E8E2] rounded-[14px] p-6 shadow-card text-center">
          <p className="text-sm font-semibold text-[#17251D]">
            Informasi penanganan penyakit akan muncul di sini
          </p>
          <p className="text-xs text-[#78847D] mt-1 max-w-xl mx-auto leading-relaxed">
            Setelah gambar daun cabai lolos validasi CLIP dan diklasifikasikan oleh CNN
            MobileNetV2, sistem mengambil penyebab, gejala, solusi pengobatan, rekomendasi obat,
            dan pencegahan langsung dari <code>Dataset.csv</code>.
          </p>
        </div>
      ) : resultStatus === 'ditolak' ? (
        <div className="bg-white border border-[#F8C6C8] rounded-[14px] p-5 shadow-card flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#D92F35] shrink-0 mt-0.5" />
          <div className="text-xs text-[#78847D] leading-relaxed">
            <span className="font-semibold text-[#17251D] block mb-0.5">
              Rekomendasi penyakit tidak ditampilkan
            </span>
            Gambar ditolak oleh validasi CLIP karena bukan daun cabai, sehingga klasifikasi CNN dan
            pencarian basis pengetahuan CSV tidak dijalankan.
          </div>
        </div>
      ) : resultStatus === 'ragu' ? (
        <div className="bg-white border border-[#FDE2A7] rounded-[14px] p-5 shadow-card flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
          <div className="text-xs text-[#78847D] leading-relaxed">
            <span className="font-semibold text-[#17251D] block mb-0.5">
              Status: Perlu Pemeriksaan (Confidence{' '}
              {confidence !== null && confidence !== undefined ? `${confidence.toFixed(2)}%` : '—'}{' '}
              &lt; {confidenceThreshold.toFixed(0)}%)
            </span>
            Tingkat keyakinan CNN berada di bawah ambang batas diagnosis. Unggah foto daun yang lebih
            dekat, fokus, dan cukup cahaya untuk mendapatkan rekomendasi penanganan.
          </div>
        </div>
      ) : !diseaseInfo ? (
        <div className="bg-white border border-[#FDE2A7] rounded-[14px] p-5 shadow-card text-xs text-[#92400E]">
          Data keterangan untuk kelas ini belum ditemukan pada <code>Dataset.csv</code>.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {CARD_CONFIG.map((cfg) => (
            <article
              key={cfg.key}
              className="bg-white border border-[#E0E8E2] rounded-[14px] p-4 sm:p-5 shadow-card flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft hover:border-[#C6E6D2]"
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 ${cfg.pastelBg} ${cfg.iconColor}`}
              >
                {cfg.icon}
              </div>
              <h3 className="text-[14px] font-bold text-[#17251D]">{cfg.title}</h3>
              <div
                className="w-7 h-[3px] rounded-full mt-1.5 mb-3"
                style={{ backgroundColor: cfg.accentColor }}
              />
              <p className="text-[12.5px] text-[#4A5A50] leading-[1.65] whitespace-pre-line">
                {diseaseInfo[cfg.key] || 'Data tidak tersedia.'}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
