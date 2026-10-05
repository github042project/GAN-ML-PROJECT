import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { learnContent } from "../content/site";

export default function LearnPage() {
  const [openMilestone, setOpenMilestone] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();

  return (
    <main id="main-content" className="learn-page">
      <section className="learn-intro" aria-labelledby="learn-title">
        <p className="eyebrow">{learnContent.eyebrow}</p>
        <h1 id="learn-title">{learnContent.title}</h1>
        <p className="learn-intro-copy">{learnContent.intro}</p>
        <span className="learn-mark" aria-hidden="true">
          {learnContent.learnMark}
        </span>
      </section>

      <section className="learn-objectives" aria-labelledby="objective-title">
        <div className="learn-section-heading">
          <p className="chapter-number">{learnContent.objectiveLabel}</p>
          <h2 id="objective-title">{learnContent.objectiveTitle}</h2>
        </div>
        <div className="objective-grid">
          {learnContent.objectives.map((objective, index) => (
            <motion.article
              className={`objective-note objective-note-${index + 1}`}
              key={objective.title}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.3, delay: index * 0.06, ease: "easeOut" }}
            >
              <span className="objective-index">{objective.number}</span>
              <h3>{objective.title}</h3>
              <p>{objective.description}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="learn-why" aria-labelledby="why-title">
        <div className="learn-section-heading why-heading">
          <p className="chapter-number">{learnContent.whyLabel}</p>
          <h2 id="why-title">{learnContent.whyTitle}</h2>
        </div>
        <div className="why-list">
          {learnContent.whyItems.map((item) => (
            <article className="why-note" key={item.title}>
              <span className="why-index">{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="learn-timeline" aria-labelledby="timeline-title">
        <div className="timeline-heading">
          <p className="chapter-number">{learnContent.timelineLabel}</p>
          <h2 id="timeline-title">{learnContent.timelineTitle}</h2>
          <p>{learnContent.timelineHint}</p>
        </div>
        <div className="timeline-scroll" tabIndex={0} aria-label={learnContent.timelineTitle}>
          <div className="timeline-track">
            {learnContent.timeline.map((milestone, index) => {
              const isOpen = openMilestone === index;
              return (
                <article
                  className={`timeline-entry${isOpen ? " is-open" : ""}`}
                  key={milestone.year}
                >
                  <span className="timeline-dot" aria-hidden="true" />
                  <span className="timeline-year">{milestone.year}</span>
                  <button
                    aria-expanded={isOpen}
                    className="timeline-toggle"
                    onClick={() => setOpenMilestone(isOpen ? null : index)}
                    type="button"
                  >
                    <span>{milestone.title}</span>
                    <span className="timeline-toggle-mark" aria-hidden="true">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && <p className="timeline-detail">{milestone.detail}</p>}
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
