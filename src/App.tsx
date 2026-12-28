import { useEffect, useState } from 'react';
import { usePlcStore } from './store/usePlcStore';
import { TopNav } from './components/layout/TopNav';
import { MobileNav } from './components/layout/MobileNav';
import { OnboardingView } from './components/views/OnboardingView';
import { LearnPathView } from './components/views/LearnPathView';
import { LessonSessionView } from './components/views/LessonSessionView';
import { SimulatorView } from './components/views/SimulatorView';
import { PracticeTracksView } from './components/views/PracticeTracksView';
import { InstructionExplorerView } from './components/views/InstructionExplorerView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { SplashScreen } from './components/mascot/SplashScreen';
import { MascotWardrobeModal } from './components/mascot/MascotWardrobeModal';

function shouldShowSplashInitially(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('splash') === '1') return true;
  if (params.get('autostart') === '1') return false;
  return true;
}

export default function App() {
  const hydrated = usePlcStore((s) => s.hydrated);
  const hydrate = usePlcStore((s) => s.hydrate);
  const onboarded = usePlcStore((s) => s.progress.onboarded);
  const activeTab = usePlcStore((s) => s.activeTab);
  const activeLessonId = usePlcStore((s) => s.activeLessonId);
  const reviewModeActive = usePlcStore((s) => s.reviewModeActive);
  const wardrobeOpen = usePlcStore((s) => s.wardrobeOpen);
  const setWardrobeOpen = usePlcStore((s) => s.setWardrobeOpen);
  const toastMessage = usePlcStore((s) => s.toastMessage);
  const clearToast = usePlcStore((s) => s.clearToast);
  const [showSplash, setShowSplash] = useState(shouldShowSplashInitially);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(clearToast, 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage, clearToast]);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-[#4B4B4B] font-extrabold">
        Memuat PLC QUEST...
      </div>
    );
  }

  if (!onboarded) {
    return <OnboardingView />;
  }

  const inSession = Boolean(activeLessonId) || reviewModeActive;

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col pb-16 md:pb-0">
      {!inSession && <TopNav />}

      {toastMessage && (
        <div
          role="status"
          className="fixed top-20 right-4 z-50 px-4 py-2.5 rounded-xl bg-[#100F3E] text-white text-xs font-extrabold shadow-lg border border-white/15 modal-spring-in"
        >
          {toastMessage}
        </div>
      )}

      {inSession ? (
        <LessonSessionView />
      ) : activeTab === 'belajar' ? (
        <LearnPathView />
      ) : activeTab === 'latihan' ? (
        <PracticeTracksView />
      ) : activeTab === 'simulator' ? (
        <SimulatorView />
      ) : activeTab === 'instruksi' ? (
        <InstructionExplorerView />
      ) : (
        <AnalyticsView />
      )}

      {!inSession && <MobileNav />}
      <MascotWardrobeModal open={wardrobeOpen} onClose={() => setWardrobeOpen(false)} />
    </div>
  );
}
