# effort-auto

A Claude Code mod that sets the model's reasoning effort for each prompt, automatically. Simple questions run at `low`, ordinary coding at `medium`, harder work at `high`, and large or risky tasks at `xhigh`. You no longer have to type `/effort` before every task.

Claude Code does not pick an effort per prompt on its own. This mod fills that gap. It was written with and for Claude Code's mod system (hooks modules), so it works in the terminal and in the desktop app.

## How it works

1. When you send a prompt, the mod asks a small judge model (Haiku) to rate how much effort the request needs. It answers with one word: `low`, `medium`, `high` or `xhigh`.
2. If Haiku does not answer in time (6 seconds) or returns something unexpected, the mod falls back to a set of fixed rules in `hooks/classify.ts`. These look at length, keywords in English and Italian, code blocks and stack traces.
3. On every model request of the main conversation, the mod replaces the effort with the chosen level. The status line shows `effort: <level>`.

What it does not do:

- It never changes your prompt.
- It never picks `max`. Use `/effort max` yourself when you want it.
- It leaves subagents alone. They keep their own effort.
- It does nothing on a model that has no effort setting.
- Slash commands and prompts you did not type keep the previous level.

## Install

In a terminal session, at the Claude Code prompt:

```text
/plugin install effort-auto --marketplace GSoli96/claude-effort-auto
```

Or from a shell:

```bash
claude plugin install effort-auto --marketplace GSoli96/claude-effort-auto
```

Answer `y` to add the marketplace, then choose the user scope so it loads in every session. The mod is active at once in that session and in each session started later.

In the desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `GSoli96/claude-effort-auto`, then **Add plugin**. A mod installed from a terminal at the user scope also loads in local sessions of the desktop app.

To try it from a folder without installing:

```bash
claude --plugin-dir /path/to/claude-effort-auto
```

## Privacy and cost

- **Your prompt text goes to Haiku.** The first 4,000 characters of each prompt are sent to the Haiku model through your own Claude Code session and credentials. Nothing is sent anywhere else. If you do not want this, remove the model call in `hooks/register.ts` and the mod will use only the fixed rules.
- **Extra cost.** Each prompt adds one very small Haiku request (a short instruction, at most 4,000 characters of input, at most 8 tokens out). It adds a short wait before the main model starts. This cost is counted in your session total.
- Lower effort usually saves tokens and time on easy prompts. Higher effort on hard prompts costs more. Whether you save overall depends on your mix of work.

## Limits

- `CLAUDE_CODE_EFFORT_LEVEL`, `maxEffortLevel` and organization limits can still cap the effort. How they interact with this mod on the main conversation is not fully documented.
- A judge can be wrong. A short but hard question may be rated too low. If a level is wrong for one prompt, run `/effort` yourself for the next one; the mod will pick again on the following prompt.
- Messages you send while a turn is still running change the level for the rest of that turn.

## Customize

- Change the judge instructions in the `JUDGE` text in `hooks/register.ts`.
- Change the fixed rules in `hooks/classify.ts`.
- Use another judge model by changing `model: 'haiku'` in `hooks/register.ts`.

## Tests

```bash
claude plugin test .
claude plugin validate .
```

The tests cover the fixed rules in `hooks/classify.ts`. The Haiku judge is checked by running real prompts.

## How it was checked

Tested with 8 prompts through `claude -p --plugin-dir` and in the Claude desktop app. The judge returned the expected levels, for example `low` for "grazie" and `xhigh` for an architecture migration request, and it corrected the fixed rules on ambiguous prompts. An interactive terminal session was not tested separately.

## Uninstall

```bash
claude plugin uninstall effort-auto
```

## License

MIT. See [LICENSE](LICENSE).
