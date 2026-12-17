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
    let seekTimer: ReturnType<typeof setTimeout> | undefined;
    const restart = () => {
      if (restarting || !player) return;
      restarting = true;
      setVisible(false);
      // Let the poster fade in before seeking, covering the end screen/buffering.
      seekTimer = setTimeout(() => {
        player?.seekTo(0, true);
        player?.playVideo();
      }, 600);
    };
    const timer = setInterval(() => {
      const api = (window as Window & { YT?: YouTubeAPI }).YT;
      if (!player && api?.Player && iframe.current) {
        player = new api.Player(iframe.current, {
          events: {
            onReady: ({ target }) => {
              ready = true;
              target.mute();
              target.playVideo();
            },
            onStateChange: ({ data }) => {
              if (data === 0) restart();
            },
          },
        });
      }
      if (!ready || !player) return;
      const time = player.getCurrentTime();
      const duration = player.getDuration();
      if (restarting) {
        if (time < 2 && player.getPlayerState() === 1) {
          restarting = false;
          setVisible(true);
        }
      } else if (duration > 3 && time >= duration - 1.2) {
        restart();
      } else if (player.getPlayerState() === 1) {
        setVisible(true);
      }
    }, 100);
    return () => {
      clearInterval(timer);
      clearTimeout(seekTimer);
      player?.destroy();
    };
  }, [load]);

  return (
    <div className="hero__youtube" aria-hidden="true">
      <Script src="https://www.youtube.com/iframe_api" strategy="afterInteractive" />
      {load && (
        <iframe
          ref={iframe}
          style={{ opacity: visible ? 1 : 0 }}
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
