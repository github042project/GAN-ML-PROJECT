import { lazy, Suspense, useEffect, useState, type CSSProperties, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { homeChapters, homeContent, interfaceContent, navigation } from "./content/site";

const LearnPage = lazy(() => import("./pages/LearnPage"));
const PlaygroundPage = lazy(() => import("./pages/PlaygroundPage"));
const BuildPage = lazy(() => import("./pages/BuildPage"));
const NextPage = lazy(() => import("./pages/NextPage"));
const TeamPage = lazy(() => import("./pages/TeamPage"));

type GamePart = keyof typeof gameParts;

const gameParts = {
  noise: { label: homeChapters.noiseLabel, detail: homeChapters.noiseDetail },
  generator: { label: homeChapters.generatorLabel, detail: homeChapters.generatorDetail },
  fake: { label: homeChapters.fakeLabel, detail: homeChapters.fakeDetail },
  discriminator: {
    label: homeChapters.discriminatorLabel,
    detail: homeChapters.discriminatorDetail,
  },
  real: { label: homeChapters.realLabel, detail: homeChapters.realDetail },
  score: { label: homeChapters.scoreLabel, detail: homeChapters.scoreDetail },
  feedback: { label: homeChapters.feedbackLabel, detail: homeChapters.feedbackDetail },
} satisfies Record<string, { label: string; detail: string }>;

function GameDiagram() {
  const [selected, setSelected] = useState<GamePart>("generator");
  const selectWithKeyboard = (event: KeyboardEvent<SVGGElement>, part: GamePart) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelected(part);
    }
  };
  const partProps = (part: GamePart) => ({
    tabIndex: 0,
    role: "button" as const,
    "aria-label": `${gameParts[part].label}: ${gameParts[part].detail}`,
    "aria-pressed": selected === part,
    onMouseEnter: () => setSelected(part),
    onFocus: () => setSelected(part),
    onClick: () => setSelected(part),
    onKeyDown: (event: KeyboardEvent<SVGGElement>) => selectWithKeyboard(event, part),
  });

  return (
    <div className="game-diagram-wrap">
      <svg
        className="game-diagram"
        viewBox="0 0 860 310"
        role="group"
        aria-label={homeChapters.diagramLabel}
      >
        <defs>
          <marker id="arrowhead" markerWidth="9" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0 0L8 4L0 8" />
          </marker>
        </defs>
        <path className="diagram-flow" d="M93 153H180" markerEnd="url(#arrowhead)" />
        <path className="diagram-flow" d="M326 153H396" markerEnd="url(#arrowhead)" />
        <path className="diagram-flow" d="M480 153H542" markerEnd="url(#arrowhead)" />
        <path
          className="diagram-flow diagram-feedback"
          d="M690 127C745 30 425 24 253 91"
          markerEnd="url(#arrowhead)"
        />
        <path
          className="diagram-flow diagram-feedback"
          d="M690 183C740 278 395 294 250 219"
          markerEnd="url(#arrowhead)"
        />
        <text className="diagram-note" x="421" y="45">
          {homeChapters.generatorTag}
        </text>
        <text className="diagram-note" x="421" y="283">
          {homeChapters.discriminatorTag}
        </text>

        <g
          className={`diagram-part ${selected === "noise" ? "is-selected" : ""}`}
          {...partProps("noise")}
        >
          <circle className="noise-dot" cx="52" cy="153" r="34" />
          <text className="diagram-node-label" x="52" y="158">
            {homeChapters.noiseLabel}
          </text>
        </g>
        <g
          className={`diagram-part ${selected === "generator" ? "is-selected" : ""}`}
          {...partProps("generator")}
        >
          <rect className="diagram-generator" x="182" y="103" width="144" height="100" rx="4" />
          <text className="diagram-node-label" x="254" y="158">
            {homeChapters.generatorLabel}
          </text>
        </g>
        <g
          className={`diagram-part ${selected === "fake" ? "is-selected" : ""}`}
          {...partProps("fake")}
        >
          <rect className="diagram-fake" x="396" y="124" width="84" height="58" rx="7" />
          <text className="diagram-node-label" x="438" y="158">
            {homeChapters.fakeLabel}
          </text>
        </g>
        <g
          className={`diagram-part ${selected === "discriminator" ? "is-selected" : ""}`}
          {...partProps("discriminator")}
        >
          <rect className="diagram-discriminator" x="542" y="103" width="148" height="100" rx="4" />
          <text className="diagram-node-label" x="616" y="158">
            {homeChapters.discriminatorLabel}
          </text>
        </g>
        <g
          className={`diagram-part ${selected === "real" ? "is-selected" : ""}`}
          {...partProps("real")}
        >
          <circle className="diagram-real" cx="773" cy="224" r="34" />
          <text className="diagram-node-label" x="773" y="229">
            {homeChapters.realLabel}
          </text>
        </g>
        <g
          className={`diagram-part ${selected === "score" ? "is-selected" : ""}`}
          {...partProps("score")}
        >
          <rect className="diagram-score" x="713" y="92" width="122" height="42" rx="20" />
          <text className="diagram-score-label" x="774" y="118">
            {homeChapters.scoreLabel}
          </text>
        </g>
        <g
          className={`diagram-part ${selected === "feedback" ? "is-selected" : ""}`}
          {...partProps("feedback")}
        >
          <rect className="diagram-feedback-label" x="377" y="4" width="88" height="34" rx="17" />
          <text className="diagram-feedback-text" x="421" y="25">
            {homeChapters.feedbackLabel}
          </text>
        </g>
      </svg>
      <p className="diagram-hint">{homeChapters.gameHint}</p>
      <div className="diagram-explanation" aria-live="polite">
        <span className={`concept-swatch concept-${selected}`} aria-hidden="true" />
        <p>
          <strong>{gameParts[selected].label}.</strong> {gameParts[selected].detail}
        </p>
      </div>
    </div>
  );
}

