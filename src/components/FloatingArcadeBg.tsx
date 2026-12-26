interface FloatingArcadeBgProps {
  variant: 'wordle' | 'hangman' | 'memory';
}

export function FloatingArcadeBg({ variant }: FloatingArcadeBgProps) {
  if (variant === 'memory') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-45">
        <div className="arcade-float-a absolute top-12 left-10 w-7 h-7 bg-panel-memory border-2 border-ink-border rounded-sm glow-pixel-mint" />
        <div className="arcade-float-c absolute top-32 left-24 w-10 h-10 bg-panel-meme border-2 border-ink-border rounded-full glow-coin-gold flex items-center justify-center">
          <span className="w-1.5 h-4 bg-warning border border-ink-border rounded-full" />
        </div>
        <div className="arcade-float-b absolute bottom-20 left-16 w-8 h-8 bg-panel-wordle border-2 border-ink-border rounded-sm rotate-45 glow-pixel-purple" />
        <div className="arcade-float-c absolute top-14 right-12 w-11 h-11 bg-panel-meme border-2 border-ink-border rounded-full glow-coin-gold flex items-center justify-center">
          <span className="w-1.5 h-5 bg-warning border border-ink-border rounded-full" />
        </div>
        <div className="arcade-float-b absolute top-40 right-24 w-6 h-6 bg-panel-hangman border-2 border-ink-border rounded-sm glow-pixel-coral" />
        <div className="arcade-float-a absolute bottom-16 right-14 flex gap-gutter-xs">
          <span className="w-5 h-5 bg-panel-memory border-2 border-ink-border rounded-sm glow-pixel-mint" />
          <span className="w-5 h-5 bg-panel-wordle border-2 border-ink-border rounded-sm glow-pixel-purple" />
        </div>
      </div>
    );
  }

  const isHangman = variant === 'hangman';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-45">
      <div
        className={`arcade-float-a absolute top-12 left-12 w-7 h-7 border-2 border-ink-border rounded-sm ${
          isHangman ? 'bg-panel-hangman glow-pixel-coral' : 'bg-panel-wordle glow-pixel-purple'
        }`}
      />
      <div className="arcade-float-c absolute top-32 left-28 w-10 h-10 bg-panel-meme border-2 border-ink-border rounded-full glow-coin-gold flex items-center justify-center">
        <span className="w-1.5 h-4 bg-warning border border-ink-border rounded-full" />
      </div>
      <div className="arcade-float-b absolute top-1/2 left-10 flex gap-gutter-xs">
        <span className="w-5 h-5 bg-panel-memory border-2 border-ink-border rounded-sm glow-pixel-mint" />
        <span className="w-5 h-5 bg-panel-wordle border-2 border-ink-border rounded-sm glow-pixel-purple" />
      </div>
      <div
        className={`arcade-float-a absolute bottom-20 left-24 w-8 h-8 border-2 border-ink-border rounded-sm rotate-45 ${
          isHangman ? 'bg-panel-wordle glow-pixel-purple' : 'bg-panel-hangman glow-pixel-coral'
        }`}
      />
      <div className="arcade-float-c absolute bottom-10 left-12 w-4 h-4 bg-panel-meme border-2 border-ink-border rounded-sm glow-coin-gold" />

      <div className="arcade-float-c absolute top-14 right-16 w-11 h-11 bg-panel-meme border-2 border-ink-border rounded-full glow-coin-gold flex items-center justify-center">
        <span className="w-1.5 h-5 bg-warning border border-ink-border rounded-full" />
      </div>
      <div className="arcade-float-b absolute top-36 right-32 w-6 h-6 bg-panel-memory border-2 border-ink-border rounded-sm glow-pixel-mint" />
      <div
        className={`arcade-float-a absolute top-1/2 right-12 w-8 h-8 border-2 border-ink-border rounded-sm rotate-12 ${
          isHangman ? 'bg-panel-hangman glow-pixel-coral' : 'bg-panel-wordle glow-pixel-purple'
        }`}
      />
      <div className="arcade-float-b absolute bottom-24 right-24 w-9 h-9 bg-panel-meme border-2 border-ink-border rounded-full glow-coin-gold flex items-center justify-center">
        <span className="w-1 h-4 bg-warning border border-ink-border rounded-full" />
      </div>
      <div className="arcade-float-a absolute bottom-12 right-14 flex gap-gutter-xs">
        <span
          className={`w-5 h-5 border-2 border-ink-border rounded-sm ${
            isHangman ? 'bg-panel-wordle glow-pixel-purple' : 'bg-panel-hangman glow-pixel-coral'
          }`}
        />
        <span className="w-5 h-5 bg-panel-memory border-2 border-ink-border rounded-sm glow-pixel-mint" />
      </div>
    </div>
  );
}
