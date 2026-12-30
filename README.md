# zkAria — Advent of 0G

zkAria is Jodien's phone-first work agent, built over the seven doors of
[Advent of 0G](https://advent.0g.ai) on [0GM-2.0](https://pc.0g.ai/models/0gm-2.0),
starting from the official
[advent-of-0g-starter](https://github.com/0gfoundation/advent-of-0g-starter) kit.

0GM-2.0 stores conversation history inside the model and recalls it across
sessions, quoting the original messages instead of a summary. zkAria uses that
memory the way Jodien works: check the official source, the deadline, and the
reward rules before spending time or money; prefer free paths first; never
promise returns; end every plan with the next concrete action.

## The week

| Door | What shipped | Proof |
| --- | --- | --- |
| I. The Mailroom | A letter to zkAria: a Christmas wish and three things about its owner | [gist](https://gist.github.com/JodienX/4c2609b818ecc1989b8419f7bd7f541c) |
| II. The Toy Factory | New system prompt in `agent.config.json`, `/wish` and `/check` slash commands in `src/chat.ts`, a real 5-message conversation | [gist](https://gist.github.com/JodienX/f89ade71fc903b80c361974beb788337) |
| III. The Library | One memory save past 65,536 tokens: the Door I letter, the Door II log, and both starter sample stories (89,691 memory-write tokens) | [gist](https://gist.github.com/JodienX/8b67ef3e3d84d27d1aa0f34c4ee8e9c6) |
| IV. The Whispering Gallery | Three fresh no-history asks; zkAria quoted the letter back verbatim | [gist](https://gist.github.com/JodienX/78a979778bf8e191727045a66cfb8b64) |
| V. The Workbench | `0gm-memory` audited for the coding-agent workbench, plus a header ask: "what did I save today?" | [gist](https://gist.github.com/JodienX/08dd88fdb12df1c124957cfaa6fbd6a0) |
| VI. The Reindeer Stables | A tool of its own, `log_reward_check`, next to the starter `add_to_gift_list` in `src/tool.ts` | [gist](https://gist.github.com/JodienX/340f2be204f9920b321bfc02b6200de5) |
| VII. The Sleigh Launch | This repo, shipped public, and the Door IV question asked one more time | this repo |

## Memory Card

- Asked: "What was my Christmas wish?"
- zkAria answered: "Financial freedom in 2027"
- Quoted from the Door I letter, 24 Dec 2026: "My Christmas wish is clear:
  financial freedom in 2027."

## Run it

TypeScript, Node 22 or newer, the official `openai` package.

```sh
npm install
cp .env.example .env   # then paste your key: ZG_API_KEY=...
npm run chat           # multi-turn chat, /wish /check /help, log in data/log.jsonl
npm run ask -- "What was my Christmas wish?"   # fresh call, no history
npm run tool           # add_to_gift_list + log_reward_check function tools
npm run save -- --with notes.md   # one big call that writes memory (>65,536 tokens)
npm test               # offline unit tests, no API calls
npm run typecheck
```

Create your API key at [pc.0g.ai](https://pc.0g.ai/dashboard/api-keys).

### Keep the campaign header

Every request sends the header `X-0G-Source-Id: advent-of-0g` (the `sourceId`
in `agent.config.json`), set as `defaultHeaders` on the client. That header is
how Advent of 0G stamps the doors. Never remove it.

## Good to know

- Memory belongs to your pc.0g.ai account; nothing is shared between accounts.
- Anyone chatting with your agent writes into its memory.
- Unused memory expires after 30 days; any model use renews it.
- `.env` and `data/` are gitignored, so your key and chat log stay out of git.
- `samples/` holds the two public-domain starter stories used for the Door III
  save. They are optional; your own notes make a better memory.

## Licence

MIT, same as the starter kit. Built by Jodien with zkAria, Dec 2026.
