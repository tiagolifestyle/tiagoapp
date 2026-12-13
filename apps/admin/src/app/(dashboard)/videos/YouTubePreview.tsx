"use client";

import { useEffect, useRef } from "react";

// Tipos mínimos da API do leitor do YouTube (https://developers.google.com/youtube/iframe_api_reference).
interface YTPlayer {
  getDuration(): number;
  getVideoData(): { title?: string } | undefined;
  mute(): void;
  unMute(): void;
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  destroy(): void;
}

interface YTPlayerOptions {
  videoId: string;
  host?: string;
  width?: string;
  height?: string;
  playerVars?: Record<string, number | string>;
  events?: {
    onReady?: (event: { target: YTPlayer }) => void;
    onStateChange?: (event: { data: number; target: YTPlayer }) => void;
    onError?: (event: { data: number }) => void;
  };
}

interface YTNamespace {
  Player: new (element: HTMLElement, options: YTPlayerOptions) => YTPlayer;
  PlayerState: { PLAYING: number };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        if (window.YT) resolve(window.YT);
      };
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    });
  }
  return apiPromise;
}

export interface YouTubeInfo {
  durationSeconds: number;
  title: string | null;
}

// Mensagem para os erros do leitor do YouTube.
export function youtubeErrorMessage(code: number): string {
  if (code === 100) return "Vídeo não encontrado ou privado. No YouTube, a visibilidade tem de ser «Não listado».";
  if (code === 101 || code === 150 || code === 153)
    return "Este vídeo não pode ser mostrado noutras apps. No YouTube Studio → Detalhes → Mostrar mais, ativa «Permitir incorporação».";
  return "Não foi possível carregar o vídeo. Confirma o link.";
}

// Pré-visualização do vídeo no formulário; também lê a duração e o título no YouTube.
export function YouTubePreview({
  videoId,
  onInfo,
  onError,
}: {
  videoId: string;
  onInfo: (info: YouTubeInfo) => void;
  onError: (code: number) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onInfo, onError });
  callbacks.current = { onInfo, onError };

  useEffect(() => {
    let cancelled = false;
    let player: YTPlayer | null = null;
    let probing = false;
    let reported = false;
    const timers: number[] = [];

    function report(target: YTPlayer): boolean {
      if (reported) return true;
      const duration = target.getDuration();
      if (!duration) return false;
      reported = true;
      callbacks.current.onInfo({ durationSeconds: Math.round(duration), title: target.getVideoData()?.title || null });
      return true;
    }

    loadYouTubeApi().then((YT) => {
      if (cancelled || !hostRef.current) return;
      const mount = document.createElement("div");
      hostRef.current.replaceChildren(mount);
      player = new YT.Player(mount, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: { rel: 0, playsinline: 1 },
        events: {
          onReady: ({ target }) => {
            if (report(target)) return;
            // Às vezes a duração só aparece quando o vídeo começa: toca sem som um instante e volta ao início.
            timers.push(
              window.setTimeout(() => {
                if (cancelled || report(target)) return;
                probing = true;
                target.mute();
                target.playVideo();
              }, 1200)
            );
          },
          onStateChange: ({ data, target }) => {
            if (data !== YT.PlayerState.PLAYING || !probing) return;
            probing = false;
            report(target);
            target.pauseVideo();
            target.seekTo(0, true);
            target.unMute();
          },
          onError: ({ data }) => callbacks.current.onError(data),
        },
      });
    });

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      player?.destroy();
    };
  }, [videoId]);

  return (
    <div
      ref={hostRef}
      className="aspect-video w-full overflow-hidden rounded-xl bg-black [&>iframe]:h-full [&>iframe]:w-full"
    />
  );
}
