import { Audio } from "@remotion/media";
import { loadFont as loadHand } from "@remotion/google-fonts/Gaegu";
import { loadFont as loadSans } from "@remotion/google-fonts/NotoSansKR";
import { loadFont as loadJa } from "@remotion/google-fonts/KleeOne";
import React from "react";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/* "Story" look: warm paper, one continuous stage (no cuts), a hanko stamp carrying a Korean
   consonant hops along the five vowel stations and stamps them into the next kana row. */

const { fontFamily: hand } = loadHand("normal", { weights: ["700"], subsets: ["korean", "latin"] });
const { fontFamily: sans } = loadSans("normal", { weights: ["500", "700"], subsets: ["korean", "latin"] });
const { fontFamily: ja } = loadJa("normal", { weights: ["600"] });

const PAPER = "#faf6ee";
const INK = "#23201d";
const FAINT = "#b9b1a4";
const WOOD = "#e2b477";

type RowKey = "a" | "k" | "s" | "m";
const ROWS: Record<RowKey, { kana: string[]; sound: string[]; color: string; cons: string }> = {
  a: { kana: [..."あいうえお"], sound: [..."아이우에오"], color: INK, cons: "ㅇ" },
  k: { kana: [..."かきくけこ"], sound: [..."카키쿠케코"], color: "#2b4c9b", cons: "ㅋ" },
  s: { kana: [..."さしすせそ"], sound: [..."사시스세소"], color: "#d6452f", cons: "ㅅ" },
  m: { kana: [..."まみむめも"], sound: [..."마미무메모"], color: "#4f7d34", cons: "ㅁ" },
};

export type StoryBeat = { readonly text: string; readonly st: string; readonly a: number; readonly b: number };
export type StoryTimeline = {
  readonly fps: number;
  readonly total: number;
  readonly frames: number;
  readonly title: string;
  readonly audio: string;
  readonly beats: readonly StoryBeat[];
};

const X = (i: number) => 140 + i * 200;
const LINE_Y = 1000;

const wobble = (x0: number, x1: number, y: number) => {
  let d = `M${x0} ${y}`;
  for (let x = x0 + 60, i = 0; x <= x1; x += 60, i++) {
    d += ` Q${x - 30} ${y + (i % 2 ? 5 : -5)} ${x} ${y}`;
  }
  return d;
};

const HandLine: React.FC<{ y: number; draw: number; color?: string }> = ({ y, draw, color = INK }) => (
  <path d={wobble(40, 1040, y)} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
);

/** Hanko-stamp character. (x, y) = bottom centre of the stamp face. */
const Stamp: React.FC<{ x: number; y: number; cons: string; color: string; squash?: number; scale?: number; happy?: boolean }> = ({ x, y, cons, color, squash = 0, scale = 1, happy }) => (
  <g transform={`translate(${x} ${y}) scale(${scale * (1 + squash * 0.16)} ${scale * (1 - squash * 0.16)})`} stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-34 -150 Q-62 -250 0 -256 Q62 -250 34 -150 Z" fill={WOOD} />
    <circle cx="-17" cy="-205" r="6" fill={INK} stroke="none" />
    <circle cx="17" cy="-205" r="6" fill={INK} stroke="none" />
    <path d={happy ? "M-14 -184 Q0 -166 14 -184" : "M-10 -182 Q0 -174 10 -182"} fill="none" strokeWidth="5" />
    <path d="M-62 -140 Q-102 -152 -104 -186 M62 -140 Q102 -152 104 -186" fill="none" />
    <rect x="-74" y="-156" width="148" height="44" rx="12" fill={WOOD} />
    <rect x="-66" y="-112" width="132" height="112" rx="14" fill={color} />
    <text x="0" y="-26" textAnchor="middle" fontSize="92" fontWeight="700" fill="#fff" stroke="none" fontFamily={sans}>
      {cons}
    </text>
  </g>
);

const Station: React.FC<{ i: number; kana: string; sound: string; color: string; y?: number; pop?: number; size?: number; ring?: boolean }> = ({ i, kana, sound, color, y = LINE_Y, pop = 1, size = 132, ring }) => (
  <g>
    <path d={`M${X(i)} ${y - 16} v32`} stroke={INK} strokeWidth="6" strokeLinecap="round" />
    {ring ? <ellipse cx={X(i)} cy={y - 108} rx="92" ry="96" fill="none" stroke={color} strokeWidth="7" strokeDasharray="16 14" /> : null}
    <g transform={`translate(${X(i)} ${y - 62}) scale(${pop})`}>
      <text textAnchor="middle" fontSize={size} fill={color} fontFamily={ja} fontWeight="600">
        {kana}
      </text>
    </g>
    <text x={X(i)} y={y + 82} textAnchor="middle" fontSize="60" fill={color} fontFamily={hand} fontWeight="700">
      {sound}
    </text>
  </g>
);

