# Ruko

**Wait. Check before you pay.** Ruko ("stop" in Hindi) checks a message, a phone call or a loan paper for warning signs, and explains them aloud in English, Tamil or Hindi.

Being built for the Sarvam Year-End Hackathon (Dec 25 to 30, 2026), Save More Money track.

## What it does

1. **Takes what you have:** paste a message, say what the caller told you, or photograph a paper.
2. **Warns you clearly:** "Stop", "Be careful" or "No warning signs found". It never says "safe".
3. **Shows why:** each warning quotes the line it came from.
4. **Tells you what to do next.**
5. **Works out what a loan really costs.** For example, ₹50,000 at "20% flat" with a ₹2,500 fee and 12 payments of ₹5,000 really costs about 45.5% a year.

## Sarvam products

| Product | Used for |
|---|---|
| Sarvam Prism | Judging each warning sign, and picking the line that shows it |
| Sarvam 105B | A short summary, and reading loan terms |
| Document AI (Parse) | Reading photos |
| Saaras v4 | Listening to a description of a call |
| Sarvam Translate | Results in Tamil and Hindi |
| Bulbul v4 Flash | Reading the result aloud |

## How it avoids misleading people

- Fixed rules turn Prism's probabilities into the result, so no generated text decides it.
- The model only picks a line number, so a quote can't be made up.
- If Prism's answer is incomplete, Ruko shows an error, not "no warning signs".
- Loan maths is plain code. Numbers that aren't in the text are dropped, and you can correct every number.
- A summary with a new number, or one that calls the message genuine, is dropped.

## Run it

You need Node.js 20.9 or later and a [Sarvam API key](https://indus.sarvam.ai/key-management).

```
npm install
cp .env.example .env.local
npm run dev
```

Put your key in `.env.local`, then open http://localhost:3000. To try the screen without a key, set `SARVAM_MOCK=1`. Those answers are made up, and the page says so.

Run the tests with `npm test`.

## Status

First version. The rules and loan maths are tested, and the screen works in test mode. **It hasn't been run with live Sarvam results yet, so its accuracy isn't known.** The Tamil and Hindi wording still needs checking by fluent speakers.

Ruko can be wrong, and it isn't financial or legal advice. If you lost money to fraud in India, call 1930 or report it at [cybercrime.gov.in](https://cybercrime.gov.in).

The connection, voice and rate-limit code started from my other project, [Stop Procrastinating](https://github.com/Dhaksin-Kaarthick/stop-procrastinating). All examples are made up.
