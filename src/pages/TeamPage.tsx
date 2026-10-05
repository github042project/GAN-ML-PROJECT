import { teamContent } from "../content/site";

export default function TeamPage() {
  return (
    <main id="main-content" className="team-page">
      <header className="team-intro" aria-labelledby="team-title">
        <p className="eyebrow">{teamContent.eyebrow}</p>
        <h1 id="team-title">{teamContent.title}</h1>
        <span className="team-doodle" aria-hidden="true">
          <svg viewBox="0 0 180 88">
            <path d="M8 44c18-31 42-31 53 0s28 34 41 0 31-33 43-4 19 28 28 6" />
          </svg>
        </span>
      </header>

      <section className="seminar-card" aria-labelledby="seminar-title">
        <p className="chapter-number">{teamContent.seminarLabel}</p>
        <h2 id="seminar-title">{teamContent.seminarTitle}</h2>
        <p className="seminar-topic">{teamContent.seminarTopic}</p>
        <p>{teamContent.seminarText}</p>
      </section>

      <section className="team-authors" aria-labelledby="authors-title">
        <p className="chapter-number">{teamContent.authorsLabel}</p>
        <h2 className="visually-hidden" id="authors-title">
          {teamContent.authorsLabel}
        </h2>
        <ol>
          {teamContent.authors.map((author, index) => (
            <li className={`author-note author-note-${index + 1}`} key={author}>
              <span aria-hidden="true" className="author-index">
                0{index + 1}
              </span>
              <h3>{author}</h3>
            </li>
          ))}
        </ol>
      </section>

      <figure className="team-quote">
        <blockquote>“{teamContent.quote}”</blockquote>
        <figcaption>{teamContent.closingLabel}</figcaption>
      </figure>
    </main>
  );
}
