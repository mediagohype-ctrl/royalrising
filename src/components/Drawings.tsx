"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { drawings, drawingsMore } from "@/lib/data";
import { openLightbox } from "@/lib/events";
import Img from "./ui/Img";

const all = [...drawings, ...drawingsMore];
const keys = all.map((d) => d.k);

export default function Drawings({ showAll = false }: { showAll?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [more, setMore] = useState(false);
  const expanded = showAll || more;
  const list = expanded ? all : drawings;

  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".draw__title",
          { x: () => Math.min(window.innerWidth * 0.25, 360), opacity: 0 },
          {
            x: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current!.querySelector(".draw__title"),
              start: "top 92%",
              end: "top 55%",
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );
      });
      return () => motion.revert();
    },
    { scope: root }
  );

  // cards rise in, staggered, whenever new ones are added
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".card:not(.is-in)").forEach((el, i) => {
        el.classList.add("is-in");
        gsap.from(el, {
          y: 80,
          opacity: 0,
          duration: 1.2,
          ease: "expo.out",
          delay: (i % 4) * 0.08,
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });
    },
    { scope: root, dependencies: [expanded] }
  );

  useEffect(() => {
    if (!more) return;
    const t = setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => clearTimeout(t);
  }, [more]);

  return (
    <section id="drawings" ref={root} className="draw">
      <h2 className="title draw__title">From the Drawing Board</h2>
      <p className="phone-section-note">Plans, site layouts and cutaways. Tap any drawing to enlarge it.</p>
      <div className="draw__grid">
        {list.map((d, i) => (
          <button key={d.k} className="card" aria-label={`View ${d.label}: ${d.title}`} onClick={(e) => openLightbox(keys, i, e.currentTarget)} data-cursor="View">
            <span className="card__label">{d.label}</span>
            <span className="card__title">
              {d.title} <span aria-hidden>↗</span>
            </span>
            <span className="card__img">
              <Img k={d.k} className="contain" sizes="(max-width: 560px) 100vw, (max-width: 1024px) 50vw, (max-width: 1366px) and (orientation: portrait) 50vw, (max-width: 1366px) and (pointer: coarse) 50vw, 25vw" watermark={false} />
            </span>
          </button>
        ))}
      </div>
      {!expanded && (
        <div className="more">
          <button className="more__btn more__btn--accent" onClick={() => setMore(true)} aria-label="View more drawings">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" focusable="false">
              <path d="M12 3v18M3 12h18" />
            </svg>
          </button>
          <span className="more__label">View more projects</span>
        </div>
      )}
    </section>
  );
}
