# Simple Tarot — product vision

Simple Tarot is a mobile app for asking a question and drawing one card from the 1909 Smith
deck. The reading speaks to each thing the person asked about, through what is pictured on
the card. Features in priority order:

1. The single-card reading: tap the deck, ask or skip, see the card and the reading.
2. Account: sign up, sign in, forgot password, sign out, profile with avatar.
3. Reading history and reopening a saved reading.

## Non-goals

- **Other spreads.** One card only.
- **A consumer web app.** The admin app is a local tool, not a product surface.
- **Follow-up questions about a reading.** The next likely feature; not built.
- **The admin app reading anything outside dev.**
- **Colouring the deck (AVA-10).** Ava's long-term artwork goal; the scans can be swapped for her art later.
- **Keeping existing users or data.** The old dev users and readings can be lost.
- **An LLM judge.** Quality judgement is Ava's notes; automated checks cover structure only.

## Anti-goals

These would make the rebuild a failure even if it technically worked:

- **The harness passes while readings are generic.** Automated checks are never a quality verdict.
- **Grading becomes a form.** A note is free text on a step, with no checklists or scores.
- **The old design leaks in.** Nothing from the old app's reading engine comes over in code, docs, skills or memory.
- **Ava ends up hand-authoring or hand-verifying content at deck scale.** She reviews a 20-case golden set once.
- **The question step reads as a form.** The flow's character is the deck tap and the reveal.
- **A fresh reading and the same reading reopened from history look different.**
