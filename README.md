# Simple Tarot

A mobile app for asking a question and drawing one card from the 1909 Smith deck. The reading
answers each thing the person asked about, through what is pictured on the card. A reading
comes from one call to Claude Sonnet 4.6 on Amazon Bedrock, given only the card and the
question.

## The first build, and where its RAG design missed

This repository is the second build at AI generation. The first used a RAG design and missed
because RAG was not the right implementation.

The first build, kept at [simple-tarot-archive](https://github.com/ava-collins/simple-tarot-archive),
was a retrieval-augmented generation (RAG) pipeline. A private corpus of card meanings
and imagery sat in an Amazon Bedrock Knowledge Base, retrieval pulled the passages for the
drawn card, and Amazon Nova Lite wrote the reading from them.

- **The model ignored the retrieved context.** In an A/B test, Nova Lite used none of the 7–8
  imagery lines it was given, in 12 of 12 readings.
- **The evaluation could not see the problem.** It measured the structure of a reading, such as
  how many sections it had, not what the reading said. Generic readings passed every check.

RAG was solving an application goal that didn't need to exist, the need for custom content.
By using open domain content from 1909 Smith deck RAG can be skipped and go straight to model.

## What the harness is for

- **Every reading is a log of its steps.** Drawing the card, building the prompt, calling the
  model, validating the reply and saving the result each record what happened. A reading from
  the phone and a reading from a test run are stored the same way.
- **The model only interprets.** Drawing the card, validation, one retry, persistence and
  error handling are ordinary code. The LLM call is one step in a loop that does not change:
  see [the reading spine](AGENTS.md#the-reading-spine).
- **A reader is data.** A reader is a model id, a system prompt and limits. Comparing two
  models or two prompts is two harness runs with two reader ids, not a one-off script.
- **Automated checks cover structure, for free.** A 20-case golden set (major and minor arcana,
  upright and reversed, one to three concerns, skipped questions) runs in CI on every pull
  request against a fake reader. It proves the contract, the event log and the checks. It
  makes no claim about quality.
- **Quality is judged by a person, with notes, not scores.** Real-model runs are made by hand.
  A local admin app shows each reading as its steps, and I leave a note on the step that went
  wrong: the prompt, the model's reply, or a check. Notes are grouped by step for the next
  planning session. Pinning a note to a step means looking at what each part did before
  blaming one.

## How agents build it

- Work follows written milestones. Each one closes only on evidence I have seen, such as a
  harness run read in the admin app, never on tests passing alone.
- The current milestone is printed at the start of every agent session. Problems found outside
  it are filed for later, not started.
- Agents never commit. They leave work uncommitted with a drafted message, and a hook makes
  every commit command ask first.
- A rule that would create manual work for me, or limit how I work, needs my approval before
  an agent writes it anywhere.

## Commands

```bash
yarn install
yarn verify
```

`yarn verify` is the gate every change passes before it is done: lint at zero warnings, the
verify script's own tests, and every workspace's type build and tests.

## More

- [Product vision](docs/vision.md)
- [Agent instructions](AGENTS.md)

## License

[CC0 1.0 Universal](LICENSE).
