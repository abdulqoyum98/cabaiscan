import React from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Database,
  Layers,
  RefreshCw,
  ScanSearch,
  Target,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { HIDDEN_PAGES, type DashboardStatsResponse, type HealthResponse, type PageKey } from '../types';

interface DashboardPageProps {
  stats: DashboardStatsResponse | null;
  health: HealthResponse | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onNavigate: (page: PageKey) => void;
}

const BAR_COLORS = ['#168A4B', '#19A65A', '#2E7D32', '#0D9488', '#D97706', '#2563EB'];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  stats,
  health,
  loading,
  error,
  onRefresh,
  onNavigate,
}) => {
  return (
    <div className="space-y-6">
      {/* Connection Error Banner */}
      {error && (
        <div className="bg-white border border-[#F8C6C8] rounded-2xl p-4 shadow-card flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#D92F35] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#991B1B]">
                Data Dashboard Belum Tersedia (Backend Terputus)
              </p>
              <p className="text-xs text-[#B91C1C] mt-0.5">{error}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!HIDDEN_PAGES.includes('settings') && (
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="px-3.5 py-2 rounded-xl border border-[#E0E8E2] text-xs font-semibold text-[#17251D] hover:bg-[#F1F5F2]"
              >
                Atur URL API
              </button>
            )}
            <button
              type="button"
              onClick={onRefresh}
              className="px-3.5 py-2 rounded-xl bg-[#168A4B] text-white text-xs font-semibold hover:bg-[#155B38] inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Muat Ulang</span>
            </button>
          </div>
        </div>
      )}

      {/* A. Summary Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Akurasi Model"
          value={
            stats?.model_accuracy !== null && stats?.model_accuracy !== undefined
              ? `${stats.model_accuracy.toFixed(2)}%`
              : '—'
          }
          subtitle={
            stats
              ? `Evaluasi pada ${stats.model_performance.model_info.total_test} data uji`
              : 'Menunggu koneksi API'
          }
          icon={<Target className="w-5 h-5" />}
          iconBg="bg-[#E9F6EE]"
          iconColor="text-[#168A4B]"
        />
        <StatCard
          title="Total Dataset"
          value={stats ? stats.total_dataset.toLocaleString('id-ID') : '—'}
          subtitle={
            stats
              ? `Train ${stats.model_performance.model_info.total_train} · Val ${stats.model_performance.model_info.total_val} · Test ${stats.model_performance.model_info.total_test}`
              : 'Dataset Hugging Face'
          }
          icon={<Database className="w-5 h-5" />}
          iconBg="bg-[#E0ECFD]"
          iconColor="text-[#1D5FD8]"
        />
        <StatCard
          title="Jumlah Kelas"
          value={stats ? String(stats.num_classes) : '—'}
          subtitle="Kategori kondisi daun cabai"
          icon={<Layers className="w-5 h-5" />}
          iconBg="bg-[#EFE6FB]"
          iconColor="text-[#7B3FC4]"
        />
        <StatCard
          title="Total Deteksi"
          value={stats ? String(stats.total_detections) : '—'}
          subtitle={
            stats
              ? `${stats.accepted_detections} lolos CLIP · ${stats.rejected_detections} ditolak`
              : 'Sesi runtime Colab aktif'
          }
          icon={<ScanSearch className="w-5 h-5" />}
          iconBg="bg-[#FDEEDD]"
          iconColor="text-[#8B3A1E]"
        />
      </div>

      {/* B & C. Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Dataset Class Distribution */}
        <div className="lg:col-span-7 bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-[15px] font-bold text-[#17251D]">
                Distribusi Dataset per Kelas
              </h2>
              <p className="text-xs text-[#78847D] mt-0.5">
                Jumlah citra daun cabai per kategori di dataset aktif
              </p>
            </div>
          </div>

          {!stats || stats.class_distribution.length === 0 ? (
            <div className="h-[260px] flex items-center justify-center text-xs text-[#78847D] bg-[#F1F5F2]/60 rounded-xl border border-dashed border-[#E0E8E2]">
              Data distribusi dataset akan tampil setelah terhubung ke API Google Colab.
            </div>
          ) : (
            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.class_distribution}
                  margin={{ top: 10, right: 12, left: 0, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E8E2" vertical={false} />
                  <XAxis
                    dataKey="display_name"
                    tick={{ fontSize: 11, fill: '#78847D' }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={55}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#78847D' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E0E8E2',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                    formatter={(val: number) => [`${val.toLocaleString('id-ID')} gambar`, 'Jumlah']}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={46}>
                    {stats.class_distribution.map((entry, index) => (
                      <Cell
                        key={entry.class_name}
                        fill={BAR_COLORS[index % BAR_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Detection Activity Chart */}
        <div className="lg:col-span-5 bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-[15px] font-bold text-[#17251D]">Aktivitas Deteksi</h2>
              <p className="text-xs text-[#78847D] mt-0.5">
                Rekapitulasi deteksi valid vs ditolak CLIP pada sesi ini
              </p>
            </div>
            <Activity className="w-4 h-4 text-[#168A4B]" />
          </div>

          {!stats || stats.activity_timeline.length === 0 ? (
            <div className="h-[260px] flex flex-col items-center justify-center text-center px-4 text-xs text-[#78847D] bg-[#F1F5F2]/60 rounded-xl border border-dashed border-[#E0E8E2]">
              <p className="font-semibold text-[#17251D]">Belum ada aktivitas deteksi</p>
              <p className="mt-1">
                Lakukan pemindaian pada menu <b>Deteksi Penyakit</b> untuk melihat grafik aktivitas
                secara real-time.
              </p>
            </div>
          ) : (
            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats.activity_timeline}
                  margin={{ top: 10, right: 12, left: -12, bottom: 8 }}
                >
                  <defs>
                    <linearGradient id="validGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#19A65A" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#19A65A" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E8E2" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#78847D' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#78847D' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E0E8E2',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="valid"
                    name="Lolos CLIP"
                    stroke="#168A4B"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#validGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="rejected"
                    name="Ditolak CLIP"
                    stroke="#D92F35"
                    strokeWidth={2}
                    fillOpacity={0.12}
                    fill="#D92F35"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* D & E. Recent Activity + System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Detections */}
        <div className="lg:col-span-7 bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-[15px] font-bold text-[#17251D]">Aktivitas Deteksi Terbaru</h2>
            {!HIDDEN_PAGES.includes('history') && (
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-semibold text-[#168A4B] hover:text-[#155B38]"
              >
                Lihat Semua →
              </button>
            )}
          </div>

          {!stats || stats.recent_activity.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#78847D] bg-[#F1F5F2]/60 rounded-xl border border-dashed border-[#E0E8E2]">
              Belum ada riwayat deteksi pada sesi ini.
            </div>
          ) : (
            <div className="divide-y divide-[#E0E8E2]">
              {stats.recent_activity.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.thumb ? (
                      <img
                        src={item.thumb}
                        alt={item.nama}
                        className="w-10 h-10 rounded-xl object-cover border border-[#E0E8E2] shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-[#E9F6EE] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#17251D] truncate">{item.nama}</p>
                      <p className="text-[11px] text-[#78847D]">
                        {item.tgl} · {item.waktu}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-semibold text-[#17251D] tabular-nums hidden sm:inline">
                      {item.conf !== null ? `${item.conf.toFixed(1)}%` : '—'}
                    </span>
                    <StatusBadge
                      variant={
                        item.status === 'ditolak'
                          ? 'ditolak'
                          : item.status === 'ragu'
                            ? 'ragu'
                            : item.hasil.toLowerCase().includes('sehat')
                              ? 'healthy'
                              : 'ok'
                      }
                      label={item.hasil}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* System Status */}
        <div className="lg:col-span-5 bg-white border border-[#E0E8E2] rounded-2xl p-5 shadow-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-[15px] font-bold text-[#17251D]">Status Sistem</h2>
            <StatusBadge
              variant={health ? 'connected' : 'disconnected'}
              label={health ? 'API Terhubung' : 'API Terputus'}
            />
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-[#E0E8E2] bg-[#F1F5F2]/60 p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#17251D]">CNN MobileNetV2</p>
                <p className="text-[11px] text-[#78847D] mt-0.5">
                  {health?.cnn_model_name || 'Transfer learning klasifikasi 6 kelas'}
                </p>
              </div>
              <StatusBadge variant={health?.cnn_active ? 'connected' : 'disconnected'} />
            </div>

            <div className="rounded-xl border border-[#E0E8E2] bg-[#F1F5F2]/60 p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#17251D]">CLIP Zero-Shot</p>
                <p className="text-[11px] text-[#78847D] mt-0.5">
                  {health?.clip_model_name || 'openai/clip-vit-base-patch32'}
                  {health?.clip_device ? ` (${health.clip_device.toUpperCase()})` : ''}
                </p>
              </div>
              <StatusBadge variant={health?.clip_active ? 'connected' : 'disconnected'} />
            </div>

            <div className="rounded-xl border border-[#E0E8E2] bg-[#F1F5F2]/60 p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#17251D]">Basis Pengetahuan</p>
                <p className="text-[11px] text-[#78847D] mt-0.5">
                  {health?.csv_active
                    ? `${health.csv_filename} (${health.csv_labels_count} label tersedia)`
                    : 'Dataset.csv belum dimuat'}
                </p>
              </div>
              <StatusBadge
                variant={health?.csv_active ? 'connected' : 'disconnected'}
                label={health?.csv_active ? `${health.csv_labels_count} Label` : 'Tidak Aktif'}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('detection')}
            className="mt-4 w-full h-10 rounded-xl bg-[#168A4B] hover:bg-[#155B38] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mulai Deteksi Daun Cabai</span>
          </button>
        </div>
      </div>
    </div>
  );
};
