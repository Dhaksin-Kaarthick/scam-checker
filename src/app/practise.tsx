"use client";
import { useState } from "react";
import type { Language } from "@/lib/translate";
import type { Mood } from "./art";
import { fill, MORE, ROUNDS } from "./more-words";

/** A short game that trains the eye. It runs on the phone and uses no credits. */
export function Practise({ language, onMood }: { language: Language; onMood: (mood: Mood) => void }) {
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const words = MORE[language];
  const total = ROUNDS.length;
  const current = ROUNDS[round];

  if (!current) {
    return (
      <section className="plate score">
        <h2>{fill(words.score, { n: score, total })}</h2>
        <p>{score >= total - 1 ? words.scoreHigh : words.scoreLow}</p>
        <button type="button" className="button main" onClick={() => { setRound(0); setScore(0); setAnswer(null); onMood("rest"); }}>{words.playAgain}</button>
      </section>
    );
  }
  const right = answer === current.fake;
  return (
    <section className="plate">
      <h2>{words.practiseTitle}</h2>
      <p>{words.practiseIntro}</p>
      <p className="count">{fill(words.message, { n: round + 1, total })}</p>
      <blockquote className="bubble">{current.text[language]}</blockquote>
      {answer === null ? (
        <div className="pair">
          {[false, true].map((fake) => (
            <button
              key={String(fake)}
              type="button"
              className={fake ? "button red" : "button green"}
              onClick={() => { setAnswer(fake); setScore(score + (fake === current.fake ? 1 : 0)); onMood(current.fake ? "high" : "none"); }}
            >
              {fake ? words.fake : words.real}
            </button>
          ))}
        </div>
      ) : (
        <div role="status">
          <h3>{right ? words.right : words.wrong} {current.fake ? words.itIsFake : words.itIsReal}</h3>
          <p>{current.why[language]}</p>
          <button type="button" className="button main" autoFocus onClick={() => { setRound(round + 1); setAnswer(null); onMood("rest"); }}>
            {round + 1 < total ? words.nextOne : words.seeScore}
          </button>
        </div>
      )}
    </section>
  );
}
