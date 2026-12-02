import { useEffect, useState } from 'react';

// Which section the viewport is "on": the last section whose top edge has
// scrolled past this fraction of the viewport height.
const ACTIVATION_LINE = 0.4;

export default function useActiveSection(sectionIds) {
  const [active, setActive] = useState(sectionIds[0]);
  const key = sectionIds.join(',');

  useEffect(() => {
    let frame = null;

    const update = () => {
      frame = null;
      const line = window.innerHeight * ACTIVATION_LINE;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

      let current = sectionIds[0];
      if (atBottom) {
        // The last section may be too short to ever reach the line.
        current = sectionIds[sectionIds.length - 1];
      } else {
        for (const id of sectionIds) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= line) current = id;
        }
      }
      setActive(current);
    };

    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return [active, setActive];
}
