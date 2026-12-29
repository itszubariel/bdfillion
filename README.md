# BDFillion

> A daily trivia game about [Bot Designer for Discord](https://botdesignerdiscord.com) functions. The rarer your answer, the deeper your bot falls.

**[Play it at bdfillion.bdtools.xyz](https://bdfillion.bdtools.xyz)** · [Report a Bug](https://github.com/itszubariel/bdfillion/issues) · [Contribute](CONTRIBUTING.md)

![BDFillion home screen](app/opengraph-image.png)

---

## How it works

You get seven questions and 25 seconds for each. Every question has lots of right answers, and the goal is to name one that nobody else would think of.

| Answer | Points |
|--------|--------|
| Ping command | 10 |
| Store template | 25 |
| Wiki reader | 45 |
| Changelog lurker | 70 |
| One in a BDFillion | 100 |

The more points you get, the further your bot falls: through the Command Store, Discord, the BDFD Wiki and more, down to the nil pointer at line 7,000.

- **Daily run**: the same seven questions for everyone, once a day. Points shift with what people really answer.
- **Practice**: as many runs as you like, starting with questions you haven't seen.
- **Results**: every possible answer and its points, with links to the wiki.

There are 128 questions, and all 721 BDFD functions are an answer to at least one of them.

---

## Stack

- **App**: Next.js (App Router, React), TypeScript, Tailwind CSS
- **World**: pixel art drawn on a canvas
- **Database**: Upstash Redis

---

## Credits

Part of [BDTools](https://bdtools.xyz). Inspired by [Krillion](https://krillion.io). Function data comes from the BDFD function list and wiki.

Not officially affiliated with Bot Designer for Discord or Krillion.