function MoreHomeChapters() {
  const [readAloud, setReadAloud] = useState(false);
  const [equation, setEquation] = useState<string | null>(null);
  const [mathLoadFailed, setMathLoadFailed] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    import("katex")
      .then(({ default: katex }) => {
        if (!cancelled) {
          setEquation(
            katex.renderToString(homeChapters.mathEquation, {
              displayMode: true,
              throwOnError: false,
              output: "htmlAndMathml",
            }),
          );
        }
      })
      .catch(() => {
        if (!cancelled) setMathLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <motion.section
        className="chapter chapter-game"
        aria-labelledby="game-title"
        initial={reduceMotion ? false : { opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.36, ease: "easeOut" }}
      >
        <div className="game-heading">
          <p className="chapter-number">{homeChapters.gameLabel}</p>
          <h2 id="game-title">{homeChapters.gameTitle}</h2>
          <p>{homeChapters.gameIntro}</p>
        </div>
        <GameDiagram />
      </motion.section>

      <section className="chapter chapter-maths" aria-labelledby="maths-title">
        <div className="maths-heading">
          <p className="chapter-number">{homeChapters.mathLabel}</p>
          <h2 id="maths-title">{homeChapters.mathTitle}</h2>
        </div>
        <div className="maths-card">
          {equation && (
            <div
              className="maths-equation"
              role="img"
              aria-label={homeChapters.mathAlt}
              dangerouslySetInnerHTML={{ __html: equation }}
            />
          )}
          {!equation && !mathLoadFailed && (
            <p className="maths-equation" role="status">
              {homeChapters.mathLoading}
            </p>
          )}
          {mathLoadFailed && (
            <p className="math-load-error" role="alert">
              {homeChapters.mathLoadError}
            </p>
          )}
          <button
            aria-expanded={readAloud}
            className="read-aloud-button"
            onClick={() => setReadAloud((visible) => !visible)}
            type="button"
          >
            {readAloud ? homeChapters.hideReadAloud : homeChapters.readAloud}
          </button>
          {readAloud && <p className="plain-english">{homeChapters.plainEnglish}</p>}
          <span className="maths-citation">{homeChapters.citation}</span>
        </div>
      </section>

      <section className="chapter chapter-invitation" aria-labelledby="invitation-title">
        <div className="invitation-copy">
          <p className="chapter-number">{homeChapters.invitationLabel}</p>
          <h2 id="invitation-title">{homeChapters.invitationTitle}</h2>
          <p>{homeChapters.invitationText}</p>
        </div>
        <div className="invitation-links">
          <Link className="play-link play-link-tiny" to="/playground?demo=tiny">
            <span className="play-link-label">{homeChapters.tinyGanLink}</span>
            <span className="play-link-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
          <Link className="play-link play-link-digit" to="/playground?demo=digit">
            <span className="play-link-label">{homeChapters.digitLink}</span>
            <span className="play-link-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}

function Navigation() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        {interfaceContent.skipToContent}
      </a>
      <header className="site-header">
        <NavLink className="wordmark" to="/" aria-label={interfaceContent.homeLinkLabel}>
          <span className="wordmark-stamp" aria-hidden="true">
            2×
          </span>
          <span>
            <strong>{interfaceContent.brandName}</strong>
            <span className="wordmark-subtitle">{interfaceContent.brandTagline}</span>
          </span>
        </NavLink>
        <nav className="tab-nav" aria-label={interfaceContent.navigationLabel}>
          {navigation.map((item, index) => (
            <NavLink
              className={({ isActive }) => `nav-tab${isActive ? " is-active" : ""}`}
              end={item.path === "/"}
              key={item.path}
              style={{ "--tab-index": index } as CSSProperties}
              to={item.path}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
    </>
  );
}

function HomePage() {
  const reduceMotion = useReducedMotion();

  return (
    <main id="main-content">
      <section className="chapter chapter-hook" aria-labelledby="home-title">
        <div className="chapter-copy">
          <p className="eyebrow">{homeContent.eyebrow}</p>
          <p className="chapter-number">{homeContent.chapterOneLabel}</p>
          <motion.h1
            animate={
              reduceMotion ? { opacity: 1, y: 0, rotate: 0 } : { opacity: 1, y: 0, rotate: -1 }
            }
            initial={reduceMotion ? false : { opacity: 0, y: 18, rotate: -2 }}
            transition={{ duration: 0.38, ease: "easeOut" }}
            id="home-title"
          >
            {homeContent.title}
          </motion.h1>
          <p className="hero-subtitle">{homeContent.subtitle}</p>
          <a className="text-link" href="#the-question">
            <span>{homeContent.chapterTwoLabel}</span>
            <span className="hand-arrow" aria-hidden="true">
              ↘
            </span>
          </a>
        </div>

        <aside className="artifact" aria-label={interfaceContent.artworkLabel}>
          <div className="portrait" role="img" aria-label={interfaceContent.artworkAlt}>
            <span className="portrait-halo" />
            <span className="portrait-head" />
            <span className="portrait-neck" />
            <span className="portrait-shoulders" />
            <span className="portrait-scribble" aria-hidden="true" />
            <span className="portrait-caption">{interfaceContent.artworkFigure}</span>
          </div>
          <div className="artifact-note">
            <span className="tape" aria-hidden="true" />
            <p className="artifact-kicker">{homeContent.artFactLead}</p>
            <p>{homeContent.artFact}</p>
            <small>{homeContent.artFactNote}</small>
          </div>
          <span className="stamp">{interfaceContent.machineStamp}</span>
        </aside>
        <span className="margin-note" aria-hidden="true">
          A field guide / 01
        </span>
      </section>

      <section
        className="chapter chapter-question"
        id="the-question"
        aria-labelledby="question-title"
      >
        <div className="question-heading">
          <p className="chapter-number">{homeContent.chapterTwoLabel}</p>
          <h2 id="question-title">{homeContent.question}</h2>
          <svg className="underline-squiggle" viewBox="0 0 280 16" aria-hidden="true">
            <path d="M3 10C35 2 61 14 91 8s55-7 81 1 54 2 105-5" />
          </svg>
        </div>
        <div className="question-body">
          <p className="question-explanation">{homeContent.explanation}</p>
          <div className="formal-note">
            <span className="formal-label">{homeContent.formalLead}</span>
            <p className="formal-expression">{homeContent.formal}</p>
            <p className="formal-caption">{homeContent.formalNote}</p>
            <span className="citation">{homeContent.citation}</span>
          </div>
          <p className="margin-annotation">{homeContent.chapterTwoAside}</p>
        </div>
      </section>
      <MoreHomeChapters />
    </main>
  );
}

function ComingSoonPage() {
  const location = useLocation();
  const page = navigation.find((item) => item.path === location.pathname);
  const title = page?.label ?? interfaceContent.genericPageTitle;

  return (
    <main className="coming-soon" id="main-content">
      <p className="chapter-number">{homeContent.placeholderEyebrow}</p>
      <h1>{title}</h1>
      <p>{homeContent.placeholderMessage}</p>
      <NavLink className="button-link" to="/">
        {homeContent.backHome}
      </NavLink>
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  return (
    <div className="site-shell">
      <Navigation />
      <motion.div
        key={location.pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
      >
        <Routes>
          <Route element={<HomePage />} path="/" />
          <Route
            element={
              <Suspense
                fallback={
                  <p className="route-loading" role="status">
                    {interfaceContent.routeLoading}
                  </p>
                }
              >
                <LearnPage />
              </Suspense>
            }
            path="/learn"
          />
          <Route
            element={
              <Suspense
                fallback={
                  <p className="route-loading" role="status">
                    {interfaceContent.routeLoading}
                  </p>
                }
              >
                <PlaygroundPage />
              </Suspense>
            }
            path="/playground"
          />
          <Route
            element={
              <Suspense
                fallback={
                  <p className="route-loading" role="status">
                    {interfaceContent.routeLoading}
                  </p>
                }
              >
                <BuildPage />
              </Suspense>
            }
            path="/build"
          />
          <Route
            element={
              <Suspense
                fallback={
                  <p className="route-loading" role="status">
                    {interfaceContent.routeLoading}
                  </p>
                }
              >
                <NextPage />
              </Suspense>
            }
            path="/next"
          />
          <Route
            element={
              <Suspense
                fallback={
                  <p className="route-loading" role="status">
                    {interfaceContent.routeLoading}
                  </p>
                }
              >
                <TeamPage />
              </Suspense>
            }
            path="/team"
          />
          <Route element={<ComingSoonPage />} path="*" />
        </Routes>
      </motion.div>
      <footer className="site-footer">
        <span>{interfaceContent.footerContext}</span>
        <span>{interfaceContent.footerNote}</span>
      </footer>
    </div>
  );
}
