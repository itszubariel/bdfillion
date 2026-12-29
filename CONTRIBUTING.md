# Contributing

Thanks for helping out! The most useful things you can send are new questions, answers that are missing or wrong, and bug fixes.

For something small, like an answer that should count, [open an issue](https://github.com/itszubariel/bdfillion/issues) with the question and the function. For a big change, open an issue first so we can talk about it before you build it.

This repo contains every answer, so expect spoilers.

## Run it on your computer

You need Node.js 22.18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. You don't need a database: without one, games are kept in memory until you stop the server.

To see the answers to each question while testing, create a file called `.env.local` with this line and restart:

```
SHOW_ANSWERS=1
```

## Add or change a question

Questions are in `scripts/questions.ts`. There are four kinds:

| Kind | What the player sees |
|------|----------------------|
| `chat` | A Discord message from someone who needs help |
| `code` | A piece of BDFD code with a `____` gap |
| `wiki` | A question about how functions work |
| `name` | A puzzle about how functions are spelled |

For example:

```ts
chat('punish', 'wrong-person', 'toaster', 'uh. i banned the wrong person', 'Name a function that takes a punishment back', { names: 'unban unmute untimeout' }),
```

In order, that's the topic, a unique id, who sent the message, the message, the question, and the answers. A run never has two questions on the same topic.

- `names` lists answers by hand, without the `$`.
- `tests` adds every function that matches a rule, such as `called(/^random/)`.
- `except` removes functions that a rule caught by mistake.

A good question makes sense on its own, has at least 6 right answers, and has a few that most people wouldn't think of.

Points are worked out for you. If a function everybody knows is worth too much, add it to `scripts/familiar.ts`.

### Rebuild the questions

Download the BDFD data once:

```bash
mkdir -p data/raw
curl -sSfL -o data/raw/functions.json https://botdesignerdiscord.com/public/api/function_list
curl -sSfL -o data/raw/wiki.html https://wiki.botdesignerdiscord.com/print.html
```

Then rebuild `data/game.json`, and commit it with your change:

```bash
npm run data
```

Use `npm run data -- --show` to see each question's answers by tier, from 0 (10 points) to 4 (100 points).

## Before you open a pull request

```bash
npm run typecheck
npm run lint
npm run build
```

- Play a practice run and check your change on a phone-sized window too.
- Keep each pull request to one thing.
- Leave comments out of the code. Clear names do the job.
- Add a screenshot if you changed how something looks.

By sending a pull request, you agree that your contribution can be used in BDFillion under the repo's [license](LICENSE).
