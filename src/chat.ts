// Advent of 0G, Door II: The Toy Factory.
// zkAria, Jodien's phone-first work agent, built from the official starter kit
// and made mine with a new system prompt plus deadline-first slash commands.
//
// New in Door II:
//   /wish   recalls the Christmas wish from the Door I letter
//   /check  turns any task into a deadline-first checklist:
//           official source, deadline (WIB), prize rules, free path, next action
//   /help   lists the commands
// Every turn is appended to data/log.jsonl so Door III can save it to memory.
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import OpenAI from "openai";

const MODEL = "0gm-2.0";
const LOG_PATH = "data/log.jsonl";

type AgentConfig = { name: string; systemPrompt: string; sourceId: string };
const config = JSON.parse(readFileSync("agent.config.json", "utf8")) as AgentConfig;

// The campaign header is how Advent of 0G stamps the doors. Never remove it.
const client = new OpenAI({
  apiKey: process.env.ZG_API_KEY,
  baseURL: "https://router-api.0g.ai/v1",
  defaultHeaders: { "X-0G-Source-Id": config.sourceId },
});

function logTurn(role: "user" | "assistant", content: string): void {
  mkdirSync("data", { recursive: true });
  appendFileSync(LOG_PATH, JSON.stringify({ role, content, timestamp: new Date().toISOString() }) + "\n");
}

// Door II feature: expand a slash command into a full instruction for zkAria.
function expandCommand(text: string): string {
  if (text === "/wish") {
    return "What was my Christmas wish in my Door I letter? Answer with the exact wish first, then one sentence on how we work toward it this week.";
  }
  if (text.startsWith("/check ")) {
    const task = text.slice("/check ".length).trim();
    return [
      `Run your deadline-first check on this task: ${task}`,
      "Reply with exactly five short lines:",
      "1. Official source to verify",
      "2. Deadline in WIB and time left",
      "3. Prize or eligibility rules that matter",
      "4. Free path first: what costs nothing",
      "5. Next concrete action",
    ].join("\n");
  }
  return text;
}

const messages: OpenAI.ChatCompletionMessageParam[] = [
  { role: "system", content: `Your name is ${config.name}. ${config.systemPrompt}` },
];

console.log(`You are talking to ${config.name} on ${MODEL}. Commands: /wish, /check <task>, /help, /exit`);
console.log(`Every turn is saved to ${LOG_PATH}.\n`);

const rl = createInterface({ input: stdin, output: stdout });
while (true) {
  let text: string;
  try {
    text = (await rl.question("You: ")).trim();
  } catch {
    break;
  }
  if (!text) continue;
  if (text === "/exit" || text === "/quit") break;
  if (text === "/help") {
    console.log("/wish  recall my Christmas wish\n/check <task>  deadline-first checklist\n/exit  stop\n");
    continue;
  }

  const prompt = expandCommand(text);
  messages.push({ role: "user", content: prompt });
  logTurn("user", prompt);

  stdout.write(`${config.name}: `);
  let reply = "";
  try {
    const stream = await client.chat.completions.create({ model: MODEL, messages, stream: true });
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? "";
      reply += delta;
      stdout.write(delta);
    }
  } catch (err) {
    console.error(`\n[error] ${(err as Error).message}`);
    messages.pop();
    continue;
  }
  stdout.write("\n\n");
  messages.push({ role: "assistant", content: reply });
  logTurn("assistant", reply);
}
rl.close();
