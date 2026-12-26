import { useState, type FormEvent } from 'react';
import { useArcadeStore } from '../store/arcadeStore';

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
  const addXp = useArcadeStore((state) => state.addXp);
  const [memes, setMemes] = useState<MemeContender[]>(INITIAL_MEMES);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(MEME_TEMPLATES[0].value);
  const [captionInput, setCaptionInput] = useState('');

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

  const handleSubmitMeme = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = captionInput.trim();
    if (!trimmed) return;

    setMemes((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        author: '@YOU',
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

  return (
    <section id="meme-arena" className="bg-panel-meme border-b-2 border-ink-border">
      {/* Folder Tab Strip */}
      <div className="bg-light-inverse-surface text-light-inverse-on-surface border-b-2 border-ink-border px-gutter-md md:px-page-margin py-gutter-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md">SECTION 02 // MULTIPLAYER MEME ARENA</span>
          <span className="font-label text-label-sm tabular-nums">ROUND 4 OF 5 • 00:42 LEFT</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section flex flex-col gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs bg-success text-on-success border-2 border-ink-border rounded-full font-label text-label-sm arcade-shadow-sm"
              >
                <span>LIVE VOTING</span>
              </span>
              <span className="font-label text-label-sm text-light-on-surface bg-light-surface border-2 border-ink-border rounded-full px-gutter-md py-gutter-xs tabular-nums arcade-shadow-sm">
                248 PLAYERS IN ROOM
              </span>
            </div>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Multiplayer Meme Game Arena
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
              Prompt: &quot;Me trying to beat my high score at 2 AM.&quot; Vote for your favorite meme to crown this round&apos;s champion.
            </p>
          </div>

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
        </div>

        {/* Inline Meme Submission Drawer */}
        {drawerOpen && (
          <form
            onSubmit={handleSubmitMeme}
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

        {/* 3-Column Meme Voting Cards */}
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
      </div>
    </section>
  );
}
