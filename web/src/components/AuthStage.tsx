import { useEffect, useState } from 'react';
import { asset } from '../lib/asset';

const SLIDE_MS = 4800;

type SlideId = 'portrait' | 'student' | 'papers';

const SLIDES: { id: SlideId }[] = [
  { id: 'portrait' },
  { id: 'student' },
  { id: 'papers' },
];

/** Four-point light spark, used as a small bright-idea ornament. */
function Spark({ className }: { className: string }) {
  return (
    <svg className={`auth-spark ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 0c.62 6.9 4.48 10.76 12 12-7.52 1.24-11.38 5.1-12 12-.62-6.9-4.48-10.76-12-12C7.52 10.76 11.38 6.9 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Top half of the auth gate: the flat campaign blue (#004AAD — the portrait
 * poster ground) with a three-slide editorial deck: the hopeful portrait, the
 * student with her books, the past-question still life. Decor stays in the
 * poster's own vocabulary — tone discs, light burst, white stickers, ring arcs.
 */
interface AuthStageProps {
  /** `full` = the sign-in slide deck; `compact` = the onboarding header. */
  variant?: 'full' | 'compact';
}

export function AuthStage({ variant = 'full' }: AuthStageProps) {
  const [slide, setSlide] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (variant !== 'full' || reduced) return;
    const timer = window.setTimeout(() => setSlide((value) => (value + 1) % SLIDES.length), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [slide, reduced, variant]);

  if (variant === 'compact') {
    return (
      <div className="auth-stage auth-stage--compact">
        <span className="auth-burst auth-burst--compact" aria-hidden="true" />
        <Spark className="auth-spark--c" />
        <span className="auth-kicker">Welcome</span>
        <h1 className="auth-compact-title">One last step</h1>
      </div>
    );
  }

  return (
    <div className="auth-stage">
      <div className="auth-slides">
        {SLIDES.map((item, index) => {
          const active = index === slide;
          return (
            <div
              key={item.id}
              className={`auth-slide auth-slide--${item.id}`}
              data-active={active ? 'true' : 'false'}
              aria-hidden={!active}
            >
              {item.id === 'portrait' && (
                <>
                  <p className="auth-slide-wordmark">
                    KSBSA PRESIDENT
                    <br />
                    HOPEFUL &apos;27
                  </p>
                  <img
                    className="auth-slide-portrait"
                    src={asset('/images/vp-portrait.png')}
                    alt=""
                    draggable={false}
                  />
                </>
              )}

              {item.id === 'student' && (
                <>
                  <img
                    className="auth-logo"
                    src={asset('/images/ksb-logo-horizontal.png')}
                    alt=""
                    draggable={false}
                  />
                  <span className="auth-disc auth-disc--student" aria-hidden="true" />
                  <Spark className="auth-spark--a" />
                  <Spark className="auth-spark--b" />
                  <h2 className="auth-slide-title auth-slide-title--student">
                    ACCESS ALL
                    <br />
                    YOUR COURSE
                    <br />
                    MATERIALS IN
                    <br />
                    ONE PLACE!
                  </h2>
                  <img
                    className="auth-student"
                    src={asset('/images/auth-student.webp')}
                    alt=""
                    draggable={false}
                  />
                </>
              )}

              {item.id === 'papers' && (
                <>
                  <img
                    className="auth-logo"
                    src={asset('/images/ksb-logo-horizontal.png')}
                    alt=""
                    draggable={false}
                  />
                  <span className="auth-disc auth-disc--papers" aria-hidden="true" />
                  <span className="auth-rings auth-rings--papers" aria-hidden="true" />
                  <Spark className="auth-spark--d" />
                  <Spark className="auth-spark--e" />
                  <div className="auth-slide-head auth-slide-head--right">
                    <h2 className="auth-slide-title">
                      Every past
                      <br />
                      question
                    </h2>
                    <p className="auth-slide-sub">
                      sorted by course
                      <br />
                      and semester
                    </p>
                  </div>
                  <div className="auth-print auth-print--sheet">
                    <img src={asset('/images/auth-sheet.webp')} alt="" draggable={false} />
                  </div>
                  <div className="auth-print">
                    <img src={asset('/images/auth-papers.webp')} alt="" draggable={false} />
                  </div>
                  <span className="auth-seal" aria-hidden="true">
                    <b>Sem 1</b>
                    <span />
                    <b>Sem 2</b>
                  </span>
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="auth-dots" role="tablist" aria-label="Intro slides">
        {SLIDES.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={index === slide}
            aria-label={`Slide ${index + 1} of ${SLIDES.length}`}
            className="auth-dot"
            onClick={() => setSlide(index)}
          />
        ))}
      </div>
    </div>
  );
}
