# Ruko: design

**Why:** people, especially parents and grandparents, lose savings to fake KYC messages, "digital arrest" calls and loans whose real cost is hidden. They often have nobody to ask at that moment.

**What:** paste a message, describe a call by voice, or photograph a loan paper. See and hear, in English, Tamil or Hindi, whether it shows warning signs, which line shows them and what to do next. For loans, see the real yearly cost.

**Track:** Save More Money, Sarvam Year-End Hackathon (Dec 25 to 30, 2026).

## Rules it must keep

- Never say "safe". The best result is "No warning signs found", with a reminder that this isn't proof.
- Every quote is copied from the user's text. The model only picks a line number.
- The result level comes from fixed rules over Prism's probabilities, not from generated text.
- Loan maths is done in code, and the user can correct every number.
- Nothing is paid, sent or stored.

## How a check works

1. Input becomes text: typed, Saaras (voice) or Document AI Parse (photo). The user can edit it.
2. Sarvam Prism answers one yes/no question per warning sign, and says whether the text is about a loan.
3. Plain code also looks for risky links and screen-sharing apps, in case Prism misses them.
4. Fixed rules turn the answers into a level.
5. Prism picks the line that shows each sign.
6. Sarvam 105B writes a two-sentence summary. For loans, Prism picks which number in the text is which. (The chat model did this at first, but gave different answers to the same paper.)
7. Sarvam Translate and Bulbul give the result in the user's language.

## Approaches considered

- **Ask one chat model "is this a scam?"** Simple, but it can invent evidence, and its answer changes with wording.
- **Keyword rules only.** Predictable, but misses new wording and other languages.
- **Chosen: Prism for judgement, plain code for the verdict and maths.** More parts, but each result can be explained and tested.

## Not included

Checking phone numbers or websites against live lists, reading WhatsApp directly, accounts, and financial advice about which loan to take.
