"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const films = [
  {
    src: "/videos/showcase/elegance.mp4",
    mobileSrc: "/videos/showcase/elegance-mobile.mp4",
    poster: "/videos/showcase/elegance.webp",
  },
  {
    src: "/videos/showcase/from-foundation.mp4",
    mobileSrc: "/videos/showcase/from-foundation-mobile.mp4",
    poster: "/videos/showcase/from-foundation.webp",
  },
  {
    src: "/videos/showcase/luxury.mp4",
    mobileSrc: "/videos/showcase/luxury-mobile.mp4",
    poster: "/videos/showcase/luxury.webp",
  },
  {
    src: "/videos/showcase/film-4.mp4",
    mobileSrc: "/videos/showcase/film-4-mobile.mp4",
    poster: "/videos/showcase/film-4.webp",
  },
];

type NetworkInformation = {
  saveData?: boolean;
  effectiveType?: string;
};

const shouldUseMobileSource = () => {
  if (window.matchMedia("(max-width: 760px)").matches) return true;
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (connection?.saveData) return true;
  return (
    connection?.effectiveType === "slow-2g" ||
    connection?.effectiveType === "2g" ||
    connection?.effectiveType === "3g"
  );
};

export default function VideoShowcase() {
  const root = useRef<HTMLElement>(null);
  const [failed, setFailed] = useState<number[]>([]);
  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add("(min-width: 1367px) and (prefers-reduced-motion: no-preference), (min-width: 1025px) and (max-width: 1366px) and (orientation: landscape) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const section = root.current!;
      const cards = gsap.utils.toArray<HTMLElement>(".video-showcase__film", section);
      gsap.from(".video-showcase__title span", {
        yPercent: 115, rotate: 2, duration: 1.2, ease: "expo.out",
        scrollTrigger: { trigger: section, start: "top 80%", once: true },
      });
      // Lift each portrait from below, then settle at its full display size.
      gsap.set(cards, {
        scale: 0.88,
        y: () => window.innerHeight * 0.65,
        autoAlpha: 0,
        transformOrigin: "50% 100%",
      });
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${window.innerHeight * 1.5}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      timeline
        .to(cards, {
          y: 0, autoAlpha: 1, scale: 1,
          duration: 1.1, stagger: 0.14, ease: "power2.out",
        })
        .to({}, { duration: 0.4 });
    });
    motion.add("(max-width: 1024px) and (prefers-reduced-motion: no-preference), (max-width: 1366px) and (orientation: portrait) and (prefers-reduced-motion: no-preference), (max-width: 1366px) and (pointer: coarse) and (prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".video-showcase__film", root.current!).forEach((card) => {
        gsap.from(card, {
          y: 48, opacity: 0, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: card, start: "top 92%", once: true },
        });
      });
    });
    return () => motion.revert();
  }, { scope: root });
  useEffect(() => {
    const videos = Array.from(root.current!.querySelectorAll("video"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const useMobile = shouldUseMobileSource();
    const visible = new Set<HTMLVideoElement>();

    const attachSource = (video: HTMLVideoElement, preload: "metadata" | "auto") => {
      const nextSrc = video.dataset.src;
      if (!nextSrc || video.getAttribute("src") === nextSrc) {
        if (video.preload !== preload && preload === "auto") video.preload = "auto";
        return;
      }
      video.defaultMuted = true;
      video.muted = true;
      video.setAttribute("muted", "");
      video.preload = preload;
      video.src = nextSrc;
      video.load();
    };

    const sync = () => videos.forEach((video) => {
      video.controls = reduced.matches;
      if (!visible.has(video) || document.hidden || reduced.matches) {
        video.pause();
        return;
      }
      if (!video.getAttribute("src")) attachSource(video, "auto");
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.paused) {
        video.defaultMuted = true;
        video.muted = true;
        void video.play().catch((error: DOMException) => {
          // Leaving the viewport can interrupt play without a playback failure.
          if (error.name !== "AbortError") video.controls = true;
        });
      }
    });

    // Load the right variant shortly before each film enters the viewport.
    const preloadObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const video = entry.target as HTMLVideoElement;
        attachSource(video, reduced.matches ? "metadata" : "auto");
        preloadObserver.unobserve(video);
      });
    }, { rootMargin: useMobile ? "600px 0px" : "1200px 0px" });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting) visible.add(video);
        else visible.delete(video);
      });
      sync();
    });

    videos.forEach((video, index) => {
      const film = films[index];
      video.dataset.src = useMobile ? film.mobileSrc : film.src;
      observer.observe(video);
      preloadObserver.observe(video);
      video.addEventListener("loadeddata", sync);
      video.addEventListener("canplay", sync);
    });
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("pointerdown", sync, { passive: true });
    reduced.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      preloadObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("pointerdown", sync);
      reduced.removeEventListener("change", sync);
      videos.forEach((video) => {
        video.removeEventListener("loadeddata", sync);
        video.removeEventListener("canplay", sync);
        video.pause();
      });
    };
  }, []);

  return <section ref={root} className="video-showcase" aria-labelledby="video-showcase-title">
    <h2 id="video-showcase-title" className="video-showcase__title"><span>Spaces in motion.</span></h2>
    <div className="video-showcase__grid">
      {films.map((film, index) => <div className="video-showcase__film" key={film.src}>
        <video muted loop playsInline preload="none" width={540} height={960} poster={film.poster}
          aria-label={`Royal Rising film ${index + 1}`}
          onLoadedData={() => setFailed((previous) => previous.filter((item) => item !== index))}
          onError={() => setFailed((previous) => previous.includes(index) ? previous : [...previous, index])}>
          <a href={film.src}>Watch Royal Rising film {index + 1}</a>
        </video>
        {failed.includes(index) && <p className="video-showcase__error">Video unavailable. <a href={film.src}>Open the film directly</a>.</p>}
      </div>)}
    </div>
  </section>;
}
