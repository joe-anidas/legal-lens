import type { ReactNode } from 'react';
import { Check, Loader2, Pause, Play, Square, Volume2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

type VoiceControlsProps = {
  /** What is read aloud, used in the button labels. */
  label: string;
  isActive: boolean;
  isBusy: boolean;
  isPaused: boolean;
  onPlay: () => void;
  onPauseResume: () => void;
  onStop: () => void;
};

export function VoiceControls({ label, isActive, isBusy, isPaused, onPlay, onPauseResume, onStop }: VoiceControlsProps) {
  if (!isActive) {
    return (
      <Button
        variant="outline"
        size="icon"
        className="h-9 w-9 shrink-0"
        aria-label={`Listen to ${label}`}
        title="Listen"
        onClick={onPlay}
        disabled={isBusy}
      >
        <Volume2 />
      </Button>
    );
  }

  return (
    <div className="flex shrink-0 gap-1">
      <Button
        variant="secondary"
        size="icon"
        className="h-9 w-9"
        aria-label={isPaused ? 'Resume' : 'Pause'}
        onClick={onPauseResume}
      >
        {isPaused ? <Play /> : <Pause />}
      </Button>
      <Button variant="secondary" size="icon" className="h-9 w-9" aria-label="Stop" onClick={onStop}>
        <Square />
      </Button>
    </div>
  );
}

/** Marks the score between risky and safe, next to where standard agreements usually land. */
export function RiskScale({ score }: { score: number }) {
  return (
    <div className="mt-8" aria-hidden="true">
      <div className="relative h-2 rounded-full bg-primary/15">
        <div className="absolute inset-y-0 left-[60%] w-[20%] bg-primary/40" />
        <div
          className="absolute -top-1.5 h-5 w-1.5 -translate-x-1/2 rounded-full bg-foreground ring-2 ring-muted"
          style={{ left: `${score}%` }}
        />
      </div>
      <div className="relative mt-3 flex justify-between text-sm text-muted-foreground">
        <span>Risky</span>
        <span className="absolute left-[70%] -translate-x-1/2 whitespace-nowrap">Typical</span>
        <span>Safe</span>
      </div>
    </div>
  );
}

export function PointList({ title, items, tone }: { title: string; items: string[]; tone: 'good' | 'bad' }) {
  const Icon = tone === 'good' ? Check : X;

  return (
    <div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <ul className="mt-3 space-y-3">
        {items.map((item, index) => (
          <li key={index} className="flex gap-3">
            <Icon
              aria-hidden="true"
              className={`mt-1 h-4 w-4 shrink-0 ${tone === 'good' ? 'text-success' : 'text-destructive'}`}
            />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type ClauseNote = { clause: string; note: string };

/** A clause beside a note about it. */
export function ClauseNotes({
  items,
  label,
  renderVoice,
}: {
  items: ClauseNote[];
  label: string;
  renderVoice: (item: ClauseNote, index: number) => ReactNode;
}) {
  return (
    <ul className="space-y-4">
      {items.map((item, index) => (
        <li key={index} className="grid overflow-hidden rounded-2xl border md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <h3 className="p-5 font-semibold sm:p-6">{item.clause}</h3>
          <div className="flex items-start justify-between gap-4 bg-muted p-5 sm:p-6">
            <div>
              <p className="text-sm font-medium text-primary">{label}</p>
              <p className="mt-1 max-w-[65ch] leading-relaxed">{item.note}</p>
            </div>
            {renderVoice(item, index)}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function LoadingNote({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-2 text-muted-foreground">
      <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
      {children}
    </p>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl bg-muted p-6 text-muted-foreground">{children}</p>;
}
