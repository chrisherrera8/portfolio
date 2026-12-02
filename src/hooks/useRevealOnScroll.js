import { useEffect } from 'react';
import { SECTION_IDS } from '../sections';

// Drives the CSS entrance animation. A section gets `in-view` when it scrolls
// into view, and loses it once it is fully off screen, so the animation
// replays every time the section comes back. `from-above` records that the
// section left through the top of the viewport, so it slides down (instead of
// up) when you scroll back up to it.
export default function useRevealOnScroll() {
  useEffect(() => {
    // Reveal once the section's top is 15% up from the bottom of the viewport
    // (or, scrolling up, as soon as its bottom edge appears at the top). A
    // margin rather than a threshold ratio, so very tall sections still trigger.
    const revealer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) entry.target.classList.add('in-view');
        }
      },
      { rootMargin: '0px 0px -15% 0px' }
    );

    // Reset only when the section is completely off screen, so content never
    // fades out while you can still see it.
    const resetter = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          const leftAbove = entry.boundingClientRect.top < 0;
          entry.target.classList.remove('in-view');
          entry.target.classList.toggle('from-above', leftAbove);
        }
      }
    });

    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean);
    for (const el of sections) {
      revealer.observe(el);
      resetter.observe(el);
    }
    return () => {
      revealer.disconnect();
      resetter.disconnect();
    };
  }, []);
}
