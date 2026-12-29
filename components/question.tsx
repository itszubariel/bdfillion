import {
  type ComponentProps,
  type FormEvent,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { errorText } from "@/lib/api";
import { SECONDS } from "@/lib/game";
import { sounds } from "@/lib/sound";
import type { Note } from "@/lib/types";
import { AnswerKey } from "./answer-key";
import { BottomBar } from "./bottom-bar";
import { Button } from "./button";
import { QuestionCard } from "./question-card";

const LOW = 6;
const WARM_EVERY = 3000;

interface QuestionProps {
  cardRef: RefObject<HTMLDivElement | null>;
  card: Pick<
    ComponentProps<typeof QuestionCard>,
    "number" | "kind" | "prompt" | "scene"
  > & { answers?: Note[] };
  endsAt: number;
  gone: boolean;
  onAnswer: (text: string | null) => Promise<string | null>;
  onType: () => void;
}

export function Question({
  cardRef,
  card,
  endsAt,
  gone,
  onAnswer,
  onType,
}: QuestionProps) {
  const [left, setLeft] = useState(() =>
    Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)),
  );
  const lead = left - SECONDS;
  const input = useRef<HTMLInputElement>(null);
  const { answers, ...shown } = card;

  const fill = (name: string) => {
    if (!input.current) return;
    input.current.value = name;
    input.current.focus({ preventScroll: true });
  };

  const tick = useEffectEvent(() => {
    const next = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    if (next === left || gone) return;
    setLeft(next);
    if (next >= SECONDS) sounds.count(next - SECONDS);
    else if (next > 0 && next < LOW) sounds.tick();
  });

  useEffect(() => {
    const timer = setInterval(() => tick(), 60);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <QuestionCard ref={cardRef} gone={gone} {...shown} />
      {!gone && answers && <AnswerKey answers={answers} onPick={fill} />}
      {!gone && lead > 0 && (
        <div className="fixed inset-x-0 bottom-[14dvh] z-10 text-center">
          <p className="notch inline-block animate-rise bg-panel px-6 py-3 text-2xl">
            Hosting starts in{" "}
            <span
              key={lead}
              className="inline-block min-w-[1ch] animate-pop text-accent"
            >
              {lead}
            </span>
          </p>
        </div>
      )}
      {!gone && lead <= 0 && (
        <AnswerBar
          input={input}
          seconds={left}
          onAnswer={onAnswer}
          onType={onType}
        />
      )}
    </>
  );
}

function AnswerBar({
  input,
  seconds,
  onAnswer,
  onType,
}: {
  input: RefObject<HTMLInputElement | null>;
  seconds: number;
  onAnswer: QuestionProps["onAnswer"];
  onType: () => void;
}) {
  const [note, setNote] = useState({ text: "", attempt: 0 });
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const expired = useRef(false);
  const warmed = useRef(0);

  const warm = () => {
    if (Date.now() - warmed.current < WARM_EVERY) return;
    warmed.current = Date.now();
    onType();
  };

  const send = async (text: string | null) => {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    let message: string | null;
    try {
      message = await onAnswer(text);
    } catch (cause) {
      message = errorText(cause);
    }
    sending.current = false;
    setBusy(false);
    if (message === null) return;
    const shown = message;
    sounds.reject();
    setNote(({ attempt }) => ({ text: shown, attempt: attempt + 1 }));
    input.current?.select();
  };

  const expire = useEffectEvent(() => {
    if (seconds > 0 || expired.current || sending.current) return;
    expired.current = true;
    void send(null);
  });

  useEffect(() => input.current?.focus({ preventScroll: true }), [input]);
  useEffect(() => expire(), [seconds, busy]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void send(expired.current ? null : (input.current?.value ?? ""));
  };

  const low = seconds < LOW;
  const shake =
    note.attempt === 0
      ? ""
      : note.attempt % 2
        ? "animate-shake-odd"
        : "animate-shake-even";

  return (
    <BottomBar>
      <form onSubmit={submit}>
        <p
          id="note"
          key={note.attempt}
          role="status"
          className="mb-2 min-h-6 animate-rise text-center text-xl/6 text-coral on-scene"
        >
          {note.text}
        </p>
        <div className={`flex gap-2.5 sm:gap-3 ${shake}`}>
          <output
            aria-live="off"
            aria-label="Seconds left"
            className={`notch grid w-15 shrink-0 place-items-center text-4xl/none tabular-nums sm:w-18 ${low ? "bg-coral text-ink" : "bg-panel text-tier-1"}`}
          >
            <span
              key={low ? seconds : "calm"}
              className={low ? "animate-pop" : ""}
            >
              {seconds}
            </span>
          </output>
          <label className="flex min-w-0 flex-1 items-center border-4 border-panel-edge bg-field px-3 text-3xl focus-within:border-accent">
            <span className="text-coral">$</span>
            <input
              ref={input}
              type="text"
              onChange={warm}
              className="h-14 min-w-0 flex-1 pl-0.5 outline-none placeholder:text-mist/60"
              placeholder="type a function"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              maxLength={60}
              enterKeyHint="go"
              aria-label="Function name"
              aria-describedby="note"
            />
            <span className="text-mist">[]</span>
          </label>
          <Button
            type="submit"
            look="main"
            aria-disabled={busy}
            aria-label="Run"
          >
            {busy ? "..." : "Run"}
          </Button>
        </div>
        <div className="mt-2.5 flex items-center gap-4">
          <div className="h-2.5 flex-1 overflow-hidden bg-panel" aria-hidden>
            <div
              style={{ transform: `scaleX(${seconds / SECONDS})` }}
              className={`h-full origin-left transition-transform duration-1000 ease-linear ${low ? "bg-coral" : "bg-tier-1"}`}
            />
          </div>
          <button
            type="button"
            aria-disabled={busy}
            onClick={() => send(null)}
            className="cursor-pointer px-2 text-xl text-mist hover:text-foam focus-visible:outline-3 focus-visible:outline-foam"
          >
            Skip
          </button>
        </div>
      </form>
    </BottomBar>
  );
}
