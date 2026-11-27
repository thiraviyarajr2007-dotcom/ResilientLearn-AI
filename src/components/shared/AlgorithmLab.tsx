import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import {
  ALGORITHM_REGISTRY,
  buildSimulationTimeline,
  type AlgorithmId,
} from '../../services/algorithmEngine';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export function AlgorithmLab() {
  const [algoId, setAlgoId] = useState<AlgorithmId>('binary-search');
  const def = ALGORITHM_REGISTRY[algoId];

  const [arrayInput, setArrayInput] = useState(def.defaultArray.join(', '));
  const [targetInput, setTargetInput] = useState(String(def.defaultTarget ?? 57));
  const [inputError, setInputError] = useState<string | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(450);
  const [predictionChoice, setPredictionChoice] = useState<number | null>(null);

  const parsedArray = useMemo(() => {
    const parts = arrayInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length < 2 || parts.length > 16) return null;
    const nums = parts.map(Number);
    if (nums.some((n) => Number.isNaN(n) || !Number.isFinite(n))) return null;
    return nums;
  }, [arrayInput]);

  const timeline = useMemo(() => {
    const arr = parsedArray ?? def.defaultArray;
    const target = Number(targetInput);
    return buildSimulationTimeline(
      algoId,
      arr,
      Number.isFinite(target) ? target : def.defaultTarget
    );
  }, [algoId, parsedArray, targetInput, def.defaultArray, def.defaultTarget]);

  const current = timeline[Math.min(stepIdx, timeline.length - 1)] ?? timeline[0];

  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= timeline.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((s) => Math.min(timeline.length - 1, s + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [playing, stepIdx, timeline.length, speedMs]);

  const handleSelectAlgo = (nextId: AlgorithmId) => {
    const nextDef = ALGORITHM_REGISTRY[nextId];
    setAlgoId(nextId);
    setArrayInput(nextDef.defaultArray.join(', '));
    setTargetInput(String(nextDef.defaultTarget ?? 0));
    setInputError(null);
    setStepIdx(0);
    setPlaying(false);
    setPredictionChoice(null);
  };

  const handleArrayChange = (val: string) => {
    setArrayInput(val);
    setStepIdx(0);
    setPlaying(false);
    const parts = val.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length < 2 || parts.length > 16 || parts.some((p) => Number.isNaN(Number(p)))) {
      setInputError('Enter 2 to 16 comma-separated numbers.');
    } else {
      setInputError(null);
    }
  };

  const maxVal = Math.max(1, ...(current?.array ?? [1]).map((v) => Math.abs(v)));

  return (
    <div className="space-y-5">
      {/* Algorithm Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(ALGORITHM_REGISTRY) as AlgorithmId[]).map((id) => {
            const active = id === algoId;
            return (
              <Button
                key={id}
                variant={active ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => handleSelectAlgo(id)}
              >
                {ALGORITHM_REGISTRY[id].title}
              </Button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">Time: {def.timeComplexity}</Badge>
          <Badge tone="neutral">Space: {def.spaceComplexity}</Badge>
        </div>
      </div>

      {/* Editable Inputs + Controls */}
      <Card padding="md" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className={algoId === 'binary-search' ? 'md:col-span-8' : 'md:col-span-12'}>
            <label htmlFor="dsa-array-input" className="block text-xs font-medium mb-1">
              Dataset (comma-separated, 2–16 integers)
            </label>
            <input
              id="dsa-array-input"
              type="text"
              value={arrayInput}
              onChange={(e) => handleArrayChange(e.target.value)}
              style={{
                backgroundColor: 'var(--rl-input-surface)',
                border: `1px solid ${inputError ? 'var(--rl-error-brand)' : 'var(--rl-border-default)'}`,
                color: 'var(--rl-text-primary)',
              }}
              className="w-full px-3 py-2 rounded-[8px] font-mono text-xs"
            />
            {inputError && (
              <p className="text-[11px] mt-1" style={{ color: 'var(--rl-error-fg)' }}>
                {inputError}
              </p>
            )}
          </div>

          {algoId === 'binary-search' && (
            <div className="md:col-span-4">
              <label htmlFor="dsa-target-input" className="block text-xs font-medium mb-1">
                Search Target
              </label>
              <input
                id="dsa-target-input"
                type="number"
                value={targetInput}
                onChange={(e) => {
                  setTargetInput(e.target.value);
                  setStepIdx(0);
                  setPlaying(false);
                }}
                style={{
                  backgroundColor: 'var(--rl-input-surface)',
                  border: '1px solid var(--rl-border-default)',
                  color: 'var(--rl-text-primary)',
                }}
                className="w-full px-3 py-2 rounded-[8px] font-mono text-xs"
              />
            </div>
          )}
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              iconLeft={playing ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => {
                if (stepIdx >= timeline.length - 1) setStepIdx(0);
                setPlaying((p) => !p);
              }}
            >
              {playing ? 'Pause' : 'Start'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={stepIdx <= 0}
              iconLeft={<SkipBack className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => Math.max(0, s - 1));
              }}
            >
              Step Back
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={stepIdx >= timeline.length - 1}
              iconLeft={<SkipForward className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => {
                setPlaying(false);
                setStepIdx((s) => Math.min(timeline.length - 1, s + 1));
              }}
            >
              Step Forward
            </Button>
            <Button
              variant="ghost"
              size="sm"
              iconLeft={<RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
            >
              Reset
            </Button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="dsa-speed" style={{ color: 'var(--rl-text-secondary)' }}>
              Speed:
            </label>
            <input
              id="dsa-speed"
              type="range"
              min={150}
              max={900}
              step={50}
              value={1050 - speedMs}
              onChange={(e) => setSpeedMs(1050 - Number(e.target.value))}
            />
            <span className="font-mono text-[11px]" style={{ color: 'var(--rl-text-muted)' }}>
              Step {stepIdx + 1} / {timeline.length}
            </span>
          </div>
        </div>

        {/* Array Visualization */}
        {current && (
          <div
            style={{
              backgroundColor: 'var(--rl-surface-low)',
              border: '1px solid var(--rl-border-default)',
            }}
            className="p-4 rounded-[12px] space-y-3"
          >
            <div className="flex items-end justify-center gap-2 h-36">
              {current.array.map((val, idx) => {
                const isActive = current.activeIndices.includes(idx);
                const isSorted = current.sortedIndices.includes(idx);
                const isFound = current.foundIndex === idx;
                const heightPct = Math.max(18, Math.round((Math.abs(val) / maxVal) * 100));

                return (
                  <div key={`${idx}-${val}`} className="flex flex-col items-center gap-1 flex-1 max-w-[48px]">
                    <div
                      className="w-full rounded-t-[6px] transition-all duration-150 flex items-start justify-center pt-1 font-mono text-[11px] font-semibold"
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor: isFound
                          ? 'var(--rl-on-device-brand)'
                          : isActive
                            ? 'var(--rl-primary)'
                            : isSorted
                              ? 'var(--rl-on-device-bg)'
                              : 'var(--rl-surface-elevated)',
                        color:
                          isFound || isActive
                            ? '#FFFFFF'
                            : isSorted
                              ? 'var(--rl-on-device-fg)'
                              : 'var(--rl-text-primary)',
                        border: '1px solid var(--rl-border-strong)',
                      }}
                    >
                      {val}
                    </div>
                    <span className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                      [{idx}]
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 text-xs pt-1">
              <span className="font-mono font-semibold" style={{ color: 'var(--rl-primary-subtle-fg)' }}>
                {current.event.type}
              </span>
              <span style={{ color: 'var(--rl-text-secondary)' }}>{current.event.message}</span>
            </div>
          </div>
        )}
      </Card>

      {/* Explanation + Prediction Challenge */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card padding="md" className="space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--rl-primary)' }} aria-hidden="true" />
            <h3 className="font-display text-sm font-semibold">How {def.title} Works</h3>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--rl-text-secondary)' }}>
            {def.description}
          </p>
        </Card>

        <Card padding="md" className="space-y-2.5">
          <h3 className="font-display text-sm font-semibold">Prediction Challenge</h3>
          <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
            {def.predictionPrompt}
          </p>
          <div className="space-y-1.5">
            {def.predictionOptions.map((opt, idx) => {
              const selected = predictionChoice === idx;
              const correct = idx === def.correctPredictionIndex;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPredictionChoice(idx)}
                  className="w-full text-left px-3 py-1.5 rounded-[8px] text-xs flex items-center justify-between cursor-pointer"
                  style={{
                    backgroundColor: selected
                      ? correct
                        ? 'var(--rl-on-device-bg)'
                        : 'var(--rl-error-bg)'
                      : 'var(--rl-surface-low)',
                    border: '1px solid var(--rl-border-default)',
                    color: selected
                      ? correct
                        ? 'var(--rl-on-device-fg)'
                        : 'var(--rl-error-fg)'
                      : 'var(--rl-text-primary)',
                  }}
                >
                  <span>{opt}</span>
                  {selected && correct && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
