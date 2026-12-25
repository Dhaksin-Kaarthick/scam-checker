"use client";
import { useEffect, useRef, useState } from "react";
import type { CheckResult } from "@/lib/check";
import { MAX_TEXT } from "@/lib/text";
import { LANGUAGES, type Language } from "@/lib/translate";
import { api, sendJson, toPage } from "./browser";
import { LoanCard } from "./loan-card";
import { VoiceButton } from "./voice-button";
import { EXAMPLES, RESULT, stepsFor, WORDS } from "./words";

type Result = CheckResult & { mock: boolean; language: Language; id: number };
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function Page() {
  const [language, setLanguage] = useState<Language>("en-IN");
  const [paper, setPaper] = useState<Language>("en-IN");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<"" | "photo" | "check">("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [voice, setVoice] = useState<"" | "loading" | "playing">("");
  const audio = useRef<HTMLAudioElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const words = WORDS[language];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  useEffect(() => {
    if (result) heading.current?.focus();
  }, [result]);

  function hush() {
    audio.current?.pause();
    audio.current = null;
    setVoice("");
  }

  async function run(from: string, to: Language) {
    hush();
    setError("");
    setBusy("check");
    try {
      const answer = await sendJson<CheckResult & { mock: boolean }>("/api/check", { text: from, language: to });
      setResult({ ...answer, language: to, id: Date.now() });
    } catch (e) {
      setResult(null);
      setError((e as Error).message);
    }
    setBusy("");
  }

  async function readPhoto(file: File) {
    const url = URL.createObjectURL(file);
    setError("");
    setBusy("photo");
    try {
      const form = new FormData();
      form.set("file", await toPage(url), "page.jpg");
      form.set("language", paper);
      const { jobId } = await api<{ jobId: string }>("/api/photo", { method: "POST", body: form });
      let read: string | null = null;
      for (let i = 0; i < 40 && read === null; i++) {
        if (i) await wait(2500);
        read = (await api<{ text: string | null }>(`/api/photo/${jobId}`)).text;
      }
      if (read === null) throw new Error("Reading the photo took too long. Please try again.");
      setText(read.slice(0, MAX_TEXT));
      if (read.length > MAX_TEXT) setError("The paper is long, so only the first part was read. Check the rest separately.");
    } catch (e) {
      setError((e as Error).message);
    }
    URL.revokeObjectURL(url);
    setBusy("");
  }

  async function listen(shown: Result) {
    if (voice) return hush();
    setVoice("loading");
    const player = new Audio();
    audio.current = player;
    const { title, note } = RESULT[shown.language][shown.level];
    const spoken = [title, note, ...shown.findings.slice(0, 4).map((f) => f.label), ...stepsFor(shown, shown.language)].filter(Boolean).join(" ").slice(0, 1500);
    try {
      const { audio: wav } = await sendJson<{ audio: string }>("/api/speak", { text: spoken, language: shown.language });
      if (audio.current !== player) return;
      player.src = `data:audio/wav;base64,${wav}`;
      player.onended = hush;
      await player.play();
      setVoice("playing");
    } catch (e) {
      if (audio.current !== player) return;
      hush();
      setError((e as Error).message);
    }
  }

  function pickLanguage(next: Language) {
    setLanguage(next);
    if (result) void run(text, next);
  }

  const shown = result && RESULT[result.language][result.level];
  return (
    <>
      <header>
        <div className="bar">
          <p className="name">Ruko</p>
          <div className="languages" role="group" aria-label="Language">
            {(Object.keys(LANGUAGES) as Language[]).map((code) => (
              <button key={code} lang={code} type="button" aria-pressed={language === code} disabled={busy !== ""} onClick={() => pickLanguage(code)}>
                {LANGUAGES[code]}
              </button>
            ))}
          </div>
        </div>
        <h1>{words.tagline}</h1>
        <p>{words.intro}</p>
      </header>

      <main>
        {error && <p className="error" role="alert">{error}</p>}
        {result && shown ? (
          <article key={result.id} className={result.level}>
            <div className="sign">
              <h2 ref={heading} tabIndex={-1}>{shown.title}</h2>
              {shown.note && <p>{shown.note}</p>}
              <button type="button" className="button" disabled={voice === "loading"} onClick={() => listen(result)}>
                {voice === "loading" ? words.preparing : voice === "playing" ? words.stop : words.listen}
              </button>
            </div>
            {result.mock && <p className="error">Test mode: these answers are made up.</p>}
            <section>
              <h2>{words.next}</h2>
              <ol>{stepsFor(result, result.language).map((step) => <li key={step}>{step}</li>)}</ol>
            </section>
            {result.findings.length > 0 && (
              <section>
                <h2>{words.signs}</h2>
                <ul className="findings">
                  {result.findings.map((finding) => (
                    <li key={finding.id}>
                      <p>{finding.label}</p>
                      {finding.quote && <blockquote>{finding.quote}</blockquote>}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {result.loan && <LoanCard found={result.loan} words={words} />}
            {result.summary && (
              <section>
                <h2>{words.what}</h2>
                <p>{result.summary}</p>
              </section>
            )}
            <button
              type="button"
              className="button main"
              disabled={busy !== ""}
              onClick={() => {
                hush();
                setResult(null);
                setText("");
                setTimeout(() => box.current?.focus());
              }}
            >
              {busy === "check" ? words.checking : words.again}
            </button>
          </article>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void run(text, language);
            }}
          >
            <label htmlFor="text">{words.label}</label>
            <textarea id="text" ref={box} rows={7} maxLength={MAX_TEXT} placeholder={words.placeholder} value={text} disabled={busy !== ""} onChange={(e) => setText(e.target.value)} />
            <button className="button main" disabled={busy !== "" || text.trim().length < 10}>
              {busy === "check" ? words.checking : words.check}
            </button>
            <div className="ways">
              <VoiceButton words={words} onText={(said) => setText((old) => (old ? `${old}\n${said}` : said).slice(0, MAX_TEXT))} onError={setError} />
              <label className={busy ? "button off" : "button"}>
                {busy === "photo" ? words.reading : words.photo}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={busy !== ""}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void readPhoto(file);
                  }}
                />
              </label>
              <label className="paper">
                {words.paperLanguage}
                <select value={paper} onChange={(e) => setPaper(e.target.value as Language)}>
                  {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                </select>
              </label>
            </div>
            <p className="try">{words.try}</p>
            <div className="examples">
              {EXAMPLES.map(({ name, text: sample }) => (
                <button key={name} type="button" disabled={busy !== ""} onClick={() => setText(sample)}>{name}</button>
              ))}
            </div>
          </form>
        )}
      </main>
      <footer>
        <p>Ruko can be wrong. What you add is sent to Sarvam AI to be checked, and Ruko doesn't save it. Don't include your own OTP, PIN or card number.</p>
      </footer>
    </>
  );
}
