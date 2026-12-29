import type { RefObject } from "react";
import type { Kind, Scene } from "@/lib/types";
import { BOT } from "@/lib/scene/sprites";
import { PixelArt } from "./pixel-art";

const stripes: Record<Kind, string> = {
  chat: "border-tier-1",
  code: "border-accent",
  wiki: "border-tier-2",
  name: "border-tier-3",
};
const people = [
  "#ff7ad1",
  "#57f287",
  "#ffd75e",
  "#7d9bff",
  "#ff9d5c",
  "#5ce1e6",
];

function Message({ from = "someone", text }: Scene) {
  const color =
    people[
      [...from].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) %
        people.length
    ]!;
  return (
    <div className="mt-3 bg-field">
      <p className="border-b-2 border-foam/10 px-3 py-1 text-lg/5 text-mist">
        # general
      </p>
      <div className="flex gap-3 p-3">
        <span
          style={{ backgroundColor: color }}
          className="grid size-11 shrink-0 place-items-center"
        >
          <PixelArt
            rows={BOT}
            colors={{
              k: "#130f1c",
              y: "#ffffff",
              o: "#dcd3ee",
              t: "#130f1c",
              w: color,
              p: "#130f1c",
            }}
            className="size-8"
          />
        </span>
        <p className="min-w-0 text-2xl/6 whitespace-pre-line">
          <span style={{ color }} className="block text-xl/5">
            {from}
          </span>
          {text}
        </p>
      </div>
    </div>
  );
}

function Snippet({ text }: Scene) {
  return (
    <pre className="mt-3 overflow-hidden bg-field py-2.5 pr-3 font-sans text-xl/7 sm:text-2xl/8">
      {text.split("\n").map((line, i) => (
        <span key={i} className="flex">
          <span className="w-10 shrink-0 pr-3 text-right text-mist/60">
            {i + 1}
          </span>
          <span className="min-w-0 wrap-anywhere whitespace-pre-wrap">
            {line.split(/(____|\$\w+|[[\];])/).map((part, k) => {
              if (part === "____")
                return (
                  <span
                    key={k}
                    className="mx-0.5 inline-block w-20 animate-pulse bg-accent text-center text-ink"
                  >
                    $?
                  </span>
                );
              if (part.startsWith("$"))
                return (
                  <span key={k} className="text-tier-3">
                    {part}
                  </span>
                );
              return (
                <span
                  key={k}
                  className={/^[[\];]$/.test(part) ? "text-accent" : ""}
                >
                  {part}
                </span>
              );
            })}
          </span>
        </span>
      ))}
    </pre>
  );
}

interface QuestionCardProps {
  ref: RefObject<HTMLDivElement | null>;
  number: number;
  kind: Kind;
  prompt: string;
  scene: Scene | null;
  gone: boolean;
}

export function QuestionCard({
  ref,
  number,
  kind,
  prompt,
  scene,
  gone,
}: QuestionCardProps) {
  return (
    <div ref={ref} className={gone ? "animate-card-gone" : "animate-card-in"}>
      <div className="notch bg-panel-edge p-1">
        <div
          className={`notch border-l-12 bg-panel px-4 py-4 sm:px-7 sm:py-6 ${stripes[kind]}`}
        >
          <p className="text-mist">{`Question ${number}`}</p>
          {scene && kind === "chat" && <Message {...scene} />}
          {scene && kind === "code" && <Snippet {...scene} />}
          <h2
            className={`text-balance ${scene ? "mt-3 text-3xl/7 sm:text-4xl/8" : "mt-1.5 text-prompt"}`}
          >
            {prompt}
          </h2>
        </div>
      </div>
    </div>
  );
}
