import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useCreateUserMutation } from '../api/queries';
import { useArcadeStore } from '../store/arcadeStore';

interface NavbarProps {
  mode?: 'hub' | 'game';
  activeGame?: 'wordle' | 'hangman' | 'memory-match';
}

export function Navbar({ mode = 'hub', activeGame }: NavbarProps) {
  const xp = useArcadeStore((state) => state.xp);
  const streak = useArcadeStore((state) => state.streak);
  const playerName = useArcadeStore((state) => state.playerName);
  const setUser = useArcadeStore((state) => state.setUser);

  const createUserMutation = useCreateUserMutation();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(playerName);

  const gameNavItems = [
    { id: 'wordle' as const, label: 'Wordle', to: '/wordle', activeBg: 'bg-panel-wordle' },
    { id: 'hangman' as const, label: 'Hangman', to: '/hangman', activeBg: 'bg-panel-hangman' },
    { id: 'memory-match' as const, label: 'Memory Match', to: '/memory-match', activeBg: 'bg-panel-memory' },
  ];

  const handleSaveName = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    createUserMutation.mutate(trimmed, {
      onSuccess: (data) => {
        setUser(String(data.userId), data.name);
        setEditingName(false);
      },
      onError: () => {
        setUser(`player-${Date.now()}`, trimmed);
        setEditingName(false);
      },
    });
  };

  return (
    <header className="sticky top-0 z-30 bg-light-surface border-b-2 border-ink-border arcade-shadow-sm">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        {mode === 'hub' ? (
          <a
            href="#top"
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-full"
          >
            <span className="inline-flex items-center justify-center w-10 h-10 bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full arcade-shadow-sm">
              <span className="material-symbols-outlined" aria-hidden="true">
                sports_esports
              </span>
            </span>
            <span className="font-headline text-headline-md text-light-on-background">ArcadePop</span>
          </a>
        ) : (
          <Link
            to="/"
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-full"
          >
            <span className="inline-flex items-center justify-center w-10 h-10 bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full arcade-shadow-sm">
              <span className="material-symbols-outlined" aria-hidden="true">
                sports_esports
              </span>
            </span>
            <span className="font-headline text-headline-md text-light-on-background">ArcadePop</span>
          </Link>
        )}

        {mode === 'hub' ? (
          <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-lg">
            <a
              href="#single-player"
              className="font-title text-title-md text-light-on-background hover:text-light-primary transition-colors duration-state-change"
            >
              Single-Player
            </a>
            <a
              href="#memory-grid"
              className="font-title text-title-md text-light-on-background hover:text-light-primary transition-colors duration-state-change"
            >
              Memory 30
            </a>
            <a
              href="#meme-arena"
              className="font-title text-title-md text-light-on-background hover:text-light-secondary transition-colors duration-state-change"
            >
              Meme Arena
            </a>
          </nav>
        ) : (
          <nav
            aria-label="Game navigation"
            className="flex flex-wrap items-center gap-gutter-sm md:gap-gutter-lg order-3 md:order-2 w-full md:w-auto justify-center md:justify-start pt-gutter-xs md:pt-0 border-t md:border-t-0 border-ink-border"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-gutter-xs font-title text-title-md text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span>Hub</span>
            </Link>
            {gameNavItems.map((item) => {
              const isActive = activeGame === item.id;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={
                    isActive
                      ? `px-gutter-md py-gutter-xs ${item.activeBg} text-light-on-surface border-2 border-ink-border rounded-full font-title text-title-md arcade-shadow-sm`
                      : 'font-title text-title-md text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change'
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        <div className={`flex flex-wrap items-center gap-gutter-sm ${mode === 'game' ? 'order-2 md:order-3' : ''}`}>
          {editingName ? (
            <form onSubmit={handleSaveName} className="flex items-center gap-gutter-xs">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={20}
                placeholder="Player name"
                className="w-28 px-gutter-sm py-gutter-xs bg-light-surface-container border-2 border-ink-border rounded-full font-label text-label-sm text-light-on-surface"
              />
              <button
                type="submit"
                disabled={createUserMutation.isPending}
                className="px-gutter-sm py-gutter-xs bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full font-label text-label-sm cursor-pointer"
              >
                {createUserMutation.isPending ? '...' : 'Save'}
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNameInput(playerName);
                setEditingName(true);
              }}
              title="Click to register or change player name"
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs bg-panel-wordle text-light-on-surface border-2 border-ink-border rounded-full font-label text-label-sm arcade-shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                person
              </span>
              <span>@{playerName}</span>
            </button>
          )}

          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs bg-panel-meme text-light-on-surface border-2 border-ink-border rounded-full font-label text-label-sm tabular-nums arcade-shadow-sm"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              local_fire_department
            </span>
            <span>{streak}D STREAK</span>
          </span>

          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-surface-container text-light-on-surface border-2 border-ink-border rounded-full font-label text-label-sm tabular-nums arcade-shadow-sm"
          >
            <span>{xp.toLocaleString()} XP</span>
          </span>
        </div>
      </div>
    </header>
  );
}
