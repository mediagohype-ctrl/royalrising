"use client";
import { useState, useEffect, useRef } from "react";
import Script from "next/script";

const VIDEO_ID = "xehSqxMv8fk";

type Player = {
  getDuration(): number;
  getCurrentTime(): number;
  getPlayerState(): number;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  playVideo(): void;
  mute(): void;
  destroy(): void;
};
type YouTubeAPI = {
  Player: new (element: HTMLIFrameElement, options: {
    events: {
      onReady(event: { target: Player }): void;
      onStateChange(event: { data: number; target: Player }): void;
      onAutoplayBlocked(): void;
      onError(): void;
    };
  }) => Player;
};

export default function HeroBannerVideo() {
  const [load, setLoad] = useState(false);
  const [visible, setVisible] = useState(false);
  const iframe = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoad(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!load) return;
    let player: Player | undefined;
    let ready = false;
    let restarting = false;
    let seeking = false;
    let playingSince = 0;
    let lastResumeAttempt = 0;
    let seekTimer: ReturnType<typeof setTimeout> | undefined;
    const hide = () => {
      playingSince = 0;
      setVisible(false);
    };
    const resume = () => {
      if (!ready || !player || document.hidden) return;
      lastResumeAttempt = Date.now();
      player.mute();
      player.playVideo();
    };
    const restore = () => {
      hide();
      resume();
    };
    const retryOnInteraction = () => {
      if (player && ready && player.getPlayerState() !== 1) resume();
    };
    document.addEventListener("visibilitychange", restore);
    window.addEventListener("pageshow", restore);
    window.addEventListener("focus", restore);
    // Some mobile browsers require a fresh gesture after suspending a tab.
    document.addEventListener("pointerdown", retryOnInteraction, { passive: true });
    document.addEventListener("keydown", retryOnInteraction);
    const restart = () => {
      if (restarting || !player) return;
      restarting = true;
      hide();
      // Keep the poster visible while seeking, covering the end screen/buffering.
      seekTimer = setTimeout(() => {
        seeking = true;
        player?.seekTo(0, true);
        resume();
      }, 600);
    };
    const timer = setInterval(() => {
      const api = (window as Window & { YT?: YouTubeAPI }).YT;
      if (!player && api?.Player && iframe.current) {
        player = new api.Player(iframe.current, {
          events: {
            onReady: ({ target }) => {
              ready = true;
              if (!document.hidden) {
                target.mute();
                target.playVideo();
              }
            },
            onStateChange: ({ data }) => {
              if (data !== 1) hide();
              if (data === 0) restart();
              if (data === 2 && !document.hidden) resume();
            },
            onAutoplayBlocked: hide,
            onError: hide,
          },
        });
      }
      if (!ready || !player) return;
      if (document.hidden) return;
      const time = player.getCurrentTime();
      const duration = player.getDuration();
      const state = player.getPlayerState();
      if (state !== 1) {
        hide();
        // Retry paused/unstarted playback without interrupting active buffering.
        if ((state === -1 || state === 2 || state === 5) && Date.now() - lastResumeAttempt > 1500) resume();
      }
      if (restarting) {
        if (seeking && time < 2 && state === 1) {
          restarting = false;
          seeking = false;
        }
      } else if (duration > 3 && time >= duration - 1.2) {
        restart();
      } else if (state === 1) {
        // Allow resume overlays to clear before fading the film back in.
        if (!playingSince) playingSince = Date.now();
        if (Date.now() - playingSince >= 800) setVisible(true);
      }
    }, 100);
    return () => {
      clearInterval(timer);
      clearTimeout(seekTimer);
      document.removeEventListener("visibilitychange", restore);
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("focus", restore);
      document.removeEventListener("pointerdown", retryOnInteraction);
      document.removeEventListener("keydown", retryOnInteraction);
      player?.destroy();
    };
  }, [load]);

  return (
    <div className="hero__youtube" aria-hidden="true">
      <Script src="https://www.youtube.com/iframe_api" strategy="afterInteractive" />
      {load && (
        <iframe
          ref={iframe}
          style={{ opacity: visible ? 1 : 0, transitionDuration: visible ? ".6s" : "0s" }}
          width="1920"
          height="1080"
          loading="eager"
          src={`https://www.youtube.com/embed/${VIDEO_ID}?enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}&autoplay=1&mute=1&loop=1&playlist=${VIDEO_ID}&controls=0&playsinline=1&rel=0&disablekb=1&iv_load_policy=3`}
          title="Royal Rising architecture and interiors film"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          tabIndex={-1}
        />
      )}
    </div>
  );
}
