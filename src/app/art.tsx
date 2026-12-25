const PATHS = {
  mic: "M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5",
  camera: "M3 8h4l2-3h6l2 3h4v12H3ZM12 17.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  wave: "M3 10v4M7 6v12M11 9v6M15 4v16M19 8v8",
  sound: "M4 9.5v5h4l5 4.5V5L8 9.5ZM16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11",
  stop: "M7 7h10v10H7Z",
  send: "M4 12 20 4l-5 16-3.5-6.5Z",
  phone: "M6 3h4l1.5 5L9 10a12 12 0 0 0 5 5l2-2.5 5 1.5v4a2.5 2.5 0 0 1-2.8 2.5A17 17 0 0 1 3.500 5.800 2.500 2.500 0 0 1 6 3Z",
  copy: "M9 9h11v11H9ZM5 15H4V4h11v1",
} as const;

export const Icon = ({ name }: { name: keyof typeof PATHS }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
);

export type Mood = "rest" | "read" | "high" | "careful" | "none";

/** The painted eye that trucks carry to keep harm away. The pupil follows --look, set by the page. */
export function Eye({ mood, flip = false }: { mood: Mood; flip?: boolean }) {
  return (
    <svg className={`eye ${mood}${flip ? " flip" : ""}`} viewBox="0 0 200 130" aria-hidden="true">
      <g className="brow">
        <path d="M18 40C52 4 128-4 184 28 130 14 66 20 18 40Z" fill="#ffb912" />
      </g>
      <path d="M8 80C50 28 138 22 192 72 146 118 58 124 8 80Z" fill="#161616" />
      <path className="white" d="M20 79C58 40 134 34 178 72 138 106 62 112 20 79Z" fill="#fff" />
      <g className="pupil">
        <circle cx="101" cy="74" r="29" fill="#0a6b7c" />
        <circle cx="101" cy="74" r="29" fill="none" stroke="#ffb912" strokeWidth="5" strokeDasharray="5 6" />
        <circle cx="101" cy="74" r="15" fill="#161616" />
        <circle cx="93" cy="65" r="6" fill="#fff" />
      </g>
      <path className="lid" d="M6 80C48 26 138 20 194 72 140 44 60 48 6 80Z" fill="#e0243a" />
      <g fill="#ffb912"><circle cx="58" cy="124" r="3.5" /><circle cx="80" cy="129" r="4.5" /><circle cx="104" cy="130" r="4.5" /><circle cx="128" cy="126" r="3.5" /></g>
    </svg>
  );
}

/** A painted lotus, for the middle of the boards. */
export const Lotus = () => (
  <svg className="lotus" viewBox="0 0 120 62" aria-hidden="true">
    <path d="M60 58C36 58 10 48 4 24c16 0 30 6 40 16C40 26 46 12 60 2c14 10 20 24 16 38 10-10 24-16 40-16-6 24-32 34-56 34Z" fill="#ff5d8f" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
    <path d="M60 56C48 46 46 26 60 10c14 16 12 36 0 46ZM60 56C44 56 26 48 16 32c18 4 34 12 44 24ZM60 56c16 0 34-8 44-24-18 4-34 12-44 24Z" fill="#ffd0de" />
  </svg>
);
