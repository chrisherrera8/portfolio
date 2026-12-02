import { useEffect, useState } from 'react';
import { SECTION_IDS } from '../sections';

// Which section the viewport is "on": the last section whose top edge has
// scrolled past this fraction of the viewport height.
const ACTIVATION_LINE = 0.4;

export default function useActiveSection() {
  const [active, setActive] = useState(SECTION_IDS[0]);

  useEffect(() => {
    let frame = null;

    const update = () => {
      frame = null;
      const line = window.innerHeight * ACTIVATION_LINE;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

      let current = SECTION_IDS[0];
      if (atBottom) {
        // The last section may be too short to ever reach the line.
        current = SECTION_IDS[SECTION_IDS.length - 1];
      } else {
        for (const id of SECTION_IDS) {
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
  }, []);

  return [active, setActive];
}
