import { useEffect, useState, type FormEvent } from 'react';
import { useArcadeStore } from '../store/arcadeStore';
import { useMemeArenaStore } from '../store/memeArenaStore';

interface MemeContender {
  id: number;
  author: string;
  image: string;
  alt: string;
  caption: string;
  votes: number;
  voted: boolean;
}

const INITIAL_MEMES: MemeContender[] = [
  {
    id: 1,
    author: '@PIXELPANDA',
    image: '/images/image_1.png',
    alt: 'Wide-eyed orange cat furiously mashing a glowing gaming keyboard',
    caption: "When you're on your 6th Wordle guess and every letter is still gray.",
    votes: 142,
    voted: false,
  },
  {
    id: 2,
    author: '@LAGMASTER',
    image: '/images/image_2.png',
    alt: 'Sleepy green frog wearing gaming headphones with an enormous mug of coffee',
    caption: 'Just one quick Memory Match round before bed... 3 hours later.',
    votes: 198,
    voted: false,
  },
  {
    id: 3,
    author: '@SHIBAKING',
    image: '/images/image_3.png',
    alt: 'Smug shiba inu dog in sunglasses holding a giant golden arcade trophy',
    caption: 'Walking into the lobby after guessing the Hangman phrase with 1 life left.',
    votes: 164,
    voted: false,
  },
];

const MEME_TEMPLATES = [
  { label: 'Panicked Keyboard Cat', value: '/images/image_1.png' },
  { label: '2 AM Coffee Frog', value: '/images/image_2.png' },
  { label: 'Trophy Shiba Inu', value: '/images/image_3.png' },
];

