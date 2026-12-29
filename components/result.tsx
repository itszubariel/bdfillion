import { useState } from "react";
import {
  count,
  LINES_PER_POINT,
  score,
  shareText,
  TIERS,
  untilTomorrow,
  verdict,
} from "@/lib/game";
import type { GameView, Note, Pick, Review, Standing } from "@/lib/types";
import { Button } from "./button";
import { Panel } from "./panel";
import { TierIcon } from "./tier-icon";
import { tierFill, tierList, tierText } from "./tier-style";

const wikiPage = (name: string) =>
  `https://wiki.botdesignerdiscord.com/bdscript/${name}.html`;

interface ResultProps {
  view: GameView;
  error: string;
  onPractice: () => void;
  onHome: () => void;
}

export function Result({
  view: { mode, day, picks, review, standing },
  error,
  onPractice,
  onHome,
}: ResultProps) {
  const [status, setStatus] = useState("");
  const [wait] = useState(untilTomorrow);
  const total = score(picks);
  const daily = mode === "daily";

  const share = async () => {
    const text = shareText(day, picks);
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied. Paste it in Discord.");
    } catch {
      setStatus(text);
    }
  };

  return (
    <Panel>
      <p className="text-mist">
        {daily ? `Daily run #${day + 1}` : "Practice run"}
      </p>
      <h2 className="text-big text-accent">{`${total} points`}</h2>
      <p className="mt-3 text-2xl/6">{`You reached line ${count(total * LINES_PER_POINT)}. ${verdict(total)}`}</p>
      {standing && <Standings {...standing} />}
      <div className="mt-6 grid gap-3">
        {daily && (
          <Button look="main" onClick={share}>
            Copy result
          </Button>
        )}
        <p
          role="status"
          className="text-center whitespace-pre-line text-accent empty:hidden"
        >
          {status}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Button look={daily ? "plain" : "main"} onClick={onPractice}>
            {daily ? "Practice" : "Play again"}
          </Button>
          <Button onClick={onHome}>Home</Button>
        </div>
      </div>
      <p role="alert" className="mt-3 text-coral empty:hidden">
        {error}
      </p>
      {daily && (
        <p className="mt-4 text-center text-mist">{`Next daily run in ${wait}`}</p>
      )}
      {review && (
        <>
          <h3 className="mt-8 text-4xl/8">Your answers</h3>
          <p className="mt-1 text-mist">
            Tap a question to see every answer and its points.
          </p>
          <ol className="mt-4 grid gap-3">
            {review.map((item, i) => (
              <ReviewRow key={i} pick={picks[i]!} {...item} />
            ))}
          </ol>
        </>
      )}
    </Panel>
  );
}

function Standings({ streak, best, played, players, beaten }: Standing) {
  return (
    <>
      <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
        {[
          ["Day streak", streak],
          ["Best score", best],
          ["Runs played", played],
        ].map(([label, value]) => (
          <div
            key={label}
            className="flex flex-col-reverse bg-field px-2 py-2.5"
          >
            <dt className="text-lg/5 text-mist">{label}</dt>
            <dd className="text-4xl/8 tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {players > 1 && (
        <p className="mt-3 text-center">{`${players - 1} other ${players === 2 ? "player has" : "players have"} finished today. You beat ${beaten}.`}</p>
      )}
    </>
  );
}

function Explain({ name, description, wiki }: Note) {
  return (
    <div>
      <dt className="wrap-anywhere text-accent">{`$${name}`}</dt>
      <dd>
        {description}
        {wiki && (
          <a
            href={wikiPage(name)}
            target="_blank"
            rel="noreferrer"
            aria-label={`$${name} on the wiki`}
            className="mt-1 block w-fit py-0.5 text-tier-1 underline underline-offset-3 hover:text-foam focus-visible:outline-3 focus-visible:outline-foam"
          >
            Open the wiki page
          </a>
        )}
      </dd>
    </div>
  );
}

function ReviewRow({
  pick: { name, tier, points },
  prompt,
  own,
  better,
  answers,
}: Review & { pick: Pick }) {
  return (
    <li className="relative bg-field">
      <span
        className={`absolute inset-y-0 left-0 w-1.5 ${tier === null ? "bg-coral" : tierFill[tier]}`}
      />
      <details className="group">
        <summary className="cursor-pointer list-none py-3 pr-4 pl-5 hover:bg-foam/5 focus-visible:outline-3 focus-visible:outline-foam [&::-webkit-details-marker]:hidden">
          <span className="flex justify-between gap-3 text-mist">
            {prompt}
            <svg
              viewBox="0 0 7 4"
              className="mt-1.5 h-2 shrink-0 group-open:rotate-180"
              shapeRendering="crispEdges"
              fill="currentColor"
              aria-hidden
            >
              <path d="M0 0h1v1H0zM1 1h1v1H1zM2 2h1v1H2zM3 3h1v1H3zM4 2h1v1H4zM5 1h1v1H5zM6 0h1v1H6z" />
            </svg>
          </span>
          <span className="mt-1.5 flex items-center justify-between gap-3 text-2xl/6">
            <span
              className={`flex min-w-0 items-center gap-2.5 ${tier === null ? "text-coral" : tierText[tier]}`}
            >
              {tier !== null && (
                <TierIcon tier={tier} className="h-5 shrink-0" />
              )}
              <span className="min-w-0 wrap-anywhere">
                {name ? `$${name}` : "No answer"}
              </span>
            </span>
            <span className="tabular-nums">{`+${points}`}</span>
          </span>
          {better.length ? (
            <span className="mt-3 block border-t-2 border-foam/10 pt-2.5">
              <span className="text-mist">Would have scored more</span>
              {better.map((other) => (
                <span
                  key={other.name}
                  className="mt-1 flex justify-between gap-3"
                >
                  <span className="min-w-0 wrap-anywhere">{`$${other.name}`}</span>
                  <span className="tabular-nums">{`+${other.points}`}</span>
                </span>
              ))}
            </span>
          ) : (
            <span className="mt-2 block text-mist">Nothing scores higher.</span>
          )}
        </summary>
        <dl className="grid gap-3 pr-4 pb-4 pl-5 text-lg/5">
          {[...(own ? [own] : []), ...better].map((note) => (
            <Explain key={note.name} {...note} />
          ))}
        </dl>
        <div className="border-t-2 border-foam/10 pt-3 pr-4 pb-4 pl-5">
          <h4 className="text-2xl/6">{`All ${answers.length} answers`}</h4>
          {tierList.toReversed().map((each) => {
            const group = answers.filter(
              (answer) => answer.points === TIERS[each].points,
            );
            return (
              group.length > 0 && (
                <div key={each} className="mt-3">
                  <p className={`flex items-center gap-2 ${tierText[each]}`}>
                    <TierIcon tier={each} className="h-4" />
                    {`${TIERS[each].name}, ${TIERS[each].points} points`}
                  </p>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5 text-lg/5">
                    {group.map((answer) => (
                      <li
                        key={answer.name}
                        className={`max-w-full wrap-anywhere ${answer.name === name ? "bg-accent text-ink" : "bg-panel"}`}
                      >
                        {answer.wiki ? (
                          <a
                            href={wikiPage(answer.name)}
                            target="_blank"
                            rel="noreferrer"
                            className="block px-2 py-1 hover:underline focus-visible:outline-3 focus-visible:outline-foam"
                          >{`$${answer.name}`}</a>
                        ) : (
                          <span className="block px-2 py-1">{`$${answer.name}`}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            );
          })}
        </div>
      </details>
    </li>
  );
}
