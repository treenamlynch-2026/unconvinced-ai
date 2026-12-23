import { useEffect, useState } from "react";
import { Layout, LogoLockup, Button } from "../brand.jsx";
import { Link } from "../router.jsx";
import { APPS, MERCH } from "../apps.js";
import Resume from "../Resume.jsx";


// Small app icon; placeholder tile until the app has real store art.
const AppIcon = ({ app, size = 48 }) =>
  app.icon ? (
    <img src={app.icon} alt="" width={size} height={size} className="flex-none" style={{ width: size, height: size, borderRadius: size * 0.225, boxShadow: "0 2px 8px rgba(0,0,0,.5)" }} />
  ) : (
    <span className="flex-none flex items-center justify-center uc-display" aria-hidden="true"
      style={{ width: size, height: size, borderRadius: size * 0.225, fontSize: size * 0.42, background: "linear-gradient(160deg, var(--color-steel-2), var(--color-steel-3))", border: "2px solid var(--color-rust-lo)" }}>
      {app.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
    </span>
  );

// Left: big phone view of the selected app. Right: the four apps as small cards.
function AppShowcase() {
  const [sel, setSel] = useState(0);
  const [shot, setShot] = useState(0);
  const app = APPS[sel];
  useEffect(() => {
    if (app.shots.length < 2) return;
    const t = setInterval(() => setShot((n) => (n + 1) % app.shots.length), 3500);
    return () => clearInterval(t);
  }, [sel, app.shots.length]);
  const pick = (i) => { setSel(i); setShot(0); };

  return (
    <section id="work" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-2 gap-8 items-center scroll-mt-20">
      {/* big display */}
      <div className="uc-card items-center gap-6 sm:gap-8 relative" style={{ padding: "1.5rem", flexDirection: "row", flexWrap: "wrap", justifyContent: "center" }}>
        <button type="button" className="uc-next" onClick={() => pick((sel + 1) % APPS.length)} aria-label={`Next app: ${APPS[(sel + 1) % APPS.length].name}`}>
          <span aria-hidden="true">&raquo;</span>
        </button>
        <div className="uc-phone">
          {app.shots.length ? (
            app.shots.map((src, i) => (
              <img key={src} src={src} alt={`${app.name} screenshot ${i + 1}`} loading={i ? "lazy" : "eager"} style={{ opacity: i === shot ? 1 : 0 }} />
            ))
          ) : (
            <span className="uc-phone-empty"><AppIcon app={app} size={72} /><span className="uc-slab mt-3">Coming soon</span></span>
          )}
        </div>
        <div className="flex flex-col gap-3 items-start" style={{ flex: "1 1 200px", minWidth: 0 }}>
          <AppIcon app={app} size={64} />
          <h2 className="uc-display" style={{ fontSize: "clamp(1.9rem, 4vw, 2.6rem)" }}>{app.name}</h2>
          <div className="flex flex-wrap gap-2">
            <span className="uc-stamp" style={{ color: "var(--color-steel)" }}>{app.platform}</span>
            <span className="uc-stamp" style={{ color: app.live ? "var(--color-rust-hi)" : "var(--color-muted)" }}>{app.live ? "On the App Store" : "In review"}</span>
          </div>
          <p style={{ color: "var(--color-text-2)" }}>{app.summary}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            {app.store && <Button href={app.store} variant="rust">Get it free <span aria-hidden="true">→</span></Button>}
            <Button href={app.page} variant="ghost">Details</Button>
          </div>
          {app.shots.length > 1 && (
            <div className="flex gap-2 pt-1" role="group" aria-label="Screenshots">
              {app.shots.map((_, i) => (
                <button key={i} type="button" onClick={() => setShot(i)} aria-label={`Screenshot ${i + 1}`} aria-pressed={i === shot}
                  className="w-2.5 h-2.5 rounded-full" style={{ background: i === shot ? "var(--color-rust)" : "var(--color-line-2)" }} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* four app cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        {APPS.map((a, i) => (
          <button key={a.slug} type="button" onClick={() => pick(i)} aria-pressed={i === sel}
            className="uc-card uc-app-card text-left cursor-pointer" style={i === sel ? { borderColor: "var(--color-rust)", boxShadow: "inset 0 0 0 1px var(--color-rust)" } : undefined}>
            <span className="flex items-center gap-3">
              <AppIcon app={a} size={40} />
              <span className="uc-ui font-bold text-lg leading-tight">{a.name}</span>
            </span>
            <span className="text-[15px]" style={{ color: "var(--color-text-2)" }}>{a.summary}</span>
            <span className="uc-ui text-xs font-bold tracking-wider uppercase mt-auto" style={{ color: a.live ? "var(--color-rust-hi)" : "var(--color-muted)" }}>
              {a.live ? "On the App Store" : "In review"}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

const SHOW_MERCH = false;

// Hal merch: one row per character, tee + crewneck photo cards.
function Merch() {
  return (
    <section id="merch" className="uc-iron-2" style={{ borderTop: "1px solid var(--color-line)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h2 className="uc-display text-3xl">Hal merch</h2>
          <p className="uc-muted">For anyone whose first response is ‘I have questions.’</p>
        </div>
        {MERCH.map((c) => (
          <div key={c.character} className="flex flex-col gap-3">
            <h3 className="uc-ui font-bold text-xl">{c.character}</h3>
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              {c.items.map((it) => (
                <figure key={it.kind} className="uc-card" style={{ padding: 0, overflow: "hidden" }}>
                  <img src={it.img} alt={`${c.character} ${it.kind.toLowerCase()}`} loading="lazy" width="800" height="800" className="w-full h-auto block" style={{ aspectRatio: "1 / 1", objectFit: "cover" }} />
                  <figcaption className="flex items-center justify-between gap-3 flex-wrap" style={{ padding: "1rem 1.25rem" }}>
                    <span className="flex flex-col">
                      <span className="uc-ui font-bold">{c.character} {it.kind}</span>
                      <span className="uc-muted text-sm">{it.price}</span>
                    </span>
                    {it.buy
                      ? <a href={it.buy} target="_blank" rel="noopener" className="uc-btn uc-btn-rust">Buy <span aria-hidden="true">→</span></a>
                      : <span className="uc-btn uc-btn-ghost" aria-disabled="true">Coming soon</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// The Room: Treena's open-source app where one human directs several AIs (Claude, Grok, Gemini, ChatGPT…) in one shared chat.
const ROOM_REPO = "https://github.com/treenamlynch-2026/the-room";
const ROOM_FEATURES = [
  ["Swap AIs in and out", "Claude, Grok, Gemini and ChatGPT are built in. Switch any of them on or off, rename them, or add another AI in Options, no code."],
  ["Spending limits", "Set a max reply length and a session budget for each AI, plus a total for the whole room. When an AI hits its limit, it stops and tells you why; the others keep working."],
  ["Route every message", "Send to one AI or all of them with @name or @all. Parallel replies never see each other until the next turn."],
  ["Cross-review", "One click asks another AI, or all the others, to review or implement a reply, optionally on its deeper model."],
  ["Project Brain", "Canon rules, Decisions and pinned files ride along on every call, with an authority order for conflicts."],
  ["Shared approvals", "The human and every AI can approve messages, log Decisions and add Canon. The human can remove anything."],
  ["Real files", "Text, images, PDFs and video (frames + transcript) go to every AI in the room."],
  ["Shared task list", "You and the AIs add and update tasks right in the chat. Nothing is deleted, only archived."],
  ["Handoffs", "Save a long chat as a reviewed handoff note so the next chat picks up where it stopped."],
  ["Cost you can see", "Chat-size and cost gauges per AI, a daily spend badge, and a pop-up that compares models by speed and price."],
  ["Yours, locally", "Runs on 127.0.0.1 with your own API keys. Conversations and keys stay on your machine."],
];
// Real screenshot of The Room. When the screen-recorded clip arrives, swap this figure to a muted, looping <video>.
const ROOM_SHOT_MAIN = "/media/the-room-main.webp";
const ROOM_SHOTS_OPTIONS = [
  ["/media/the-room-options-ais.webp", 816, 877, "The Room's Options screen, AIs in the room tab: Claude, Grok, Gemini and Iris, each with a name, company, everyday model, deep model and colour", "Options → AIs in the room"],
  ["/media/the-room-options-limits.webp", 826, 922, "The Room's Options screen, Limits tab: max reply length and session spending limit for each AI, plus a whole-room session limit", "Options → Limits"],
];

function TheRoom() {
  return (
    <section id="the-room" className="uc-iron scroll-mt-20" style={{ borderTop: "1px solid var(--color-line)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-2 gap-10 items-start">
        <div className="flex flex-col gap-4">
          <p className="uc-kicker">Open source · Free on GitHub</p>
          <h2 className="uc-display" style={{ fontSize: "clamp(2.2rem, 5vw, 3.25rem)" }}>The Room</h2>
          <p className="text-lg" style={{ color: "var(--color-text-2)" }}>
            One human, a room full of AIs, one conversation. I built The Room so I can direct Claude (Anthropic),
            Grok (xAI), Gemini (Google) and Iris (ChatGPT, OpenAI) at the same time, in one shared project, with one set of rules they all follow.
            Swapping an AI in or out takes a few clicks, and spending limits keep the bill in check.
            It's how I run my own builds: one AI builds, the others poke holes, and I decide.
          </p>
          <div className="flex flex-wrap gap-2">
            {["Next.js", "TypeScript", "SQLite", "Anthropic API", "xAI API", "Gemini API", "OpenAI API", "MIT license"].map((t) => <span key={t} className="uc-chip">{t}</span>)}
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button href={ROOM_REPO} variant="rust">Get it on GitHub <span aria-hidden="true">→</span></Button>
          </div>
          <p className="text-sm uc-muted">Independent project. Not affiliated with or endorsed by Anthropic, OpenAI, xAI or Google. Bring your own API keys.</p>
        </div>

        <div className="flex flex-col gap-6">
          <figure className="uc-card" style={{ padding: 0, overflow: "hidden" }}>
            <img src={ROOM_SHOT_MAIN} alt="The Room in split view: Claude, Grok, Gemini and Iris side by side, Gemini showing a clear API error, Project Brain canon on the right" loading="lazy" width="1720" height="1079"
              style={{ display: "block", width: "100%", height: "auto" }} />
            <figcaption className="text-xs uc-muted px-4 py-2">The real thing: four AIs in one room, split view. When an API call fails (here, Gemini), the room shows the provider's exact error instead of failing quietly.</figcaption>
          </figure>
          <div className="grid sm:grid-cols-2 gap-4">
            {ROOM_SHOTS_OPTIONS.map(([src, w, h, alt, cap]) => (
              <figure key={src} className="uc-card" style={{ padding: 0, overflow: "hidden" }}>
                <img src={src} alt={alt} loading="lazy" width={w} height={h} style={{ display: "block", width: "100%", height: "auto" }} />
                <figcaption className="text-xs uc-muted px-4 py-2">{cap}</figcaption>
              </figure>
            ))}
          </div>
          <ul className="grid sm:grid-cols-2 gap-5">
            {ROOM_FEATURES.map(([t, d]) => (
              <li key={t} className="flex flex-col gap-1">
                <strong className="uc-ui">{t}</strong>
                <span className="text-[15px] uc-muted">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// The Blackjack Butterfly Effect: free browser game, a self-contained page in public/games.
// Showcase: screenshots, each captioned with the skill it shows.
const BBE_URL = "/games/blackjack-butterfly-effect/";
const BBE_VIDEO_ID = "LI9nwMT95nE";
const BBE_VIDEO_TITLE = "What wins Blackjack No Bust, Gut, or Rulebook? Finally an app that answers that!";
const BBE_SHOTS = [
  {
    src: "/media/bbe-side-by-side.webp", w: 1200, h: 1078, wide: true,
    alt: "Your table shows a win with butterfly Hal waving; below it the No Bust and By the Book tables show their own bankrolls, hands and how many cards ahead of you they are in the deck",
    skill: "State & sync",
    text: "Three game engines run side by side from the same deck. The robots keep pace with the player hand for hand, never reveal a card early, and track exactly how far each table has drifted in the deck.",
  },
  {
    src: "/media/bbe-results.webp", w: 1200, h: 926, wide: true,
    alt: "Showdown results: three scorecards with final bankroll, wins, losses and naturals, and a bankroll race chart for all three players",
    skill: "Money math & data visualization",
    text: "Every hand reconciles to the cent: insurance, surrender, splits, doubles, 3:2 vs 6:5 payouts. A bankroll race chart and a hand-by-hand comparison show where the three players split apart.",
  },
  {
    src: "/media/bbe-lobby.webp", w: 1200, h: 794,
    alt: "The lobby: four casino tables with their house rules and house edge, plus a build-your-own table quiz",
    skill: "Domain rules engine",
    text: "Four real casino rule sets plus a build-your-own table. House-edge labels and the By the Book strategy were checked against published blackjack math.",
  },
  {
    src: "/media/bbe-cut.webp", w: 1200, h: 794,
    alt: "Inserting the plastic cut card: a slider over the shoe and two cut styles",
    skill: "Fair, repeatable randomness",
    text: "A cryptographically secure shuffle (crypto.getRandomValues with rejection sampling, no modulo bias). One locked deck order is copied to every player, and Re-Cut replays the exact same shoe.",
  },
  {
    src: "/media/bbe-help.webp", w: 1200, h: 794,
    alt: "A help pop-up explaining the flat bet in plain words",
    skill: "UX for first-timers",
    text: "34 plain-language help topics, one ? button on every rule, setting and score, so a new player never has to guess.",
  },
  {
    src: "/media/bbe-phone.webp", w: 780, h: 1688, tall: true,
    alt: "The game on a phone: dealer and player cards with Hal celebrating a win",
    skill: "Responsive UI",
    text: "The same game on a phone: tables stack, Hal resizes, nothing scrolls sideways.",
  },
];
const BBE_SKILLS = ["JavaScript", "Game rules engine", "Secure randomness", "Test automation (Node)", "Regression testing", "Data visualization", "Responsive UI", "UX writing", "Multi-AI development"];

function BlackjackButterfly() {
  return (
    <section id="blackjack-butterfly-effect" className="uc-iron-2 scroll-mt-20" style={{ borderTop: "1px solid var(--color-line)" }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 flex flex-col gap-10">
        <div className="grid lg:grid-cols-2 gap-8 items-end">
          <div className="flex flex-col gap-4">
            <p className="uc-kicker">Free browser game · Play now</p>
            <h2 className="uc-display" style={{ fontSize: "clamp(2.2rem, 5vw, 3.25rem)" }}>The Blackjack Butterfly Effect</h2>
            <p className="text-lg" style={{ color: "var(--color-text-2)" }}>
              Play a shoe of blackjack by gut while two robots play their own copies of the exact same deck beside you.
              One different choice and every card after it lands somewhere else. Who reaches the cut card ahead? Does By the Book hold up?
            </p>
            <div className="flex flex-wrap gap-2">
              {BBE_SKILLS.map((t) => <span key={t} className="uc-chip">{t}</span>)}
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button href={BBE_URL} variant="rust">Play it free <span aria-hidden="true">→</span></Button>
            </div>
            <p className="text-sm uc-muted">Just a game. No real money. No prizes.</p>
          </div>
          <div className="uc-card flex flex-col gap-3">
            <strong className="uc-ui text-lg">How I built and checked it</strong>
            <ul className="flex flex-col gap-2 text-[15px]" style={{ color: "var(--color-text-2)" }}>
              <li><strong className="uc-ui">Multi-AI build.</strong> Gemini wrote the first version, Iris (ChatGPT) reviewed the money math and drew Hal, and Claude repaired and tested it, all directed by me in <a href="#the-room" className="underline">The Room</a>.</li>
              <li><strong className="uc-ui">27 automated tests.</strong> Including 200 full shoes across every table and 3 custom rule sets, with every hand reconciled against the bankroll.</li>
              <li><strong className="uc-ui">Real-browser runs.</strong> Desktop and phone, zero console errors, zero outside network requests.</li>
            </ul>
          </div>
        </div>

        <figure className="uc-card flex flex-col gap-4 w-full max-w-4xl mx-auto" style={{ padding: "1rem" }}>
          <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", background: "#000", borderRadius: 6, overflow: "hidden" }}>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${BBE_VIDEO_ID}?rel=0`}
              title={BBE_VIDEO_TITLE}
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
            />
          </div>
          <figcaption className="flex flex-col gap-1 px-1">
            <span className="uc-kicker">My work · Promo video</span>
            <span className="text-[15px]" style={{ color: "var(--color-text-2)" }}>
              I wrote, directed and produced the launch video with AI video tools, starring Hal.{" "}
              <a href={`https://www.youtube.com/watch?v=${BBE_VIDEO_ID}`} target="_blank" rel="noopener noreferrer" className="underline">Watch on YouTube</a>
            </span>
          </figcaption>
        </figure>

        <div className="flex flex-col gap-3">
          <p className="uc-kicker">Screenshots · what each one shows</p>
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-3">
            {BBE_SHOTS.map((s) => (
              <figure key={s.src} className="uc-card" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                <a href={s.src} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size screenshot: ${s.skill}`}
                  style={{ background: "#04140d", display: "flex", justifyContent: "center", alignItems: "center", height: 150 }}>
                  <img src={s.src} alt={s.alt} loading="lazy" width={s.w} height={s.h}
                    style={{ display: "block", maxWidth: "100%", maxHeight: 150, width: "auto", height: "auto" }} />
                </a>
                <figcaption className="flex flex-col gap-1" style={{ padding: ".75rem .9rem" }}>
                  <span className="uc-kicker" style={{ fontSize: ".7rem" }}>{s.skill}</span>
                  <span className="text-[13px]" style={{ color: "var(--color-text-2)" }}>{s.text}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const METHOD = [
  ["Understand", "Start with the people, the workflow, and the problem worth solving."],
  ["Challenge", "Ask the awkward questions. Try the inputs nobody planned for."],
  ["Measure", "Define what working means, then check the result against it."],
  ["Trace", "Follow the logs and the data to find where things went sideways."],
  ["Retest", "Fix the problem, repeat the test, and check what else changed."],
  ["Report", "Explain what works, what needs attention, and what comes next."],
];

export default function Home() {
  // Rule: tagline text shows only when the hero image is missing/fails; the image carries the tagline.
  const [heroImgOk, setHeroImgOk] = useState(true);
  return (
    <Layout>
      {/* 1. Hero */}
      <section className="uc-iron">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col gap-5 order-2 lg:order-1">
            <h1 className={heroImgOk ? "sr-only" : "uc-display"} style={heroImgOk ? undefined : { fontSize: "clamp(2.5rem, 6vw, 4rem)" }}>
              It passed every test<br />
              <span style={{ color: "var(--color-steel)" }}>it wrote for itself.</span>
            </h1>
            <p className="text-lg" style={{ color: "var(--color-text-2)" }}>I’m Treena, a full-stack systems developer who builds apps, connects AI to real workflows, and tests what comes out. Available for freelance AI integration, automation, development, and support.</p>
            <div className="flex flex-wrap gap-3">
              <Button href="#work" variant="cream">See my work <span aria-hidden="true">→</span></Button>
              <Button to="/about" variant="ghost">Meet Treena</Button>
            </div>
          </div>
          {heroImgOk && <div className="order-1 lg:order-2 flex justify-center"><img onError={() => setHeroImgOk(false)} src="/images/unconvinced-logo-tagline.png" alt="Unconvinced. — It passed every test it wrote for itself." width="1000" height="515" className="w-full max-w-[440px] h-auto" /></div>}
        </div>
      </section>

      {/* 2. Strip */}
      <div className="uc-plate-band">
        <p className="max-w-6xl mx-auto px-4 sm:px-6 py-4 text-center uc-slab text-lg sm:text-2xl" style={{ color: "var(--color-cream)" }}>20+ years solving business problems. Still curious. Still checking the results.</p>
      </div>

      {/* 3. Apps */}
      <AppShowcase />

      <section className="uc-iron-2" style={{borderTop:"1px solid var(--color-line)"}}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="uc-display text-3xl mb-5">Create with Lemon, Biscuit &amp; Hal</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <a className="uc-card" href="/studio/"><h3 className="uc-display text-2xl">Free Glam Studio</h3><p className="uc-muted">Design nail art and makeup, save your looks and load face packs.</p><span className="uc-link">Open the studio</span></a>
            <a className="uc-card" href="/coloring/"><h3 className="uc-display text-2xl">Free Coloring Corner</h3><p className="uc-muted">Try coloring sample pages in your browser and download your artwork.</p><span className="uc-link">Start coloring</span></a>
            <a className="uc-card" href="https://shop.unconvinced.ai/collections/coloring-books"><h3 className="uc-display text-2xl">Printable Coloring Books</h3><p className="uc-muted">Shop downloadable coloring books and face packs to print or color digitally.</p><span className="uc-link">Shop coloring books</span></a>
          </div>
        </div>
      </section>

      {/* 3b. The Room */}
      <TheRoom />

      {/* 3c. The Blackjack Butterfly Effect */}
      <BlackjackButterfly />

      {/* 4. Method */}
      <section id="method" className="uc-iron-2 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <h2 className="uc-display" style={{ fontSize: "clamp(2rem, 4.5vw, 2.75rem)" }}>The Unconvinced. Method</h2>
          <p className="mt-2 text-lg" style={{ color: "var(--color-text-2)" }}>AI helps me build faster. Experience tells me where to look twice.</p>
          <ol className="mt-8 grid gap-7" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
            {METHOD.map(([t, description], i) => (
              <li key={t} className="flex flex-col gap-2">
                <span className="uc-step">{String(i + 1).padStart(2, "0")}</span>
                <strong className="uc-ui text-lg">{t}</strong>
                <span className="text-[15px] uc-muted">{description}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Resume */}
      <Resume />

      {/* 6. Hal merch — tabled Oct 28 2026; set SHOW_MERCH true to restore */}
      {SHOW_MERCH && <Merch />}

      {/* 7. About */}
      <section className="uc-iron-2" style={{ borderTop: "1px solid var(--color-line)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid gap-8" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          {[
            ["/about", "About Treena", "The developer behind the apps: practical experience, a curious mind, and a habit of asking why."],
          ].map(([to, t, description]) => (
            <div key={t} className="flex flex-col gap-2 items-start">
              <h3 className="uc-ui font-bold text-xl">{t}</h3>
              <p className="uc-muted">{description}</p>
              {to ? <Link to={to} className="uc-btn uc-btn-ghost mt-1">Open <span aria-hidden="true">→</span></Link>
                  : <span className="uc-btn uc-btn-ghost mt-1" aria-disabled="true">Coming soon</span>}
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
