# Copy bank

A swipe file. Read it before writing customer-facing copy, then match the voice. Every "after" line is short, specific, human, and has no em dashes.

The format is `BAD` (what a model writes by default) then `GOOD` (what a sharp copywriter writes).

Every number, price, limit, time, and policy in a GOOD line is an example of shape and voice. Use one only if the brief or the code gives it to you. If not, write a marked placeholder like `[setup time from brief]`, or cut the claim.

This bank's house style: no em dashes, sentence case, and lowercase outreach. If the project has its own style guide, follow it.

---

## 1. The AI tells, with the fix

Delete these on sight. They are the fastest way to spot machine writing.

| Tell | Fix |
| --- | --- |
| Em dash as punctuation | Use a period, comma, or colon, or split the sentence. Keep hyphens in compound words. |
| "In today's fast-paced world," | Delete it. Start with the point. |
| "We are thrilled / excited to announce" | Just announce it. "X is live." |
| unlock, supercharge, elevate, empower | Say the literal thing it does. |
| seamless, effortless, frictionless | Show it: "two clicks", "no setup". |
| powerful, robust, world-class, cutting-edge | Replace with a specific capability or a number. |
| "Not only ... but also ..." | Two short sentences. |
| "Whether you're a X or a Y," | Pick the one reader who matters. |
| "It's worth noting that" / "That said," | Delete. Say the thing. |
| "Imagine a world where" | Delete. Describe the real before and after. |
| "designed to help you" | Cut to the verb: "helps you" or just the result. |
| "take your X to the next level" | Name the next level in plain words. |
| Emoji in a serious product line | Remove, unless the brand truly uses them. |
| Three adjectives in a row | Keep the one that is true and specific. |
| "revolutionary / game-changing" | If it is, the specifics prove it. If not, drop it. |

---

## 2. Headlines

Lead with the specific promise or the sharp problem. Not a slogan, not a feature list.

```
BAD   Supercharge Your Workflow with AI-Powered Automation
GOOD  Your team wastes a day a week on status updates. Stop.

BAD   The All-in-One Platform for Modern Teams
GOOD  Everything your support team needs, in one tab.

BAD   Revolutionizing the Way You Manage Invoices
GOOD  Send an invoice in under a minute.

BAD   Unlock Powerful Insights with Our Analytics Suite
GOOD  See which pages make you money. And which do not.

BAD   Seamlessly Connect All Your Favorite Tools
GOOD  It plugs into the tools you already pay for.

BAD   Empowering Developers to Build Faster
GOOD  Ship on Friday without breaking Monday.
```

A problem-first headline works when the pain is sharp and obvious. A promise-first headline works when the outcome is the dream. Pick one, do not blend both into mush.

---

## 3. Subheads

The headline hooks. The subhead says what the thing literally is, in one plain line.

```
BAD   Leverage next-generation technology to drive meaningful outcomes.
GOOD  A shared inbox for your team, with no per-seat pricing.

BAD   Our innovative solution streamlines your entire workflow.
GOOD  Connect your bank, categorize once, and taxes file themselves.

BAD   Experience the future of team collaboration today.
GOOD  Chat, docs, and tasks in one place. Free for up to five people.
```

---

## 4. Buttons and links

Name the action and its result. The user should know what happens before they click.

```
BAD   Submit            GOOD  Create invoice
BAD   OK                GOOD  Delete 3 files
BAD   Learn More        GOOD  See how pricing works
BAD   Get Started       GOOD  Start free, no card
BAD   Click Here        GOOD  Download the report (PDF)
BAD   Continue          GOOD  Save and continue
BAD   Confirm           GOOD  Yes, cancel my plan
BAD   Try it now!!      GOOD  Try it on your own data
```

---

## 5. Empty states

Say what goes here and give the one action to start. Do not apologize, do not leave a blank box.

```
BAD   No data available.
GOOD  No invoices yet. Create one and it shows up here.
      [Create invoice]

BAD   You have no projects.
GOOD  Projects keep your work in one place. Start with your first.
      [New project]

BAD   Nothing to see here!
GOOD  When a customer replies, it lands here. Nothing is waiting on you.
```

---

## 6. Error messages

Say what happened and what to do next. Take the blame when it is yours. Never show a raw code or a dead end.

```
BAD   Error 500: Internal Server Error
GOOD  We could not load your invoices. This is on us, not you.
      [Try again]

BAD   Invalid input.
GOOD  That email is missing an @. Check it and try again.

BAD   Something went wrong.
GOOD  The payment did not go through. Your card was not charged.
      [Try a different card]
      (Say "not charged" only when the payment API confirms no charge. After a
      timeout the charge state is unknown: "We could not confirm the payment.
      Check your statement before you try again.")

BAD   Unauthorized.
GOOD  Your session expired. Sign in again to pick up where you left off.
      [Sign in]

BAD   Failed to save.
GOOD  We could not save your changes. Your draft is still on this page.
      [Try again]
      (Promise an automatic retry only if the code does one.)
```

Never blame the user, never make them feel stupid, never lose their work without saying so.

Sign-in and reset errors are the exception to "say what happened". Saying which accounts exist lets an attacker list them. Sign-up is a choice for the product owner; the safe default is below.