const KANA46 = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん";

const Stage: React.FC<{ timeline: StoryTimeline; frame: number }> = ({ timeline, frame }) => {
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let cur = 0;
  timeline.beats.forEach((b, i) => {
    if (b.a <= t) cur = i;
  });
  const beat = timeline.beats[cur];
  const st = beat.st;
  const f = frame - Math.round(beat.a * fps); // frames since this beat began
  const dur = (beat.b - beat.a) * fps;
  const enter = spring({ frame: f, fps, config: { damping: 13, stiffness: 120 } });

  if (st === "hook") {
    return (
      <g>
        {[...KANA46].map((k, i) => (
          <text key={i} x={130 + (i % 8) * 117} y={500 + Math.floor(i / 8) * 130} textAnchor="middle" fontSize="80" fontFamily={ja} fill={FAINT}
            opacity={interpolate(f, [i * 0.8, i * 0.8 + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
            {k}
          </text>
        ))}
        <rect x="270" y="690" width="540" height="240" rx="40" fill={PAPER} stroke={INK} strokeWidth="6" transform={`rotate(-3 540 810)`} opacity={enter} />
        <text x="540" y="860" textAnchor="middle" fontSize="150" fontFamily={hand} fontWeight="700" fill={INK} opacity={enter}>
          46자?
        </text>
      </g>
    );
  }
  if (st === "formula") {
    return (
      <g transform={`translate(0 ${(1 - enter) * 40})`} opacity={enter}>
        <text x="290" y="820" textAnchor="middle" fontSize="300" fontFamily={ja} fill={INK}>か</text>
        <text x="290" y="960" textAnchor="middle" fontSize="70" fontFamily={hand} fill={FAINT}>모양은 암기</text>
        <path d="M480 720 h90" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <text x="810" y="770" textAnchor="middle" fontSize="130" fontFamily={sans} fontWeight="700" fill={ROWS.k.color}>ㅋ+ㅏ</text>
        <text x="810" y="960" textAnchor="middle" fontSize="70" fontFamily={hand} fill={ROWS.k.color}>소리는 공식!</text>
      </g>
    );
  }
  if (st === "learned") {
    return (
      <g>
        {(["a", "k", "s"] as const).map((key, r) => {
          const y = 560 + r * 290;
          const p = spring({ frame: f - r * 8, fps, config: { damping: 13 } });
          return (
            <g key={key} opacity={p} transform={`translate(0 ${(1 - p) * 50})`}>
              <HandLine y={y} draw={p} />
              {ROWS[key].kana.map((k, i) => (
                <Station key={k} i={i} kana={k} sound={ROWS[key].sound[i]} color={ROWS[key].color} y={y} size={108} />
              ))}
            </g>
          );
        })}
      </g>
    );
  }

  // the continuous line stage
  const lineDraw = st === "vowels" ? interpolate(f, [0, 20], [0, 1], { extrapolateRight: "clamp" }) : 1;
  let stamp: React.ReactNode = null;
  const stations = [0, 1, 2, 3, 4].map((i) => {
    let row: RowKey = "a";
    let pop = 1;
    let kana: string | undefined;
    let sound: string | undefined;
    let ring = false;
    const step = (dur * 0.92) / 5;
    if (st === "vowels") {
      pop = spring({ frame: f - i * step, fps, config: { damping: 10, stiffness: 160 } });
    } else if (st === "readk" || st === "reads") {
      const hit = i * step + step * 0.35;
      const next: RowKey = st === "readk" ? "k" : "s";
      if (f >= hit) {
        row = next;
        pop = 0.6 + 0.4 * spring({ frame: f - hit, fps, config: { damping: 8, stiffness: 200 } });
      }
    } else if (st === "same") {
      row = "k";
    } else if (st === "except") {
      row = "s";
      ring = i === 1;
    } else if (st === "ask") {
      kana = "?";
      sound = "?";
      row = "m";
      pop = spring({ frame: f - i * 4, fps, config: { damping: 9 } });
    }
    return <Station key={i} i={i} kana={kana ?? ROWS[row].kana[i]} sound={sound ?? ROWS[row].sound[i]} color={ROWS[row].color} pop={pop} ring={ring} />;
  });

  if (st === "meetk" || st === "meets" || st === "ask") {
    const key: RowKey = st === "meetk" ? "k" : st === "meets" ? "s" : "m";
    const hop = Math.abs(Math.sin((f / fps) * Math.PI * 2.2)) * 50;
    stamp = <Stamp x={interpolate(enter, [0, 1], [-160, 540])} y={700 - hop} cons={ROWS[key].cons} color={ROWS[key].color} scale={1.3} happy />;
  } else if (st === "readk" || st === "reads") {
    const key: RowKey = st === "readk" ? "k" : "s";
    const step = (dur * 0.92) / 5;
    const u = Math.max(0, f / step - 0.35); // station index under the stamp (fractional while hopping)
    const i = Math.min(4, Math.floor(u));
    const frac = u - i;
    const move = i < 4 ? interpolate(frac, [0.35, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
    const x = X(i) + (X(i + 1) - X(i)) * move;
    const first = interpolate(f, [0, step * 0.35], [640, 862], { extrapolateRight: "clamp" });
    const y = f < step * 0.35 ? first : 862 - Math.sin(move * Math.PI) * 200;
    const squash = frac < 0.2 && f >= step * 0.35 && i <= 4 && u < 4.2 ? 1 - frac / 0.2 : 0;
    stamp = <Stamp x={x} y={y} cons={ROWS[key].cons} color={ROWS[key].color} squash={squash} />;
  } else if (st === "same" || st === "except") {
    const key: RowKey = st === "same" ? "k" : "s";
    stamp = <Stamp x={st === "except" ? X(1) : 540} y={700 + Math.sin((f / fps) * 4) * 8} cons={ROWS[key].cons} color={ROWS[key].color} scale={1.05} />;
  }

  return (
    <g>
      <HandLine y={LINE_Y} draw={lineDraw} />
      {stations}
      {stamp}
      {st === "same" ? (
        <g opacity={enter}>
          {ROWS.a.kana.map((k, i) => (
            <text key={k} x={X(i)} y="1250" textAnchor="middle" fontSize="80" fontFamily={ja} fill={FAINT}>{k}</text>
          ))}
          <text x="540" y="380" textAnchor="middle" fontSize="80" fontFamily={hand} fontWeight="700" fill={INK}>순서는 그대로</text>
        </g>
      ) : null}
    </g>
  );
};

const Caption: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 1370, textAlign: "center", fontFamily: sans, fontWeight: 500, fontSize: 54, lineHeight: 1.45, color: INK, whiteSpace: "pre-line", wordBreak: "keep-all" }}>
    {text}
  </div>
);

const Page: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ backgroundColor: PAPER }}>
    {children}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1610, textAlign: "center", fontFamily: sans, fontSize: 30, color: FAINT }}>@hiraganadara</div>
  </AbsoluteFill>
);

export const Story: React.FC<{ readonly file: string; readonly timeline: StoryTimeline | null }> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!timeline) return null;
  const cur = [...timeline.beats].reverse().find((b) => b.a <= frame / fps) ?? timeline.beats[0];
  return (
    <Page>
      <Audio src={staticFile(timeline.audio)} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        <Stage timeline={timeline} frame={frame} />
      </svg>
      <Caption text={cur.text} />
    </Page>
  );
};

export const StoryThumb: React.FC<{ readonly line1: string; readonly line2: string }> = ({ line1, line2 }) => (
  <Page>
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <text x="540" y="520" textAnchor="middle" fontSize="150" fontFamily={hand} fontWeight="700" fill={INK}>{line1}</text>
      <text x="540" y="690" textAnchor="middle" fontSize="150" fontFamily={hand} fontWeight="700" fill={ROWS.k.color}>{line2}</text>
      <Stamp x={540} y={1090} cons="ㅋ" color={ROWS.k.color} scale={1.35} happy />
      <HandLine y={1300} draw={1} />
      {ROWS.k.kana.map((k, i) => (
        <Station key={k} i={i} kana={k} sound={ROWS.k.sound[i]} color={ROWS.k.color} y={1300} />
      ))}
    </svg>
  </Page>
);
