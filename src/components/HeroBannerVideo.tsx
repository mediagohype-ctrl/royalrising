"use client";
import { useState, useEffect } from "react";

const VIDEO_ID = "xehSqxMv8fk";

export default function HeroBannerVideo() {
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const id = requestIdleCallback?.(() => setLoad(true)) ?? setTimeout(() => setLoad(true), 1500);
    return () => {
      if (typeof id === "number" && "cancelIdleCallback" in window) cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, []);

  return (
    <div className="hero__youtube" aria-hidden="true">
      {load && (
        <iframe
          width="1920"
          height="1080"
          loading="eager"
          src={`https://www.youtube.com/embed/${VIDEO_ID}?autoplay=1&mute=1&loop=1&playlist=${VIDEO_ID}&controls=0&playsinline=1&rel=0&disablekb=1&iv_load_policy=3`}
          title="Royal Rising architecture and interiors film"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          tabIndex={-1}
        />
      )}
    </div>
  );
}
