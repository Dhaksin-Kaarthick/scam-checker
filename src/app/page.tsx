"use client";
import { useEffect, useRef, useState } from "react";
import type { CheckResult } from "@/lib/check";
import { markText } from "@/lib/mark";
import { MAX_TEXT } from "@/lib/text";
import { isLanguage, LANGUAGES, pickFrom, type Language } from "@/lib/translate";
import { Eye, Icon, Lotus, type Mood } from "./art";
import { api, readRecording, sendJson, toPage } from "./browser";
import { errorIn, EXTRA } from "./extra-words";
import { EXAMPLE_LOAN, LoanCard } from "./loan-card";
import { fill, MORE } from "./more-words";
import { Paid } from "./paid";
import { Practise } from "./practise";
import { VoiceButton } from "./voice-button";
import { EXAMPLES, RESULT, stepsFor, WORDS } from "./words";

type Result = CheckResult & { mock: boolean; language: Language; text: string; id: number };
const VIEWS = { check: "navCheck", practise: "navPractise", loan: "navLoan", paid: "navPaid" } as const;
type View = keyof typeof VIEWS;
const LANGUAGE_KEY = "ruko-language";
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function Page() {
  const [view, setView] = useState<View>("check");
  const [language, setLanguage] = useState<Language>("en-IN");
  const [paper, setPaper] = useState<Language>("en-IN");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<"" | "photo" | "recording" | "check">("");
  const [heard, setHeard] = useState({ done: 0, total: 0 });
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [voice, setVoice] = useState<"" | "loading" | "playing">("");
  const [gameMood, setGameMood] = useState<Mood>("rest");
  const audio = useRef<HTMLAudioElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const board = useRef<HTMLElement>(null);
  const words = WORDS[language];
  const more = MORE[language];

  const extra = EXTRA[language];

  useEffect(() => {
    // The last choice, or else the phone's own language.
    const saved = localStorage.getItem(LANGUAGE_KEY);
    const first = isLanguage(saved) ? saved : pickFrom(navigator.languages);
    if (first) {
      setLanguage(first);
      setPaper(first);
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = language.replace("od-", "or-");
  }, [language]);
  useEffect(() => {
    if (result) heading.current?.focus();
  }, [result]);
  useEffect(() => {
    // The painted eyes follow the pointer.
    const look = (event: PointerEvent) => {
      const middle = innerWidth / 2;
      board.current?.style.setProperty("--look", String(Math.max(-1, Math.min(1, (event.clientX - middle) / middle))));
      board.current?.style.setProperty("--dip", String(Math.min(1, event.clientY / innerHeight)));
    };
    addEventListener("pointermove", look, { passive: true });
    return () => removeEventListener("pointermove", look);
  }, []);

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
      setResult({ ...answer, language: to, text: from, id: Date.now() });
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

  async function hearRecording(file: File) {
    setError("");
    setHeard({ done: 0, total: 0 });
    setBusy("recording");
    try {
      const { text: said, shortened } = await readRecording(file, (done, total) => setHeard({ done, total }));
      setText(said.slice(0, MAX_TEXT));
      if (shortened || said.length > MAX_TEXT) setError(more.cutShort);
    } catch (e) {
      setError((e as Error).message);
    }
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

  /** The user's own message is left out, because it may hold private details. */
  function shareText(shown: Result) {
    const { title } = RESULT[shown.language][shown.level];
    return [`${MORE[shown.language].shareFrom} ${title}`, ...shown.findings.slice(0, 4).map((f) => `• ${f.label}`), ...stepsFor(shown, shown.language), location.origin].join("\n");
  }

  function pickLanguage(next: Language) {
    setLanguage(next);
    // A Telugu paper read as English comes out garbled, but an English one read as Telugu is fine.
    setPaper(next);
    localStorage.setItem(LANGUAGE_KEY, next);
    if (result) void run(result.text, next);
  }

  function pickView(next: View) {
    hush();
    setError("");
    setGameMood("rest");
    setView(next);
  }

  const shown = result && RESULT[result.language][result.level];
  const mood: Mood = view === "practise" ? gameMood : view !== "check" ? "rest" : busy ? "read" : (result?.level ?? "rest");
  return (
    <>
      <header ref={board}>
        <label className="languages">
          <span aria-hidden="true">अ A</span>
          <select aria-label="Language" value={language} disabled={busy !== ""} onChange={(e) => pickLanguage(e.target.value as Language)}>
            {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
          </select>
        </label>
        <div className="tailgate">
          <Eye mood={mood} />
          <h1><span className="name">Ruko</span></h1>
          <Eye mood={mood} flip />
        </div>
        <p className="tagline">{words.tagline}</p>
        <nav aria-label="Ruko">
          {(Object.keys(VIEWS) as View[]).map((item) => (
            <button key={item} type="button" className={item} aria-current={view === item ? "page" : undefined} disabled={busy !== ""} onClick={() => pickView(item)}>
              {more[VIEWS[item]]}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {error && <p className="error" role="alert">{errorIn(language, error)}</p>}
        {view === "practise" && <Practise language={language} onMood={setGameMood} />}
        {view === "loan" && <LoanCard found={EXAMPLE_LOAN} language={language} title={more.loanTitle} help={more.loanIntro} />}
        {view === "paid" && <Paid language={language} checked={result && result.level !== "none" ? result.text : ""} />}
        {view === "check" && result && shown && (
          <article key={result.id} className={result.level}>
            <div className="sign">
              <h2 ref={heading} tabIndex={-1}>{shown.title}</h2>
              {shown.note && <p>{shown.note}</p>}
              <div className="actions">
                <button type="button" className="button" disabled={voice === "loading"} onClick={() => listen(result)}>
                  <Icon name={voice === "playing" ? "stop" : "sound"} />
                  {voice === "loading" ? words.preparing : voice === "playing" ? words.stop : words.listen}
                </button>
                <a className="button" href={`https://wa.me/?text=${encodeURIComponent(shareText(result))}`} target="_blank" rel="noreferrer"><Icon name="send" />{more.share}</a>
              </div>
            </div>
            {result.mock && <p className="error">Test mode: these answers are made up.</p>}
            <section className="plate">
                  <h2>{words.next}</h2>
                  <ol>{stepsFor(result, result.language).map((step) => <li key={step}>{step}</li>)}</ol>
                  {result.level === "high" && stepsFor(result, result.language) === shown.steps && <button type="button" className="link" onClick={() => pickView("paid")}>{more.navPaid}</button>}
                </section>
            <div className={result.findings.length ? "columns" : undefined}>
                {result.findings.length > 0 && (
                  <section className="plate">
                    <h2>{words.signs}</h2>
                    <ul className="findings">
                      {result.findings.map((finding, i) => (
                        <li key={finding.id}><b className="badge">{i + 1}</b><p>{finding.label}</p></li>
                      ))}
                    </ul>
                  </section>
                )}
                <section className="plate">
                  <h2>{more.yourMessage}</h2>
                  {result.findings.some((f) => f.quote) && <p className="small">{more.marked}</p>}
                  <p className="bubble">
                    {markText(result.text, result.findings.map((f) => f.quote)).map((piece, i) =>
                      piece.signs.length ? <mark key={i}>{piece.text}<span className="tags">{piece.signs.map((n) => <b key={n} className="badge">{n}</b>)}</span></mark> : <span key={i}>{piece.text}</span>,
                    )}
                  </p>
                  {result.summary && <><h3>{words.what}</h3><p>{result.summary}</p></>}
                </section>
            </div>
            {result.loan && <LoanCard found={result.loan} language={result.language} title={words.loan} help={words.loanHelp} />}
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
        )}
        {view === "check" && !result && (
          <form
            className="plate"
            aria-busy={busy !== ""}
            onSubmit={(e) => {
              e.preventDefault();
              void run(text, language);
            }}
          >
            <label htmlFor="text">{words.label}</label>
            <p id="intro">{words.intro}</p>
            <div className={busy ? "slate reading" : "slate"}>
              <textarea id="text" ref={box} rows={5} maxLength={MAX_TEXT} aria-describedby="intro" placeholder={words.placeholder} value={text} disabled={busy !== ""} onChange={(e) => setText(e.target.value)} />
            </div>
            <div className="ways">
              <VoiceButton words={words} onText={(said) => setText((old) => (old ? `${old}\n${said}` : said).slice(0, MAX_TEXT))} onError={setError} />
              <label className={busy ? "button off" : "button"}>
                <Icon name="wave" />
                {busy === "recording" ? fill(more.hearing, { done: heard.done, total: heard.total || "…" }) : more.recording}
                <input
                  type="file"
                  accept="audio/*,.m4a,.mp3,.wav,.ogg,.opus,.aac,.amr,.3gp"
                  className="hidden"
                  disabled={busy !== ""}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void hearRecording(file);
                  }}
                />
              </label>
              <label className={busy ? "button off" : "button"}>
                <Icon name="camera" />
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
            </div>
            <button className="button main" disabled={busy !== "" || text.trim().length < 10}>
              {busy === "check" ? words.checking : words.check}
            </button>
            <label className="paper">
              {words.paperLanguage}
              <select value={paper} onChange={(e) => setPaper(e.target.value as Language)}>
                {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </label>
            <p className="try">{words.try}</p>
            <div className="examples">
              {EXAMPLES.map(({ text: sample }, i) => (
                <button key={sample} type="button" className="link" disabled={busy !== ""} onClick={() => setText(sample)}>{extra.examples[i]}</button>
              ))}
            </div>
          </form>
        )}
      </main>
      <footer>
        <Lotus />
        <p className="slogan">{more.slogan}</p>
        <p>{extra.footer}</p>
      </footer>
    </>
  );
}
