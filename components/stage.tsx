"use client";

import {
  type ReactNode,
  type RefObject,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { type Dive, FallScene } from "@/lib/scene/scene";

export interface StageHandle {
  dive: (dive: Dive) => Promise<void>;
  finish: () => void;
  home: () => void;
  launch: () => void;
  swim: () => void;
  sulk: () => void;
}

interface StageProps {
  ref: RefObject<StageHandle | null>;
  onDepth: (depth: number) => void;
  onCrash: () => void;
  dim: boolean;
  behind: boolean;
  children: ReactNode;
}

export function Stage({
  ref,
  onDepth,
  onCrash,
  dim,
  behind,
  children,
}: StageProps) {
  const stage = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLCanvasElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const bot = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const scene = useRef<FallScene | null>(null);

  useEffect(() => {
    const current = new FallScene(
      {
        stage: stage.current!,
        art: art.current!,
        world: world.current!,
        bot: bot.current!,
        face: face.current!,
        glow: glow.current!,
        tag: tag.current!,
        label: label.current!,
      },
      onDepth,
      onCrash,
    );
    scene.current = current;
    return () => {
      current.dispose();
      scene.current = null;
    };
  }, [onDepth, onCrash]);

  useImperativeHandle(
    ref,
    () => ({
      dive: async (dive) => scene.current?.dive(dive),
      finish: () => scene.current?.finish(),
      home: () => scene.current?.home(),
      launch: () => scene.current?.launch(),
      swim: () => scene.current?.swim(),
      sulk: () => scene.current?.sulk(),
    }),
    [],
  );

  return (
    <div aria-hidden>
      <div ref={stage} className="fixed inset-0 -z-10 h-lvh overflow-hidden">
        <canvas
          ref={art}
          className="absolute top-0 left-0 will-change-transform [image-rendering:pixelated]"
        />
        <div
          ref={world}
          className="absolute inset-x-0 top-0 will-change-transform"
        >
          {children}
        </div>
        <div
          className={`absolute inset-0 bg-ink transition-opacity duration-700 ${dim ? "opacity-75" : "opacity-0"}`}
        />
      </div>
      <div
        className={`pointer-events-none fixed inset-0 h-lvh overflow-hidden ${behind ? "-z-10" : "z-20"}`}
      >
        <div ref={bot} className="absolute top-0 left-0 will-change-transform">
          <div
            ref={glow}
            className="absolute -top-28 -left-28 size-56 rounded-full bg-[radial-gradient(circle,rgb(190_160_255/.3)_0_34%,rgb(190_160_255/.14)_34%_64%,rgb(190_160_255/.07)_64%)] opacity-0"
          />
          <canvas
            ref={face}
            width={14}
            height={14}
            className="absolute -top-[21px] -left-[21px] size-[42px] [image-rendering:pixelated]"
          />
        </div>
        <div
          ref={tag}
          className="invisible absolute top-0 left-0 w-max border-4 border-ink bg-accent px-4 py-1.5 text-[min(2.4rem,calc((100vw-4.5rem)/(var(--length,10)*0.47)))]/none text-ink will-change-transform"
        >
          <span className="text-[#a3146b]">$</span>
          <span ref={label} />
          <span className="text-[#5a30ad]">[]</span>
        </div>
      </div>
    </div>
  );
}
