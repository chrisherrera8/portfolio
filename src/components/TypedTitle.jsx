import React, { useEffect, useRef, useState } from 'react';

const CHAR_DELAY_MS = 30;
const START_DELAY_MS = 300;
// A title visible for less than this was only scrolled past, not seen.
const FLY_BY_MS = 200;

// A section heading that types itself out, letter by letter, the first time
// it scrolls into view. `parts` is a list of { text, highlight } chunks so the
// amber <span> styling is kept. Untyped letters are rendered but hidden, so the
// heading's size never changes while it types. `as` picks the heading tag
// (h2 by default).
const TypedTitle = ({ parts, as: Tag = 'h2', className = '' }) => {
  const ref = useRef(null);
  const total = parts.reduce((n, p) => n + p.text.length, 0);
  const [typed, setTyped] = useState(0);
  const [started, setStarted] = useState(false);
  const doneRef = useRef(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(total);
      setStarted(true);
      return undefined;
    }
    // Start typing when the title comes into view. If it only flashed past
    // (say, the page scrolled through it on the way to another section), start
    // over so it is seen typing the next time it appears. Once it has been on
    // screen for a moment, it keeps going and finishes, even off screen.
    let shownAt = null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (doneRef.current) {
          observer.disconnect();
        } else if (entry.isIntersecting) {
          if (shownAt === null) shownAt = performance.now();
          setStarted(true);
        } else if (shownAt !== null && performance.now() - shownAt < FLY_BY_MS) {
          shownAt = null;
          setStarted(false);
          setTyped(0);
        }
      },
      { rootMargin: '0px 0px -15% 0px' }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [total]);

  useEffect(() => {
    if (!started || typed >= total) return undefined;
    const timer = setTimeout(
      () => setTyped((n) => n + 1),
      typed === 0 ? START_DELAY_MS : CHAR_DELAY_MS
    );
    return () => clearTimeout(timer);
  }, [started, typed, total]);

  const done = typed >= total;
  doneRef.current = done;
  let index = 0;

  return (
    <Tag ref={ref} className={`typed-title ${className}`.trim()} aria-label={parts.map((p) => p.text).join('')}>
      {parts.map((part, p) => {
        const letters = [...part.text].map((ch) => {
          const i = index++;
          return (
            <React.Fragment key={i}>
              <span className={i < typed ? undefined : 'untyped'} aria-hidden="true">{ch}</span>
              {i === typed - 1 && started && <span className={`typed-caret${done ? ' done' : ''}`} aria-hidden="true" />}
            </React.Fragment>
          );
        });
        return part.highlight ? <span key={p} className="highlight">{letters}</span> : letters;
      })}
    </Tag>
  );
};

export default TypedTitle;
