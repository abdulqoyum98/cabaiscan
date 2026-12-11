import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { DetectionPage } from './pages/Detection';
import { DashboardPage } from './pages/Dashboard';
import { HistoryPage } from './pages/History';
import { KnowledgeBasePage } from './pages/KnowledgeBase';
import { AboutPage } from './pages/About';
import { SettingsPage } from './pages/Settings';
import {
  deleteHistoryItem,
  extractApiError,
  fetchDashboardStats,
  fetchHealth,
  fetchHistory,
  predictLeafImage,
  renameHistoryItem,
} from './services/api';
import type {
  DashboardStatsResponse,
  DetectionStepsState,
  DisplaySettings,
  HealthResponse,
  HistoryItem,
  PageKey,
  PredictResponse,
} from './types';

const INITIAL_STEPS: DetectionStepsState = {
  upload: 'waiting',
  clip: 'waiting',
  cnn: 'waiting',
  info: 'waiting',
};

export const App: React.FC = () => {
  const [activePage, setActivePage] = useState<PageKey>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');

  // Backend status & data states
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [healthError, setHealthError] = useState<string | null>(null);

  const [stats, setStats] = useState<DashboardStatsResponse | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);

  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [selectedHistoryId, setSelectedHistoryId] = useState<number | null>(null);

  // Detection states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [steps, setSteps] = useState<DetectionStepsState>(INITIAL_STEPS);
  const [predictResult, setPredictResult] = useState<PredictResponse | null>(null);
  const [predictError, setPredictError] = useState<string | null>(null);

  // Display preferences
  const [displaySettings, setDisplaySettings] = useState<DisplaySettings>({
    compactTable: false,
    showClipDetails: true,
    autoRefreshHealth: true,
  });

  const handleNavigate = useCallback((page: PageKey) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loadHealth = useCallback(async () => {
    setHealthLoading(true);
    try {
      const data = await fetchHealth();
      setHealth(data);
      setHealthError(null);
      return true;
    } catch (err) {
      setHealth(null);
      setHealthError(extractApiError(err));
      return false;
    } finally {
      setHealthLoading(false);
    }
  }, []);

  const loadStatsAndHistory = useCallback(async () => {
    setStatsLoading(true);
    setHistoryLoading(true);
    try {
      const [statsRes, histRes] = await Promise.all([
        fetchDashboardStats(),
        fetchHistory(),
      ]);
      setStats(statsRes);
      setStatsError(null);
      setHistoryItems(histRes);
      setHistoryError(null);
    } catch (err) {
      const msg = extractApiError(err);
      setStatsError(msg);
      setHistoryError(msg);
    } finally {
      setStatsLoading(false);
      setHistoryLoading(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    const ok = await loadHealth();
    if (ok) {
      await loadStatsAndHistory();
    } else {
      setStatsError(
        'Backend Google Colab belum terhubung. Pastikan server FastAPI di Google Colab aktif.',
      );
      setHistoryError(
        'Backend Google Colab belum terhubung. Riwayat tidak dapat dimuat.',
      );
    }
  }, [loadHealth, loadStatsAndHistory]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    if (!displaySettings.autoRefreshHealth) return;
    const timer = window.setInterval(() => {
      loadHealth();
    }, 30000);
    return () => window.clearInterval(timer);
  }, [displaySettings.autoRefreshHealth, loadHealth]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const handleFileSelected = (file: File) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    previewUrlRef.current = nextUrl;

    setSelectedFile(file);
    setPreviewUrl(nextUrl);
    setPredictResult(null);
    setPredictError(null);
    setSteps({
      upload: 'done',
      clip: 'waiting',
      cnn: 'waiting',
      info: 'waiting',
    });
  };

  const handleAnalyze = async () => {
    if (!selectedFile || isAnalyzing) return;

    setIsAnalyzing(true);
    setPredictError(null);
    setPredictResult(null);
    setSteps({
      upload: 'processing',
      clip: 'waiting',
      cnn: 'waiting',
      info: 'waiting',
    });

    try {
      const response = await predictLeafImage(selectedFile, (pct) => {
        if (pct >= 100) {
          setSteps({
            upload: 'done',
            clip: 'processing',
            cnn: 'processing',
            info: 'waiting',
          });
        }
      });

      setPredictResult(response);

      if (!response.clip.accepted || response.status === 'ditolak') {
        setSteps({
          upload: 'done',
          clip: 'failed',
          cnn: 'waiting',
          info: 'waiting',
        });
      } else if (response.status === 'ragu') {
        setSteps({
          upload: 'done',
          clip: 'done',
          cnn: 'done',
          info: 'failed',
        });
      } else {
        setSteps({
          upload: 'done',
          clip: 'done',
          cnn: 'done',
          info: response.disease_info ? 'done' : 'failed',
        });
      }

      loadStatsAndHistory();
    } catch (err) {
      setPredictError(extractApiError(err));
      setSteps({
        upload: 'done',
        clip: 'failed',
        cnn: 'failed',
        info: 'failed',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRenameHistory = async (id: number, newName: string) => {
    const updated = await renameHistoryItem(id, newName);
    setHistoryItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
    loadStatsAndHistory();
  };

  const handleDeleteHistory = async (id: number) => {
    await deleteHistoryItem(id);
    setHistoryItems((prev) => prev.filter((item) => item.id !== id));
    if (selectedHistoryId === id) {
      setSelectedHistoryId(null);
    }
    loadStatsAndHistory();
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#12231A] overflow-x-hidden">
      <Header
        activePage={activePage}
        onNavigate={handleNavigate}
        searchQuery={globalSearch}
        onSearchChange={setGlobalSearch}
        historyItems={historyItems}
        knowledgeBase={stats?.knowledge_base ?? []}
        health={health}
        healthLoading={healthLoading}
        onSelectHistoryItem={(item) => setSelectedHistoryId(item.id)}
      />

      <main key={activePage} className="flex-1 animate-page-enter">
        {activePage === 'dashboard' && (
          <DashboardPage
            stats={stats}
            health={health}
            loading={statsLoading}
            error={statsError}
            onRefresh={refreshAll}
            onNavigate={handleNavigate}
          />
        )}

        {activePage !== 'dashboard' && (
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {activePage === 'detection' && (
              <DetectionPage
                selectedFile={selectedFile}
                previewUrl={previewUrl}
                isAnalyzing={isAnalyzing}
                steps={steps}
                result={predictResult}
                error={predictError}
                health={health}
                displaySettings={displaySettings}
                onFileSelected={handleFileSelected}
                onAnalyze={handleAnalyze}
              />
            )}

            {activePage === 'history' && (
              <HistoryPage
                items={historyItems}
                classes={health?.classes ?? []}
                loading={historyLoading}
                error={historyError}
                globalSearch={globalSearch}
                selectedId={selectedHistoryId}
                displaySettings={displaySettings}
                onSelect={setSelectedHistoryId}
                onRename={handleRenameHistory}
                onDelete={handleDeleteHistory}
              />
            )}

            {activePage === 'knowledge' && (
              <KnowledgeBasePage
                items={stats?.knowledge_base ?? []}
                loading={statsLoading}
                error={statsError}
                globalSearch={globalSearch}
              />
            )}

            {activePage === 'about' && <AboutPage />}

            {activePage === 'settings' && (
              <SettingsPage
                health={health}
                healthLoading={healthLoading}
                healthError={healthError}
                displaySettings={displaySettings}
                onUpdateDisplaySettings={setDisplaySettings}
                onRefreshConnection={refreshAll}
              />
            )}
          </div>
        )}
      </main>

      <Footer onNavigate={handleNavigate} health={health} />
    </div>
  );
};

export default App;
