# Simple Tarot

A mobile app for asking a question and drawing one card from the 1909 Smith deck. The reading
answers each thing the person asked about, through what is pictured on the card. A reading
comes from one call to Claude Sonnet 4.6 on Amazon Bedrock, given only the card and the
question.

The app is built by AI coding agents working through milestone plans that I write and
review. This repository is the second build. It starts from a verification harness, before
any app screens or real model calls.

## The first build, and where its RAG design missed

The first build, kept at [simple-tarot-archive](https://github.com/ava-collins/simple-tarot-archive),
was a retrieval-augmented generation (RAG) pipeline. A hand-authored corpus of card meanings
and imagery sat in an Amazon Bedrock Knowledge Base, retrieval pulled the passages for the
drawn card, and Amazon Nova Lite wrote the reading from them.

The readings came out generic. The first diagnosis was that the corpus was too thin, so days
went into hand-writing imagery statements for each card. That diagnosis was wrong:

- **The model ignored the retrieved context.** In an A/B test, Nova Lite used none of the 7–8
  imagery lines it was given, in 12 of 12 readings.
- **A stronger model did not need it.** Given only the card's name and the question, with no
  retrieval at all, Claude Sonnet 4.6 grounded every answer in specific, mostly accurate
  details of the 1909 card.
- **The evaluation could not see the problem.** It measured the structure of a reading, such as
  how many sections it had, not what the reading said. Generic readings passed every check.

RAG was solving a knowledge gap the right model did not have. The real failure was in
evaluation and diagnosis: nothing showed what each step of a reading actually did, so effort
went into the wrong part of the system.

## Why a new repository

The agents building the first version worked from its instructions, skills, docs and memory,
and all of them described the RAG design. Every session was pulled back toward it, and agents
had added rules there that created manual work nobody had decided on. Cleaning that up in place
would have been one very large diff to review, while every session in the meantime still read
the old guidance.

A new repository starts with nothing an agent did not need. The parts that worked (the Expo
app, the UI library, authentication and infrastructure, about 23,000 lines) are copied in one
milestone at a time, not retyped, and the old repository stays readable as the archive.

So this build begins with the tools for seeing what a reading actually did, and with
guardrails that keep agents on one goal.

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
