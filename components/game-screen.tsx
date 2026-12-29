"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  errorText,
  nextQuestion,
  sendAnswer,
  startGame,
  warmGame,
} from "@/lib/api";
import { count, LINES_PER_POINT, ROUND, score, TIERS } from "@/lib/game";
import { sounds } from "@/lib/sound";
import type { GameView, HomeInfo, Mode, Pick } from "@/lib/types";
import { Home } from "./home";
import { Hud } from "./hud";
import { Question } from "./question";
import { Quit } from "./quit";
import { Result } from "./result";
import { Reveal } from "./reveal";
import { SoundToggle } from "./sound-toggle";
import { Stage, type StageHandle } from "./stage";
import { tierHex, tierList } from "./tier-style";
import { World } from "./world";

type Screen = "home" | "question" | "sinking" | "reveal" | "rising" | "result";

type Asked = Omit<NonNullable<GameView["question"]>, "remaining"> & {
  number: number;
  endsAt: number;
};

const depthOf = (picks: Pick[]) => score(picks) * LINES_PER_POINT;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface GameScreenProps {
  initialInfo: HomeInfo;
  day: number;
  size: { functions: number; questions: number };
}

export function GameScreen({ initialInfo, day, size }: GameScreenProps) {
  const [screen, setScreen] = useState<Screen>("home");
  const [leaving, setLeaving] = useState(false);
  const [info, setInfo] = useState(initialInfo);
  const [view, setView] = useState<GameView | null>(null);
  const [asked, setAsked] = useState<Asked>({
    number: 1,
    endsAt: 0,
    kind: "name",
    prompt: "",
    scene: null,
  });
  const [passed, setPassed] = useState(0);
  const [error, setError] = useState("");
  const loading = useRef(false);
  const run = useRef(0);
  const stage = useRef<StageHandle>(null);
  const depth = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLDivElement>(null);

  const showDepth = useCallback((value: number) => {
    const text = count(value);
    if (depth.current && depth.current.textContent !== text)
      depth.current.textContent = text;
  }, []);

  const go = (next: Screen) => {
    setLeaving(false);
    setError("");
    setScreen(next);
    scrollTo(0, 0);
  };

  const updateInfo = ({ mode, standing, picks }: GameView) => {
    if (mode === "daily")
      setInfo((old) => ({
        ...old,
        ...standing,
        status: picks.length >= ROUND ? "done" : "started",
      }));
  };

  const remember = (next: GameView) => {
    updateInfo(next);
    setView(next);
    if (next.question) {
      const { remaining, ...card } = next.question;
      setAsked({
        ...card,
        number: next.picks.length + 1,
        endsAt: Date.now() + remaining,
      });
    }
  };

  const load = async (
    request: () => Promise<{ view: GameView }>,
    pause: number,
  ) => {
    if (loading.current) return;
    loading.current = true;
    setLeaving(true);
    setError("");
    sounds.press();
    const fromHome = screen === "home";
    if (fromHome) stage.current?.launch();
    try {
      const [{ view: next }] = await Promise.all([request(), wait(pause)]);
      remember(next);
      setPassed(0);
      stage.current?.swim();
      go(next.question ? "question" : "result");
      void stage.current?.dive({ to: depthOf(next.picks) });
    } catch (cause) {
      if (fromHome) stage.current?.home();
      setLeaving(false);
      setError(errorText(cause));
    } finally {
      loading.current = false;
    }
  };

  const answer = async (text: string | null) => {
    if (!view) return null;
    const current = run.current;
    const result = await sendAnswer(view.id, asked.number, text);
    if ("message" in result) return result.message;
    const next = result.view;
    if (run.current !== current) {
      updateInfo(next);
      return null;
    }
    const pick = next.picks.at(-1);
    const startY = card.current
      ? card.current.getBoundingClientRect().bottom
      : undefined;
    remember(next);
    if (!next.reveal || !pick) {
      go(next.question ? "question" : "result");
      return null;
    }
    setPassed(0);
    go("sinking");
    const { name, tier } = pick;
    if (name === null || tier === null) {
      sounds.miss();
      stage.current?.sulk();
      void wait(450).then(() => {
        if (run.current === current) go("reveal");
      });
      return null;
    }
    sounds.drop();
    const start = depthOf(view.picks);
    void stage.current
      ?.dive({
        to: depthOf(next.picks),
        tag: name,
        color: tierHex[tier],
        startY,
        stops: tierList.map(
          (each) => start + TIERS[each].points * LINES_PER_POINT,
        ),
        onPass: (index) => {
          setPassed(index + 1);
          sounds.pass(index);
        },
      })
      .then(() => {
        if (run.current !== current) return;
        sounds.land(tier);
        go("reveal");
      });
    return null;
  };

  useEffect(() => {
    if (screen !== "sinking") return;
    const skip = () => stage.current?.finish();
    addEventListener("click", skip);
    return () => removeEventListener("click", skip);
  }, [screen]);

  const start = (mode: Mode) =>
    load(() => startGame(mode), screen === "home" ? 750 : 250);

  const showResult = async () => {
    setLeaving(true);
    sounds.press();
    await wait(250);
    go("result");
  };

  const surface = async () => {
    if (loading.current) return;
    loading.current = true;
    run.current++;
    if (screen === "result") setLeaving(true);
    else go("rising");
    sounds.press();
    stage.current?.swim();
    await stage.current?.dive({ to: 0 });
    stage.current?.home();
    sounds.crash();
    loading.current = false;
    go("home");
  };

  const sinking = screen === "sinking";
  const shown = view ? (sinking ? view.picks.slice(0, -1) : view.picks) : [];

  return (
    <>
      <Stage
        ref={stage}
        onDepth={showDepth}
        onCrash={sounds.crash}
        dim={(screen === "reveal" || screen === "result") && !leaving}
        behind={screen === "result"}
      >
        <World
          picks={view?.picks ?? []}
          playing={screen !== "home"}
          sinking={sinking}
          startDepth={depthOf(shown)}
          passed={passed}
        />
      </Stage>
      {screen !== "result" && (
        <SoundToggle corner={screen === "home" ? "bottom" : "top"} />
      )}
      {!view || screen === "home" ? (
        <Home
          info={info}
          size={size}
          day={day}
          leaving={leaving}
          error={error}
          onStart={start}
        />
      ) : (
        <>
          {screen !== "result" && <Hud depthRef={depth} picks={shown} />}
          {(screen === "question" || sinking || screen === "reveal") && (
            <Quit
              mode={view.mode}
              timed={screen === "question"}
              onQuit={surface}
            />
          )}
          <main
            className={`mx-auto w-[min(100%-1.5rem,38rem)] ${screen === "result" ? "py-6 sm:py-12" : "pt-[max(6.5rem,16dvh)] pb-44"}`}
          >
            <h1 className="sr-only">BDFillion</h1>
            {(screen === "question" || sinking) && (
              <Question
                key={`${view.id}-${asked.number}`}
                cardRef={card}
                card={asked}
                endsAt={asked.endsAt}
                gone={sinking}
                onAnswer={answer}
                onType={() => warmGame(view.id)}
              />
            )}
            {screen === "reveal" && view.reveal && (
              <Reveal
                reveal={view.reveal}
                picks={view.picks}
                leaving={leaving}
                error={error}
                onNext={() =>
                  view.picks.length >= ROUND
                    ? showResult()
                    : load(() => nextQuestion(view.id), 260)
                }
              />
            )}
            {screen === "result" && (
              <div className={leaving ? "animate-down-gone" : ""}>
                <Result
                  view={view}
                  error={error}
                  onPractice={() => start("practice")}
                  onHome={surface}
                />
              </div>
            )}
          </main>
        </>
      )}
    </>
  );
}