export function MemeArenaSection() {
  const playerName = useArcadeStore((state) => state.playerName);
  const addXp = useArcadeStore((state) => state.addXp);

  const {
    connected,
    roomCode,
    isHost,
    gamestatus,
    players,
    currentRound,
    currentRoundImage,
    extraImages,
    votingImages,
    captionSubmitted,
    voteSubmitted,
    roundResults,
    finalScores,
    error,
    connect,
    createRoom,
    joinRoom,
    startGame,
    requestExtraImage,
    submitCaption,
    submitVote,
    leaveRoom,
    clearError,
  } = useMemeArenaStore();

  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [liveCaptionInput, setLiveCaptionInput] = useState('');

  // Fallback local demo state when not in a live Socket.IO room
  const [memes, setMemes] = useState<MemeContender[]>(INITIAL_MEMES);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(MEME_TEMPLATES[0].value);
  const [captionInput, setCaptionInput] = useState('');

  useEffect(() => {
    connect();
  }, [connect]);

  const handleToggleVote = (id: number) => {
    setMemes((prev) =>
      prev.map((meme) => {
        if (meme.id !== id) return meme;
        const nextVoted = !meme.voted;
        if (nextVoted) {
          addXp(25);
        }
        return {
          ...meme,
          voted: nextVoted,
          votes: nextVoted ? meme.votes + 1 : meme.votes - 1,
        };
      }),
    );
  };

  const handleSubmitDemoMeme = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = captionInput.trim();
    if (!trimmed) return;

    setMemes((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        author: `@${playerName.toUpperCase()}`,
        image: selectedImage,
        alt: 'Player submitted arcade meme',
        caption: trimmed,
        votes: 1,
        voted: false,
      },
    ]);
    setCaptionInput('');
    setDrawerOpen(false);
    addXp(50);
  };

  const handleJoinRoomSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    joinRoom(playerName, joinCodeInput);
  };

  const handleLiveCaptionSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = liveCaptionInput.trim();
    if (!trimmed) return;
    submitCaption(trimmed);
    setLiveCaptionInput('');
    addXp(50);
  };

  const handleLiveVote = (submissionId: string) => {
    submitVote(submissionId);
    addXp(25);
  };

  return (
    <section id="meme-arena" className="bg-panel-meme border-b-2 border-ink-border">
      {/* Folder Tab Strip */}
      <div className="bg-light-inverse-surface text-light-inverse-on-surface border-b-2 border-ink-border px-gutter-md md:px-page-margin py-gutter-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md">SECTION 02 // MULTIPLAYER MEME ARENA</span>
          <span className="font-label text-label-sm tabular-nums">
            {currentRound ? `ROUND ${currentRound.roundNumber} OF 7` : connected ? 'SERVER CONNECTED' : 'DEMO PREVIEW'}
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span
                role="status"
                className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs border-2 border-ink-border rounded-full font-label text-label-sm arcade-shadow-sm ${
                  connected ? 'bg-success text-on-success' : 'bg-warning text-on-warning'
                }`}
              >
                <span>{connected ? 'LIVE SOCKET READY' : 'OFFLINE / DEMO MODE'}</span>
              </span>
              {roomCode && (
                <span className="font-label text-label-sm text-light-on-surface bg-light-surface border-2 border-ink-border rounded-full px-gutter-md py-gutter-xs tabular-nums arcade-shadow-sm">
                  ROOM #{roomCode} • {players.length} PLAYERS
                </span>
              )}
            </div>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Multiplayer Meme Game Arena
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              Create or join a live Socket.IO room with friends, caption your round image, and vote for the funniest drop.
            </p>
          </div>

          {!roomCode && (
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full font-label text-label-lg arcade-shadow arcade-press transition-transform duration-state-change ease-state-change self-start md:self-auto cursor-pointer"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                add_photo_alternate
              </span>
              <span>Submit Meme</span>
            </button>
          )}
        </div>

        {/* Live Socket.IO Room Controls */}
        <div className="bg-light-surface border-2 border-ink-border rounded-xl p-gutter-lg arcade-shadow flex flex-col gap-gutter-md">
          {error && (
            <div className="flex items-center justify-between gap-gutter-md bg-light-error-container text-light-on-error-container border-2 border-ink-border rounded-lg px-gutter-md py-gutter-sm font-label text-label-sm">
              <span>{error}</span>
              <button type="button" onClick={clearError} className="underline cursor-pointer">
                DISMISS
              </button>
            </div>
          )}

          {!roomCode ? (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-primary">LIVE MULTIPLAYER ROOMS</span>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Playing as <span className="font-label text-light-on-surface">@{playerName}</span>. Start a new room or enter a 6-character code.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => createRoom(playerName)}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add_circle
                  </span>
                  <span>Create Room</span>
                </button>

                <form onSubmit={handleJoinRoomSubmit} className="flex items-center gap-gutter-xs">
                  <input
                    type="text"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                    maxLength={8}
                    placeholder="ROOM CODE"
                    className="w-32 px-gutter-md py-gutter-sm bg-light-surface-container border-2 border-ink-border rounded-full font-label text-label-md text-light-on-surface uppercase"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-light-secondary text-light-on-secondary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer"
                  >
                    Join
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b-2 border-ink-border pb-gutter-md">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="px-gutter-md py-gutter-xs bg-panel-meme border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm">
                    CODE: {roomCode}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                    STATUS: {gamestatus}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-gutter-sm">
                  {gamestatus === 'lobby' && isHost && (
                    <button
                      type="button"
                      onClick={startGame}
                      className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-success text-on-success border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        play_arrow
                      </span>
                      <span>Start Match</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={leaveRoom}
                    className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-surface-container text-light-on-surface border-2 border-ink-border rounded-full font-label text-label-sm cursor-pointer"
                  >
                    Leave Room
                  </button>
                </div>
              </div>

              {/* Players List */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
                {players.map((p) => (
                  <div
                    key={p.token}
                    className="flex items-center justify-between gap-gutter-xs px-gutter-md py-gutter-sm bg-panel-wordle border-2 border-ink-border rounded-md"
                  >
                    <span className="font-label text-label-md text-light-on-surface truncate">@{p.name}</span>
                    <span className="px-gutter-xs py-gutter-xs bg-light-surface border border-ink-border rounded-full font-label text-label-sm tabular-nums">
                      {p.score} PTS
                    </span>
                  </div>
                ))}
              </div>

              {/* Active Round: Captioning */}
              {gamestatus === 'in-progress' && votingImages.length === 0 && currentRoundImage && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center bg-light-surface-container border-2 border-ink-border rounded-lg p-gutter-md">
                  <div className="md:col-span-5 flex flex-col gap-gutter-sm">
                    <img
                      src={currentRoundImage.image_url}
                      alt="Current round meme template"
                      className="w-full h-56 object-cover rounded-md border-2 border-ink-border bg-light-surface"
                    />
                    {extraImages.length > 0 && !captionSubmitted && (
                      <button
                        type="button"
                        onClick={requestExtraImage}
                        className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-surface border-2 border-ink-border rounded-full font-label text-label-sm cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          swap_horiz
                        </span>
                        <span>Swap Bonus Image</span>
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleLiveCaptionSubmit} className="md:col-span-7 flex flex-col gap-gutter-md">
                    <label htmlFor="live-caption" className="font-label text-label-md text-light-primary">
                      WRITE YOUR CAPTION FOR ROUND {currentRound?.roundNumber ?? 1}
                    </label>
                    <input
                      id="live-caption"
                      type="text"
                      required
                      maxLength={140}
                      disabled={captionSubmitted}
                      value={liveCaptionInput}
                      onChange={(e) => setLiveCaptionInput(e.target.value)}
                      placeholder="When the boss walks by during your 30-tile Memory Match..."
                      className="bg-light-surface border-2 border-ink-border rounded-md px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
                    />
                    <button
                      type="submit"
                      disabled={captionSubmitted}
                      className="self-start inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press cursor-pointer disabled:opacity-60"
                    >
                      <span>{captionSubmitted ? 'Caption Submitted — Waiting for others...' : 'Submit Caption'}</span>
                    </button>
                  </form>
                </div>
              )}

              {/* Active Round: Voting */}
              {gamestatus === 'in-progress' && votingImages.length > 0 && (
                <div className="flex flex-col gap-gutter-md">
                  <span className="font-label text-label-md text-light-secondary">
                    VOTE FOR THE FUNNIEST MEME
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                    {votingImages.map((item) => (
                      <article
                        key={item.submissionId}
                        className="bg-light-surface-container border-2 border-ink-border rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-md"
                      >
                        <div className="flex flex-col gap-gutter-sm">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt="Submitted meme"
                              className="w-full h-44 object-cover rounded-md border-2 border-ink-border"
                            />
                          )}
                          <p className="font-body text-body-md text-light-on-surface">&quot;{item.captionText}&quot;</p>
                        </div>
                        <button
                          type="button"
                          disabled={voteSubmitted}
                          onClick={() => handleLiveVote(item.submissionId)}
                          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-secondary text-light-on-secondary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press cursor-pointer disabled:opacity-60"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            thumb_up
                          </span>
                          <span>{voteSubmitted ? 'Vote Recorded' : 'Cast Vote'}</span>
                        </button>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* Round Results / Final Scores */}
              {(finalScores || roundResults) && (
                <div className="bg-panel-memory border-2 border-ink-border rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-md text-light-tertiary">
                    {finalScores ? 'FINAL ARENA STANDINGS' : 'LATEST ROUND STANDINGS'}
                  </span>
                  <div className="flex flex-wrap gap-gutter-sm">
                    {(finalScores || roundResults || []).map((p, idx) => (
                      <span
                        key={p.token}
                        className="px-gutter-md py-gutter-xs bg-light-surface border-2 border-ink-border rounded-full font-label text-label-sm tabular-nums"
                      >
                        #{idx + 1} @{p.name} — {p.score} PTS
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Inline Meme Submission Drawer (Demo Preview) */}
        {!roomCode && drawerOpen && (
          <form
            onSubmit={handleSubmitDemoMeme}
            className="bg-light-surface border-2 border-ink-border rounded-xl p-gutter-lg arcade-shadow flex flex-col gap-gutter-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b-2 border-ink-border pb-gutter-sm">
              <span className="font-label text-label-md text-light-primary">DROP YOUR CONTENDER MEME</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                CLOSE
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end">
              <div className="md:col-span-4 flex flex-col gap-gutter-xs">
                <label htmlFor="meme-template-select" className="font-label text-label-sm text-light-on-surface">
                  MEME IMAGE
                </label>
                <select
                  id="meme-template-select"
                  value={selectedImage}
                  onChange={(e) => setSelectedImage(e.target.value)}
                  className="bg-light-surface-container border-2 border-ink-border rounded-md px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
                >
                  {MEME_TEMPLATES.map((tpl) => (
                    <option key={tpl.value} value={tpl.value}>
                      {tpl.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-6 flex flex-col gap-gutter-xs">
                <label htmlFor="meme-caption-input" className="font-label text-label-sm text-light-on-surface">
                  CAPTION
                </label>
                <input
                  id="meme-caption-input"
                  type="text"
                  required
                  maxLength={120}
                  value={captionInput}
                  onChange={(e) => setCaptionInput(e.target.value)}
                  placeholder="Me watching my last Hangman life disappear..."
                  className="bg-light-surface-container border-2 border-ink-border rounded-md px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-secondary text-light-on-secondary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer"
                >
                  <span>Post</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* 3-Column Meme Voting Cards (Demo Showcase when not in live room) */}
        {!roomCode && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {memes.map((meme) => (
              <article
                key={meme.id}
                className="h-full bg-light-surface text-light-on-surface border-2 border-ink-border rounded-xl p-gutter-lg arcade-shadow flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm text-light-primary">
                      CONTENDER #{String(meme.id).padStart(2, '0')}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">{meme.author}</span>
                  </header>
                  <img
                    src={meme.image}
                    alt={meme.alt}
                    className="w-full h-48 object-cover rounded-md border-2 border-ink-border"
                  />
                  <p className="font-body text-body-md text-light-on-surface">&quot;{meme.caption}&quot;</p>
                </div>
                <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-md border-t-2 border-ink-border">
                  <span className="font-label text-label-lg tabular-nums text-light-on-surface">
                    <span>{meme.votes}</span> VOTES
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleVote(meme.id)}
                    className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer ${
                      meme.voted ? 'bg-success text-on-success' : 'bg-light-secondary text-light-on-secondary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      thumb_up
                    </span>
                    <span>{meme.voted ? 'Voted!' : 'Cast Vote'}</span>
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
