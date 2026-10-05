import { Link } from "react-router-dom";
import { nextContent } from "../content/site";

export default function NextPage() {
  return (
    <main id="main-content" className="next-page">
      <header className="next-intro" aria-labelledby="next-title">
        <p className="eyebrow">{nextContent.eyebrow}</p>
        <h1 id="next-title">{nextContent.title}</h1>
        <p>{nextContent.intro}</p>
        <span className="next-stamp" aria-hidden="true">
          {nextContent.stamp}
        </span>
      </header>

      <section className="next-card-grid" aria-label={nextContent.title}>
        {nextContent.cards.map((card) => (
          <article className={`next-card next-card-${card.tone}`} key={card.number}>
            <div className="next-card-meta">
              <span className="next-card-number">{card.number}</span>
              <span className="next-card-status">{card.status}</span>
            </div>
            <h2>{card.title}</h2>
            <p>{card.description}</p>
            {card.href && card.action && (
              <Link className="text-link next-card-link" to={card.href}>
                <span>{card.action}</span>
                <span aria-hidden="true" className="hand-arrow">
                  ↗
                </span>
              </Link>
            )}
          </article>
        ))}
      </section>

      <aside className="responsible-note" aria-labelledby="responsible-title">
        <span className="responsible-seal" aria-hidden="true">
          {nextContent.responsibleIndex}
        </span>
        <div>
          <p className="chapter-number">{nextContent.responsibleLabel}</p>
          <h2 id="responsible-title">{nextContent.responsibleTitle}</h2>
          <p>{nextContent.responsibleText}</p>
        </div>
      </aside>

      <p className="next-closing">{nextContent.closing}</p>
    </main>
  );
}
