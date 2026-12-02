---
name: writing-that-ships
description: Write product copy, UI microcopy, docs, and outreach that sound like a sharp human wrote them, not a model. Load when writing landing-page copy, button and empty-state text, error messages (including sign-in and sign-up errors), onboarding, release notes, README and docs, or cold emails and DMs, and any time a draft reads as generic, hypey, or "AI". Comes with a large reference bank of before and after rewrites in references/copy-bank.md.
---

# Writing that ships

Most AI copy fails the same way: it is longer than it needs to be, it reaches for hype, and it sounds like every other brochure. Good copy is short, specific, and has a point of view. This skill makes copy sound like a person with taste wrote it.

**Before you write anything customer-facing, read `references/copy-bank.md`.** It is a swipe file of before and after rewrites for every surface, plus the full list of AI tells to delete. Match its voice. Its numbers and policies are examples, not facts about your product.

## The test every line must pass

Would a smart, busy person actually say this out loud to another person? If not, rewrite it. That one test removes most AI copy. "In today's fast-paced world, our platform empowers teams to seamlessly unlock productivity" fails it. "Send an invoice in two clicks" passes it.

## Voice: the rules

- One idea per sentence. Short sentences beat long ones. Cut every word that carries no meaning.
- Be specific, not grand. A real number from the brief, a real verb, a real noun. "Paid in two days on average" beats "accelerate your cash flow", if the brief gives you that number.
- Active voice, second person. Talk to "you". Say what the product does, plainly.
- Have a point of view. Flat, neutral, hedge-everything copy is forgettable. Pick an angle and commit. One confident claim beats three soft ones.
- Lead with the reader, not the product. The first line should make them think "that is my problem" before you say your name.
- Rhythm matters. Vary sentence length. A short line after two longer ones lands. Read it aloud and fix what makes you stumble.
- Concrete over clever. A pun that hides the meaning is worse than a plain line that lands.

## The AI tells, delete on sight

These scream "a model wrote this". The full list with fixes is in the bank.

- Em dashes as sentence punctuation. Rewrite the sentence or use a period, a comma, or a colon. This is the house style of these skills. If the project's style guide or the author's own copy uses em dashes, follow that instead. Keep hyphens in compound words ("40-second", "per-seat").
- A trailing "..." in prose. In UI, a loading label ("Saving…") and a command that opens another step ("Export…") use the one-character ellipsis.
- Emoji the brand does not actually use.
- Hype words: unlock, supercharge, elevate, seamless, powerful, robust, cutting-edge, revolutionize, game-changer, effortless, empower, leverage, harness, unleash.
- Throat-clearing openers: "In today's fast-paced world", "We are thrilled to", "Imagine a world where", "Whether you are X or Y".
- Empty pairs and triples: "fast, secure, and scalable" with nothing behind them.
- "Not only X but also Y". "It is worth noting that". "At the end of the day". "That being said".
- Perfectly balanced, same-length sentences in a row. Real writing has uneven rhythm.
- Vague value: "powerful features", "world-class", "next-generation", "state-of-the-art".

## Taste

Taste is the part past the rules. It is what makes copy feel like it came from one specific brand, not any brand.

- A voice is a set of choices, held consistently: how formal, how playful, how blunt, how warm. Pick where you sit and stay there across every screen.
- Restraint reads as confidence. The best product writing underclaims. It states the thing and stops. It trusts the reader.
- Specific detail signals you actually know the user: the exact job, the exact annoyance, the exact moment. Generic praise signals you do not.
- A little dry humor or a plain human aside beats forced fun. One honest line ("this is on us, not you") does more than a wall of friendly filler.
- Lowercase, terse, and spare can be a strong voice when it is deliberate and consistent, not when it is lazy.
- Name things in the user's words, not your internal jargon. If they say "invoice", do not say "billing artifact".

## By surface (quick rules, full examples in the bank)

- **Headline:** the specific promise or the sharp problem, in plain words. Not a slogan.
- **Subhead:** say what it literally is in one line. The headline hooks, the subhead explains.
- **Button:** name the action and its result. "Create invoice", not "Submit". "Delete 3 files", not "OK".
- **Empty state:** say what goes here and give the one action to start. Teach, do not apologize.
- **Error:** what happened, and what to do next, in human words. Take the blame when it is yours. Never show a raw code. Never state system behavior you have not confirmed in the code ("your card was not charged", "we will retry").
- **Sign-in, password reset, invite and coupon codes:** never say whether an account or a code exists, because that tells an attacker which ones are real. Sign-in: "Email or password is incorrect." Reset: "If an account uses that email, we sent a link."
- **Sign-up with an email that has an account:** the safe default is "Check your email to finish signing up", and the existing owner gets a note by email. Write "That email already has an account" only when the brief or the owner asks for it, and the form is rate-limited (see `backend-correctness`).
- **Onboarding:** one step at a time, each with a visible payoff. Cut everything optional.
- **Pricing:** plain names, plain numbers, the one line that says who each tier is for. No "contact us for a quote" theater unless it is true.
- **Release notes:** what changed, why it matters to the reader, what they must do. In human words.
- **Docs:** what it is, who it is for, the smallest working example, then depth. Every code block runs.
- **Cold email / DM:** two to four sentences. One real reason you are writing to this person. One ask, one link. No em dashes, no template opener. The subject line matches the body. Any email sent in bulk or as a sequence carries an opt-out line and the sender's postal address (US CAN-SPAM; follow PECR and GDPR in the UK and EU).

## Process

- Before a word: who is the reader, and what do you want them to do. Copy with no target reader is why drafts get rejected.
- Draft, then cut 30 percent. The cut draft is almost always better.
- Editing someone's words: keep their voice, tighten, do not rewrite into your own tone. If they write lowercase and terse, stay lowercase and terse.
- Never invent proof. No fake stats, no logos you do not have, no testimonials you did not get. It is a trust and legal risk, and it is obvious.
- Never invent product facts the brief did not give you: a free trial, a trial length, a refund policy, a price, a limit, an uptime figure, a setup time, a named person on the team. Each one is a promise someone has to keep. If the page needs one and you do not have it, leave a clearly marked placeholder or leave it out.

## Before you hand copy back

- [ ] Every line passes the say-it-out-loud test.
- [ ] No em dashes as punctuation, no trailing "...", no hype words, no throat-clearing, no emoji the brand does not use.
- [ ] Every claim is true and every number came from the brief or the code.
- [ ] Sign-in and reset errors do not reveal whether an account exists. A sign-up "already has an account" error appears only when the brief asked for it.
- [ ] One clear action for the reader.
- [ ] It is shorter than your first draft and has a point of view.
- [ ] It matches the voice in `references/copy-bank.md`.
