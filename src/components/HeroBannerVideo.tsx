"use client";

import { useEffect, useRef, useState } from "react";

const VIDEO_ID = "xehSqxMv8fk";

export default function HeroBannerVideo() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const onLoad = () => setLoaded(true);
    iframe.addEventListener("load", onLoad);
    return () => iframe.removeEventListener("load", onLoad);
  }, []);

  return (
    <div className="hero__youtube" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="hero__yt-poster"
        src="/images/hero-video-poster.webp"
        alt=""
        loading="eager"
        fetchPriority="high"
        style={{ opacity: loaded ? 0 : 1 }}
      />
      <iframe
        ref={iframeRef}
        width="1920"
        height="1080"
        loading="eager"
        src={`https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&mute=1&loop=1&playlist=${VIDEO_ID}&controls=0&playsinline=1&rel=0&disablekb=1&iv_load_policy=3&modestbranding=1`}
        title="Royal Rising architecture and interiors film"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        tabIndex={-1}
      />
    </div>
  );
}
