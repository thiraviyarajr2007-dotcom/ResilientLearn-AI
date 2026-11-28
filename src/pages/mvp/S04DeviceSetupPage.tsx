import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  HardDrive,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAppState } from '../../context/AppStateContext';
import { getFirebaseConfigStatus } from '../../services/firebaseClient';

export function S04DeviceSetupPage() {
  const navigate = useNavigate();
  const { setExecutionMode, pushToast, sources } = useAppState();
  const [probing, setProbing] = useState(true);
  const [offlineAiReady, setOfflineAiReady] = useState(false);
  const [offlineStorageReady, setOfflineStorageReady] = useState(false);
  const [onlineAiReady, setOnlineAiReady] = useState(false);
  const probeTimerRef = useRef<number | null>(null);

  const runProbe = async () => {
    if (probeTimerRef.current !== null) {
      window.clearTimeout(probeTimerRef.current);
      probeTimerRef.current = null;
    }
    setProbing(true);
    try {
      const hasPromptApi =
        typeof window !== 'undefined' &&
        'ai' in window &&
        typeof (window as unknown as { ai?: { languageModel?: unknown } }).ai?.languageModel !==
          'undefined';
      const hasStorage = typeof indexedDB !== 'undefined';
      const fb = getFirebaseConfigStatus();

      setOfflineAiReady(hasPromptApi);
      setOfflineStorageReady(hasStorage);
      setOnlineAiReady(fb.configured);
    } finally {
      probeTimerRef.current = window.setTimeout(() => {
        probeTimerRef.current = null;
        setProbing(false);
      }, 250);
    }
  };

  useEffect(() => {
    void runProbe();
    return () => {
      if (probeTimerRef.current !== null) {
        window.clearTimeout(probeTimerRef.current);
        probeTimerRef.current = null;
      }
    };
  }, []);

  const primaryStatus = probing
    ? 'Checking your device...'
    : offlineAiReady
      ? 'Offline AI available'
      : onlineAiReady
        ? 'Online AI available'
        : 'Ready to learn';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <Badge tone={probing ? 'neutral' : 'on-device'}>
            {probing ? 'Checking' : 'Device Compatibility'}
          </Badge>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {primaryStatus}
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            {offlineAiReady
              ? 'Built-in browser AI is available for private offline study.'
              : onlineAiReady
                ? 'Your study materials stay offline-ready, with Online AI available whenever you connect.'
                : 'Your study library, notes, flashcards, and practice quizzes work locally on this device.'}
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          loading={probing}
          iconLeft={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
          onClick={() => {
            void runProbe();
            pushToast({ title: 'Device check refreshed', variant: 'info' });
          }}
        >
          Retry Check
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card padding="md" className="space-y-2">
          <div className="flex items-center justify-between">
            <HardDrive className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
            <Badge tone={offlineStorageReady ? 'on-device' : 'warning'}>
              {offlineStorageReady ? 'Ready' : 'Limited'}
            </Badge>
          </div>
          <div className="font-display text-sm font-semibold">Offline Study Materials</div>
          <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            {sources.length} study material{sources.length === 1 ? '' : 's'} available for instant search and practice.
          </p>
        </Card>

        <Card padding="md" className="space-y-2">
          <div className="flex items-center justify-between">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
            <Badge tone={offlineAiReady ? 'on-device' : 'neutral'}>
              {offlineAiReady ? 'Available' : 'Not Supported'}
            </Badge>
          </div>
          <div className="font-display text-sm font-semibold">Offline AI</div>
          <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            {offlineAiReady
              ? 'Browser built-in language model is ready.'
              : 'Not available in this browser. Search, flashcards, and quizzes still work offline.'}
          </p>
        </Card>

        <Card padding="md" className="space-y-2">
          <div className="flex items-center justify-between">
            <Cloud className="w-4 h-4" style={{ color: 'var(--rl-cloud-fg)' }} aria-hidden="true" />
            <Badge tone={onlineAiReady ? 'cloud' : 'neutral'}>
              {onlineAiReady ? 'Available' : 'Optional'}
            </Badge>
          </div>
          <div className="font-display text-sm font-semibold">Online AI</div>
          <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            {onlineAiReady
              ? 'Cloud AI tutoring is configured when you choose to connect.'
              : 'Optional cloud tutoring can be enabled later in Settings.'}
          </p>
        </Card>
      </div>

      <Card padding="lg" className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
          <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
          <span>You can switch between Private Mode and Online AI anytime in Settings.</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {onlineAiReady && (
            <Button
              variant="secondary"
              onClick={() => {
                setExecutionMode('auto');
                navigate('/dashboard');
              }}
            >
              Continue Online
            </Button>
          )}
          <Button
            variant="primary"
            iconRight={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
            onClick={() => navigate('/dashboard')}
          >
            Start Learning
          </Button>
        </div>
      </Card>
    </div>
  );
}
