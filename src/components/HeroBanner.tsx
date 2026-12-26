export function HeroBanner() {
  return (
    <section className="bg-light-surface-container-low border-b-2 border-ink-border py-section px-gutter-md md:px-page-margin">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs bg-panel-memory text-light-on-surface border-2 border-ink-border rounded-full font-label text-label-sm arcade-shadow-sm">
              <span className="w-2.5 h-2.5 bg-success border border-ink-border rounded-full" />
              <span>3 SOLO GAMES + LIVE ARENA</span>
            </span>
          </div>

          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-background text-balance">
            Play Solo. Battle with Memes.
          </h1>

          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose text-pretty">
            Warm up with daily Wordle, rescue the mascot in Hangman, conquer the 30-tile Memory Grid, then jump into the Multiplayer Meme Arena to vote for the funniest drop.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
            <a
              href="#single-player"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full font-label text-label-lg arcade-shadow arcade-press transition-transform duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                videogame_asset
              </span>
              <span>Jump Into Solo</span>
            </a>

            <a
              href="#meme-arena"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-secondary text-light-on-secondary border-2 border-ink-border rounded-full font-label text-label-lg arcade-shadow arcade-press transition-transform duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                how_to_vote
              </span>
              <span>Vote in Meme Arena</span>
            </a>
          </div>
        </div>

        {/* Floating Lettered Game Tokens Visual */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md items-start lg:items-end">
          <div className="w-full max-w-md bg-light-surface border-2 border-ink-border rounded-xl p-gutter-lg arcade-shadow flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b-2 border-ink-border pb-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface">TODAY&apos;S ARCADE DROP</span>
              <span className="font-label text-label-sm tabular-nums text-light-primary">#DEC-23</span>
            </div>
            <div className="grid grid-cols-5 gap-gutter-sm">
              <div className="aspect-square flex items-center justify-center bg-success text-on-success border-2 border-ink-border rounded-md font-label text-title-lg arcade-shadow-sm">
                P
              </div>
              <div className="aspect-square flex items-center justify-center bg-warning text-on-warning border-2 border-ink-border rounded-md font-label text-title-lg arcade-shadow-sm">
                L
              </div>
              <div className="aspect-square flex items-center justify-center bg-panel-wordle text-light-on-surface border-2 border-ink-border rounded-md font-label text-title-lg arcade-shadow-sm">
                A
              </div>
              <div className="aspect-square flex items-center justify-center bg-success text-on-success border-2 border-ink-border rounded-md font-label text-title-lg arcade-shadow-sm">
                Y
              </div>
              <div className="aspect-square flex items-center justify-center bg-panel-meme text-light-on-surface border-2 border-ink-border rounded-md font-label text-title-lg arcade-shadow-sm">
                !
              </div>
            </div>
            <div className="flex items-center justify-between text-light-on-surface-variant font-label text-label-sm">
              <span>4 GAMES READY</span>
              <span className="tabular-nums">248 ONLINE NOW</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
