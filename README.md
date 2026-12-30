# Ruko

**Wait. Check before you pay.** Ruko ("stop" in Hindi) checks a message, a phone call or a loan paper for warning signs, and explains them aloud in 11 languages: English, Hindi, Tamil, Telugu, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi and Odia.

**Try it:** https://ruko-scam-checker.vercel.app

**Watch it:** [68-second demo](docs/ruko-demo.mp4)

[![Ruko: wait, check before you pay](src/app/opengraph-image.png)](https://ruko-scam-checker.vercel.app)

Built for the Sarvam Year-End Hackathon (Dec 25 to 30, 2026), Save More Money track.

## Try it in one minute

1. Open the [app](https://ruko-scam-checker.vercel.app), pick a language and paste one of these made-up messages.
2. Press the red button, then **Listen**.
3. For the loan maths, tap the **Loan paper** example and check it.

| Message | What Ruko should say |
|---|---|
| **Tamil:** உங்கள் வங்கிக் கணக்கு இன்று முடக்கப்படும். உடனே உங்கள் போனுக்கு வந்த OTP-ஐச் சொல்லுங்கள். | Stop |
| **Hindi:** आपका 2 लाख का लोन पास हो गया है। पैसे पाने के लिए पहले 3,500 रुपये फ़ीस भेजें। | Stop |
| **Bengali:** আজ রাতেই আপনার বিদ্যুৎ সংযোগ কেটে দেওয়া হবে। এখনই আমাদের অফিসারকে ৯৮০০০৩৩৩৩৩ নম্বরে ফোন করুন। | Stop |
| **English:** 482913 is your OTP for a payment of Rs 1,499. Do not share it with anyone. | No warning signs found |

## What it does

1. **Takes what you have:** paste a message, say what the caller told you, add a call recording (up to 4 minutes), or photograph a paper.
2. **Warns you clearly:** "Stop", "Be careful" or "No warning signs found". It never says "safe".
3. **Shows why:** each warning quotes the line it came from.
4. **Tells you what to do next.**
5. **Marks the risky lines** in your own message, and shares the warning with family on WhatsApp. Your message itself is left out of what is shared.
6. **Trains your eye** with a short "Real or fake?" game.
7. **Helps if you already paid:** the 1930 helpline, what to do, and a complaint you can copy. It stays on your phone.
8. **Works out what a loan really costs,** and compares it with a bank. For example, ₹50,000 at "20% flat" with a ₹2,500 fee and 12 payments of ₹5,000 really costs about 45.5% a year.
9. **Speaks your language.** The whole screen, the warnings, the voice, the game and the error messages work in all 11 languages. Ruko starts in your phone's language and remembers your choice.

## Sarvam products

| Product | Used for |
|---|---|
| Sarvam Prism | Judging each warning sign, picking the line that shows it, and finding which number in a loan paper is which |
| Sarvam 105B | A short summary, and the first draft of the screen text in 8 languages |
| Document AI (Parse) | Reading photos |
| Saaras v4 | Listening to a description of a call, or to a call recording |
| Sarvam Translate | The summary, in the user's language |
| Bulbul v4 Flash | Reading the result aloud, with a voice for each language |

## How it avoids misleading people

- Fixed rules turn Prism's probabilities into the result, so no generated text decides it.
- The model only picks a line number, so a quote can't be made up.
- If Prism's answer is incomplete, Ruko shows an error, not "no warning signs".
- For loans, the model only picks which number in the text is the EMI, the fee and so on. The maths is plain code, and you can correct every number.
- Warnings are stored in every language, not translated each time, so a warning can't change its meaning.
- A summary with a new number, or one that calls the message genuine, is dropped.

## Accuracy

Measured with live Sarvam results on made-up messages. Sets 1 to 7 are in English, Tamil and Hindi. Set 8 is in the other 8 languages. The genuine ones include OTPs, bills and bank alerts that look a lot like scams.

| Messages | Scams warned about | Genuine, no false alarm | Bad loans warned about | Loan details correct |
|---|---|---|---|---|
| Set 1, before any fixes | 12 of 12 | 5 of 9 | 3 of 3 | 14 of 20 |
| Set 2, first run, after fixing what set 1 showed | 12 of 12 | 6 of 9 | 3 of 3 | 20 of 20 |
| **Set 3, first run, after fixing what set 2 showed** | **9 of 10** | **11 of 11** | **2 of 2** | **14 of 15** |
| **Set 6, first run, new kinds of scam** | **10 of 11** | **10 of 10** | – | – |
| **Set 8, first run, 8 new languages** | **15 of 15** | **14 of 16** | **1 of 1** | – |

Sets 3, 6 and 8 are the fair results, because nothing had been changed after seeing them. Set 3 missed a "gate pass" fee before a flat visit. Set 6 missed someone who "sent money by mistake" and wanted it back, and gave only a mild warning for blackmail and for one of the two call-forwarding codes. All of these were fixed afterwards, so later runs don't count as a fair test.

Set 7 checks the three warnings added after set 6. On its first run it caught 7 of 7 scams, but raised a mild false alarm on 1 of 6 genuine messages (a note on how to forward calls), which was then fixed.

In set 8, two genuine bank messages got a mild false alarm on the first run: a salary credit in Malayalam and a cash withdrawal in Bengali. The first was fixed. The second still happens. Prism's scores also move a little between runs: one later run gave a mild false alarm on a Kannada OTP message that was clear before and after.

What this doesn't show:

- **Set 8 has only 4 messages for each language.** It shows that the languages work, not how accurate each one is.

- **The sets are small and made up.** Real scams change all the time, and some will be missed.
- **Parcel delivery codes still raise an alarm.** Scammers ask for these too, so this was left as it is.
- **Photos and voice were tried only a few times,** on clean computer-made samples. On the live site, papers in Telugu, Bengali and Gujarati and spoken scams in Kannada, Marathi and Punjabi were all read correctly and got a warning.
- **Loan papers and loan scams can look alike.** On 9 new examples (set 5, first run), all got the right kind of advice. In the latest run, so did 21 of the 22 older ones, which were used to make the fixes. The other one, a loan with daily payments, got scam advice.
- **Extra warnings weren't scored.** A risky message can still show a warning that doesn't fit, next to the right ones.
- Summaries were read, not scored. The Sarvam-written screen text was read through and corrected, and its numbers are tested, but no fluent speaker has checked it.

Reports are in [eval](eval). To repeat a set, run `npm run eval` with the environment variable `SET` set to a number from 1 to 8. Run one set at a time, or Sarvam's rate limit may stop it.

## Design

Ruko is painted like the back of an Indian truck, where bold lettering says STOP and watchful eyes keep harm away. The eyes read your message with you and react to the result. The art is drawn in code. Fonts are Baloo and Mukta by Ek Type.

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

Finished for the hackathon and working with live Sarvam results. Next: a test on real messages, photos and voices. The wording in every language except English still needs checking by fluent speakers.

Ruko can be wrong, and it isn't financial or legal advice. If you lost money to fraud in India, call 1930 or report it at [cybercrime.gov.in](https://cybercrime.gov.in).

The connection, voice and rate-limit code started from my other project, [Stop Procrastinating](https://github.com/Dhaksin-Kaarthick/stop-procrastinating). All examples are made up.
