# Submission text

Ready to copy. Nothing here has been posted or sent.

## Links

- Live app: https://ruko-scam-checker.vercel.app
- Code: https://github.com/Dhaksin-Kaarthick/scam-checker
- Demo video: https://github.com/Dhaksin-Kaarthick/scam-checker/blob/main/docs/ruko-demo.mp4 (use the YouTube link instead once it's uploaded)

## Before the final submission

- [ ] The final submission details from Discord are followed
- [ ] The demo video is on YouTube as Public or Unlisted, and its link is above
- [ ] The last leaderboard update is sent before 12 AM on Dec 30
- [ ] The app was tried once on a real phone

## One line

Ruko checks a suspicious message, call or loan paper, and tells Indian families, aloud and in their own language, whether to stop before they pay.

## Short description

A scammer wants one thing: that you act before you think. Ruko ("stop" in Hindi) gives you that moment back.

Paste a message, say what the caller told you, add a call recording, or photograph a loan paper. Ruko answers "Stop", "Be careful" or "No warning signs found". It marks the exact lines that worried it, reads the advice aloud, and lets you send the warning to family on WhatsApp. For a loan, it works out the real yearly cost: a loan sold as "20% flat" can really cost about 45.5%.

It works in 11 languages: English, Hindi, Tamil, Telugu, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi and Odia.

## How it uses Sarvam

- **Prism** judges each warning sign and picks the line that shows it. Fixed rules turn its scores into the answer, so no generated text decides it.
- **Saaras** listens to a spoken description or a call recording.
- **Document AI** reads a photo of a paper.
- **Bulbul** reads the answer aloud, with a voice for each language.
- **Sarvam 105B** writes a short summary.
- **Sarvam Translate** puts the summary in the user's language.

## Why it can be trusted

- It never says "safe". If Prism's answer is incomplete, it shows an error, not a good result.
- Quotes are copied from your own message, never written by the model.
- On the first run of 32 new messages in 8 languages, all 15 scams and the one bad loan got a warning. 14 of 16 genuine messages got no false alarm. The messages were made up, and every report is in the code.

## What's next

Testing with real messages and real families, and a check of the wording by fluent speakers of each language.

## Social posts

Add a screenshot or the demo video. Each post counts once.

### LinkedIn

> "Your account will be blocked today. Tell me the OTP."
>
> Scam messages work because they rush you. So I built Ruko, which means "stop" in Hindi.
>
> Paste a message, add a call recording or photograph a loan paper. Ruko marks the risky lines, explains them aloud and tells you what to do next, in 11 Indian languages.
>
> It also shows what a loan really costs. In one example, "20% flat" turned out to be about 45.5% a year.
>
> Built with Sarvam Prism, Saaras, Bulbul, Document AI, Translate and Sarvam 105B.
>
> Try it: https://ruko-scam-checker.vercel.app
>
> @SarvamAI @SarvamForDevs #SarvamYearEndHackathon

### X

> Scams work by rushing you. Ruko makes you stop.
>
> Paste a message, add a call recording or photograph a loan paper. It marks the risky lines and explains them aloud in 11 Indian languages.
>
> https://ruko-scam-checker.vercel.app
>
> @SarvamAI @SarvamForDevs #SarvamYearEndHackathon

## Notes for the Sarvam product feedback form

These all happened while building Ruko. The form is at https://tally.so/r/EqK2bo and adds 10 points once.

- **Good:** Prism gives a probability for each question, so the app can use its own rules and limits. It worked in all 11 languages with English questions.
- **Good:** Bulbul's voices were clear in the 8 languages added last. Saaras heard them back almost word for word.
- **Could be better:** Prism's score for the same message can change between runs. One went from under 30% to 66%.
- **Could be better:** the docs don't list the Bulbul v4 voices for every language. The full list only showed up in an error message.
- **Could be better:** Saaras can invent words when a recording is silent, so the app has to skip silent parts first.
- **Could be better:** Sarvam 105B sometimes returned an empty or cut-off answer when asked for a long JSON list.