```
BAD   No account found with that email.
GOOD  Email or password is incorrect.
      [Reset password]

BAD   We sent a reset link to sam@example.com.  (only when the account exists)
GOOD  If an account uses that email, we sent a link to it. Check your inbox.

BAD   That email already has an account.
GOOD  Check your email to finish signing up.
      (An existing owner gets a "someone tried to sign up with your email" note.
      Use "already has an account" only when the brief or the owner asks for
      it, and the form is rate-limited.)
```

---

## 7. Onboarding and confirmations

```
BAD   Welcome aboard! We're so excited to have you join our community!
GOOD  You're in. Let's send your first invoice.

BAD   Are you sure you want to proceed with this action?
GOOD  Delete this project? Its 12 files go too. This cannot be undone.
      [Delete project] [Keep it]

BAD   Your changes have been successfully saved!
GOOD  Saved.

BAD   Congratulations! You have successfully completed the setup process!
GOOD  Setup done. Here is your first report.
```

Confirmations for destructive actions must state exactly what is lost and must not be dismissed by a stray click.

---

## 8. Pricing

Plain names, plain numbers, one line on who each tier is for.

```
BAD   Our flexible plans are designed to scale with your business needs.
GOOD  Three plans. No per-seat fees. Change or cancel anytime.

BAD   Enterprise: Contact us for a custom quote tailored to your needs.
GOOD  Enterprise: for teams over 50. SSO, audit logs, a real person on call.
      [Talk to us]

BAD   Pro Plan - Unlock premium features and take your workflow further!
GOOD  Pro, $20/mo: unlimited projects and the full history. For growing teams.
```

---

## 9. Release notes and changelog

What changed, why it matters, what to do.

```
BAD   We've made various improvements and bug fixes to enhance your experience.
GOOD  Invoices now send a reminder on their own after 3 days. You can turn it
      off per client in Settings.

BAD   Introducing an exciting new feature that revolutionizes collaboration!
GOOD  You can now leave comments on any line of an invoice. Mention a teammate
      with @ and they get an email.
```

"Various improvements and bug fixes" is the most skipped line in software. Say the actual thing.

---

## 10. Docs

```
BAD   This powerful library provides a comprehensive suite of tools for
      seamless data manipulation.
GOOD  A small library for parsing CSVs. Handles messy quotes and odd encodings.
      Here is the smallest example:

      import { parse } from "csvkit"
      const rows = parse(file)   // -> array of objects
```

Open with what it is and who it is for. Then install, then the smallest working example. Every code block must run.

---

## 11. Cold email and DMs

Short. One real reason you are writing to this person. One ask, one link. No template opener, no em dashes, no hype.

```
BAD
Subject: Partnership Opportunity

Hi there,

I hope this email finds you well! I came across your company and was
incredibly impressed by the amazing work you're doing. I believe there's a
fantastic opportunity for us to collaborate and unlock mutual value. Would
you be open to a quick 15-minute call to explore synergies?

Best regards,
```

```
GOOD
Subject: your weekly changelog

hey Sam, saw Linear ships a new changelog every week. we built a tool that
writes the first draft from your merged PRs, in your voice. worth 10 min?

here's a 40-second demo: <link>

arjan
```

Rules that make cold outreach work:
- Line one proves you looked. A specific, true detail about them, not "I love what you are building".
- One ask. One link. Do not stack three calls to action.
- Write to the person who can say yes (a founder or owner for a founder-level ask), not a generic support inbox.
- Keep the first touch to two to four sentences. Long outreach gets ignored.
- Match a casual, lowercase voice if that is the sender's real voice. Do not corporate it up.
- No em dashes, no emoji, no "just circling back" filler.
- The subject line matches the body. A subject that misleads breaks US law (CAN-SPAM) and loses trust.
- Any email sent in bulk or as a sequence carries an opt-out line and the sender's postal address. Follow PECR and GDPR for the UK and EU.

---

## 12. Social and launch posts

```
BAD   🚀 We're thrilled to announce the launch of our game-changing new
      product! 🎉 This revolutionary tool will transform the way you work!
      #innovation #productivity #startup

GOOD  spent 6 months on this. it turns your support tickets into docs,
      automatically. launching today, free while we're in beta.

      <link>
```

Say the real thing, give the real reason it matters, drop the hashtag soup.

---

## 13. Voice exemplars: how great product writing reads

Study the house styles that read as human and have taste. Note what they do, do not copy their words.

- **Stripe:** precise, calm, respects the reader's intelligence. Explains hard things simply without dumbing down.
- **Linear:** terse, confident, lowercase energy. Short declaratives. No hype, lots of restraint.
- **Basecamp / 37signals:** opinionated, plainspoken, a little contrarian. Takes a stance.
- **Mailchimp (classic):** warm, human, light humor in microcopy, never at the cost of clarity.
- **Apple:** short lines, strong rhythm, one idea per line, confident whitespace in the words themselves.
- **Duolingo microcopy:** playful but always clear about what happens next.

The common thread: they underclaim, they are specific, they have a consistent point of view, and they sound like a particular person, not a committee.

---

## 14. Taste checklist

Past the rules, this is what makes copy feel made by one brand with a point of view.

- [ ] Could you tell which brand wrote this with the logo covered? If not, it has no voice yet.
- [ ] Does it underclaim rather than oversell? Restraint reads as confidence.
- [ ] Is there one specific, true detail that proves you know the user?
- [ ] Is the voice (formality, warmth, humor) the same as every other screen?
- [ ] Did you cut the cleverest line that hid the meaning?
- [ ] Is it in the user's words, not internal jargon?
- [ ] Read aloud: do you stumble anywhere? Fix that line.
