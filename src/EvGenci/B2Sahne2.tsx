// Ev Genci Kerem · Bölüm 2 · Sahne 2 "Alternatif iş ilanları" (ertesi sabah, aynı oda).
// 2.1 geniş: sabah, "Neyse, bunu geçelim." · 2.2 ekran: dört ilan kartı · 2.3 yakın: "Esnek çalışma saatleri güzelmiş."
// 2.4 hayal: pencerede güneş ve ay döner, saat çılgınca ilerler, Kerem her turda biraz daha çöker
// 2.5 gerçeğe dönüş: kameraya yan bakış, "Saatler esniyor da çalışan kopuyor herhalde."
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Expression } from "../Cast/characters";
import { KEREM_EV } from "../Cast/evgenci";
import { resetIds } from "../Cast/paint";
import { Grade, SANS } from "../Kit/Look";
import { Face, HANDS_LOW, Screen } from "./b2common";
import { DialogAudio, Line, lineEnd, Subtitle, talkAt } from "./dialog";
import {
  Actor,
  clamp01,
  easeIn,
  easeInOut,
  easeOut,
  Layer,
  range,
  smooth01,
} from "./props";
import { DEADPAN } from "./Sahne2";
import { Desk, FOCUS, Room, TYPE_BACK, TYPE_FRONT } from "./Sahne4";
import { HOPEFUL } from "./Sahne6";

const k = (from: number, to: number, at: number, text: string): Line => ({
  who: "kerem",
  ep: 2,
  from,
  to,
  at,
  text,
});
export const B2S2_LINES: Line[] = [
  k(17.6, 19.0, 0.4, "Neyse, bunu geçelim."),
  k(19.4, 21.16, 8.6, "Esnek çalışma saatleri güzelmiş."),
  // yeniden kaydedilen replik (özgün metindeki "Saatler esniyor da…" yerine)
  {
    ...k(0.02, 3.8, 14.65, "Yani esnek derken… mesai hiç bitmiyor."),
    src: "ev-genci-2/kerem-mesai.mp3",
    words: [
      { w: "Yani", start: 0.144, end: 0.48 },
      { w: "esnek", start: 0.8, end: 1.2 },
      { w: "derken", start: 1.32, end: 2.04 },
      { w: "mesai", start: 2.32, end: 2.8 },
      { w: "hiç", start: 2.88, end: 3.12 },
      { w: "bitmiyor", start: 3.2, end: 3.8 },
    ],
  },
];
const L = B2S2_LINES;
const fr = (s: number) => Math.round(s * 30);

export const B2S2 = {
  genis: 0,
  ekran: fr(2.0),
  yuz: fr(L[1].at - 0.2),
  hayal: fr(lineEnd(L[1]) + 0.2),
  donus: fr(L[2].at - 0.25),
  son: fr(lineEnd(L[2]) + 0.75),
};
export const B2SAHNE2_FRAMES = B2S2.son;

const TEA = 0.85; // sabah çayı (Sahne 3'te biter)
const MORNING = 9.1; // duvar saati

// ---------- gökyüzü: saat (0…24) → pencerede güneş/ay, odada ışık rengi ----------
export const night = (h: number) =>
  clamp01((Math.cos((2 * Math.PI * h) / 24) + 0.35) / 1.0);
const golden = (h: number) => {
  const d = (a: number) =>
    Math.min(
      Math.abs((((h - a) % 24) + 24) % 24),
      24 - Math.abs((((h - a) % 24) + 24) % 24),
    );
  return Math.max(
    Math.exp(-(d(18.3) ** 2) / 1.6),
    0.7 * Math.exp(-(d(6.4) ** 2) / 1.2),
  );
};
export const Sky: React.FC<{ h: number }> = ({ h }) => {
  const a = (Math.PI * (h - 6)) / 12; // 6'da doğar, 12'de tepede, 18'de batar
  const sun = [90 + 170 * Math.cos(Math.PI - a), 1010 - 640 * Math.sin(a)];
  const moon = [90 + 170 * Math.cos(-a), 1010 + 640 * Math.sin(a)];
  return (
    <>
      <rect
        x={-40}
        y={240}
        width={260}
        height={760}
        fill="#ff9a52"
        opacity={0.55 * golden(h)}
      />
      <circle cx={sun[0]} cy={sun[1]} r={120} fill="#fff1b8" opacity={0.35} />
      <circle cx={sun[0]} cy={sun[1]} r={58} fill="#ffe27a" />
      <circle cx={moon[0]} cy={moon[1]} r={46} fill="#eef2ff" />
      <circle
        cx={moon[0] + 18}
        cy={moon[1] - 10}
        r={40}
        fill="#22304d"
        opacity={0.9}
      />
    </>
  );
};
/** Odanın ışık tonu (saat): sabah/akşam turuncusu, gece lacivert (Room eve ile) */
export const Tint: React.FC<{ h: number; k?: number }> = ({ h, k = 1 }) => (
  <>
    <AbsoluteFill
      style={{
        background: "#ff8a3c",
        mixBlendMode: "soft-light",
        opacity: 0.55 * golden(h) * k,
      }}
    />
    <AbsoluteFill
      style={{
        background: "#0c1330",
        mixBlendMode: "multiply",
        opacity: 0.45 * night(h) * k,
      }}
    />
  </>
);

// ---------- 2.1 / 2.4 geniş plan (arkadan) ----------
/** Geniş plan (arkadan). tea: bardaktaki çay · papers: masada biriken kâğıt sayısı · dx: Kerem'in yatay kayması (hızlandırma) */
export const Wide: React.FC<{
  f: number;
  h: number;
  slump?: number;
  speed?: number;
  z?: number;
  tea?: number;
  papers?: number;
  dx?: number;
}> = ({ f, h, slump = 0, speed = 1, z = 1, tea = TEA, papers = 0, dx = 0 }) => {
  const eve = night(h);
  const base = TYPE_BACK((f * speed) / 2.2);
  const pose = {
    ...base,
    head: { pitch: 8 + 34 * slump, roll: 10 * slump },
    shrug: -8 * slump,
  };
  return (
    <AbsoluteFill
      style={{ transform: `scale(${z})`, transformOrigin: "600px 1000px" }}
    >
      <Layer blur={2}>
        <Room
          f={f}
          eve={eve}
          win={<Sky h={h} />}
          clock={h}
          glow={0.6 + 0.6 * eve}
        />
        <Desk y={1430} screen f={f * speed} eve={eve} tea={tea} />
        {Array.from({ length: Math.floor(papers) }, (_, i) => (
          <rect
            key={i}
            x={20 + ((i * 37) % 23)}
            y={1422 - i * 7}
            width={150}
            height={8}
            fill={i % 2 ? "#f4f1ea" : "#e6e1d6"}
            transform={`rotate(${((i * 53) % 9) - 4} ${95} ${1426 - i * 7})`}
          />
        ))}
      </Layer>
      <Actor
        c={KEREM_EV}
        pose={pose}
        expr={FOCUS}
        x={430 + dx}
        y={640 + 70 * slump}
        s={1.75}
        rim="rgba(156,199,255,0.55)"
      />
      <Layer>
        {/* sandalye sırtı */}
        <path
          d="M290 1150 Q430 1118 570 1150 L590 1600 Q430 1630 270 1600 Z"
          fill="#2c3036"
        />
        <path
          d="M290 1150 Q430 1118 570 1150"
          fill="none"
          stroke="#4a5058"
          strokeWidth={10}
        />
        <rect x={230} y={1600} width={400} height={70} rx={24} fill="#24282d" />
        <rect x={418} y={1668} width={26} height={200} fill="#1a1d21" />
        <path
          d="M250 1880 L431 1850 L612 1880"
          fill="none"
          stroke="#1a1d21"
          strokeWidth={22}
          strokeLinecap="round"
        />
      </Layer>
      <Tint h={h} />
    </AbsoluteFill>
  );
};

const ShotMorning: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Wide
      f={f}
      h={MORNING + f / 30 / 60}
      z={1 + 0.06 * easeInOut(f / (B2S2.ekran - B2S2.genis))}
    />
  );
};

// ---------- 2.2 ekran: dört ilan kartı ----------
type Card = {
  title: string;
  meta: string;
  line: string;
  fine?: string;
  ft?: number;
  t: number;
};
const CARDS: Card[] = [
  {
    title: "Satış Destek Uzmanı",
    meta: "İstanbul · Tam zamanlı",
    line: "Deneyim şartı yoktur.",
    fine: "*Deneyimli adaylar tercih sebebidir.",
    ft: 2.95,
    t: 2.15,
  },
  {
    title: "Operasyon Asistanı",
    meta: "İstanbul · Tam zamanlı",
    line: "Rekabetçi maaş.",
    t: 3.55,
  },
  {
    title: "Pazarlama Uzman Yardımcısı",
    meta: "Hibrit · Tam zamanlı",
    line: "Esnek çalışma saatleri.",
    fine: "*Mesai bitişi: iş bitince.",
    ft: 6.75,
    t: 4.55,
  },
  {
    title: "Proje Koordinatörü",
    meta: "İstanbul · Tam zamanlı",
    line: "Yoğun çalışma temposuna uyum sağlayabilmek.",
    t: 5.55,
  },
];
export const B2S2_CARD_TIMES = CARDS.map((c) => c.t);
const PICK_T = 6.3; // "Esnek çalışma saatleri" işaretlenir, kamera karta yaklaşır; ardından notu belirir (ft)

const ShotCards: React.FC = () => {
  const lf = useCurrentFrame();
  const t = (lf + B2S2.ekran) / 30;
  const z = 1.12 + 0.05 * range(lf, 0, B2S2.yuz - B2S2.ekran);
  const pick = easeOut(range(t, PICK_T, PICK_T + 0.3));
  // seçilen karta yaklaş (kart 3 ekranda ~y=1113): not okunacak kadar büyür
  const zk = easeInOut(range(t, PICK_T, PICK_T + 0.6));
  return (
    <AbsoluteFill
      style={{
        transform: `translateY(${-200 * zk}px) scale(${1 + 0.2 * zk})`,
        transformOrigin: "540px 1113px",
      }}
    >
      <Screen z={z} origin="540px 900px" right="Önerilen ilanlar">
        {CARDS.map((c, i) => {
          const p = easeOut(range(t, c.t, c.t + 0.32));
          if (p <= 0) return null;
          const y = 410 + i * 290;
          const fine = c.fine ? easeOut(range(t, c.ft!, c.ft! + 0.35)) : 0;
          const hl = i === 2 ? pick : 0;
          const dim = i !== 2 ? 1 - 0.45 * pick : 1;
          return (
            <g
              key={i}
              transform={`translate(${(1 - p) * 700} 0)`}
              opacity={p * dim}
            >
              <rect
                x={70}
                y={y}
                width={940}
                height={260}
                rx={20}
                fill="#ffffff"
                stroke={hl > 0 ? "#e0a82e" : "#d3dcea"}
                strokeWidth={hl > 0 ? 6 * hl : 2}
              />
              <rect
                x={100}
                y={y + 30}
                width={90}
                height={90}
                rx={16}
                fill={["#d9e3f2", "#e6dcf2", "#dcf0e4", "#f2e6d9"][i]}
              />
              <text
                x={215}
                y={y + 70}
                fontFamily={SANS}
                fontSize={38}
                fontWeight={800}
                fill="#1f2a44"
              >
                {c.title}
              </text>
              <text
                x={215}
                y={y + 112}
                fontFamily={SANS}
                fontSize={27}
                fill="#6b7890"
              >
                {c.meta}
              </text>
              {hl > 0 ? (
                <rect
                  x={92}
                  y={y + 148}
                  width={20 + c.line.length * 23.5}
                  height={58}
                  rx={8}
                  fill="#ffd65a"
                  opacity={0.85 * hl}
                />
              ) : null}
              <text
                x={100}
                y={y + 190}
                fontFamily={SANS}
                fontSize={c.line.length > 30 ? 34 : 40}
                fontWeight={800}
                fill={i === 0 ? "#2f7a46" : "#1f2a44"}
              >
                {i === 0 ? "✓ " : ""}
                {c.line}
              </text>
              {c.fine ? (
                <text
                  x={104}
                  y={y + 240}
                  fontFamily={SANS}
                  fontSize={i === 2 ? 42 : 27}
                  fontWeight={i === 2 ? 800 : 400}
                  fontStyle="italic"
                  fill={i === 2 ? "#b8332c" : "#8a93a5"}
                  opacity={fine}
                >
                  {c.fine}
                </text>
              ) : null}
            </g>
          );
        })}
      </Screen>
    </AbsoluteFill>
  );
};

// ---------- 2.4 hayal ----------
const DREAM_HOURS = 72; // üç gün
const ShotDream: React.FC = () => {
  const lf = useCurrentFrame();
  const n = B2S2.donus - B2S2.hayal;
  const u = lf / n;
  const h = MORNING + DREAM_HOURS * easeIn(u);
  const slump = smooth01(range(h, MORNING, MORNING + DREAM_HOURS)) ** 0.8;
  const flash = 1 - smooth01(range(lf, 0, 8)); // hayale giriş parlaması
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{ filter: "saturate(1.4) sepia(0.12) brightness(1.04)" }}
      >
        <Wide
          f={lf + B2S2.hayal}
          h={h}
          slump={slump}
          speed={1 + 5 * u}
          z={1.04}
        />
      </AbsoluteFill>
      {/* hayal çerçevesi: sıcak, yumuşak kenarlar */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(70% 55% at 50% 45%, rgba(255,214,140,0) 55%, rgba(255,200,120,0.55) 100%)",
        }}
      />
      <AbsoluteFill style={{ background: "#fff6dc", opacity: 0.8 * flash }} />
    </AbsoluteFill>
  );
};

const SIDE: Expression = { ...DEADPAN, look: [-1.3, 0.1], eyeOpen: 0.58 };

export const B2Sahne2: React.FC = () => {
  resetIds();
  const f = useCurrentFrame();
  const t = f / 30;
  const seq = (a: number, b: number, node: React.ReactNode) => (
    <Sequence from={a} durationInFrames={b - a}>
      {node}
    </Sequence>
  );
  const talk = talkAt(L, "kerem", f);
  const faceExpr: Expression =
    t < L[1].at ? { ...HOPEFUL, look: [0, 0.9] } : HOPEFUL;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {seq(B2S2.genis, B2S2.ekran, <ShotMorning />)}
      {seq(B2S2.ekran, B2S2.yuz, <ShotCards />)}
      {seq(
        B2S2.yuz,
        B2S2.hayal,
        <Face
          f={f}
          expr={faceExpr}
          talk={talk}
          eve={0}
          push={1.04 + 0.08 * easeInOut(range(f, B2S2.yuz, B2S2.hayal))}
          glow={0.22}
        />,
      )}
      {seq(B2S2.hayal, B2S2.donus, <ShotDream />)}
      {seq(
        B2S2.donus,
        B2S2.son,
        <Face
          f={f}
          expr={SIDE}
          talk={talk}
          eve={0}
          toCam={1}
          pose={{
            ...TYPE_FRONT(0, 0),
            head: { pitch: 4, yaw: 14 },
            r: HANDS_LOW,
            l: HANDS_LOW,
          }}
          push={1.1 + 0.05 * easeInOut(range(f, B2S2.donus, B2S2.son))}
          blink={
            f > fr(lineEnd(L[2]) + 0.2) && f < fr(lineEnd(L[2]) + 0.2) + 4
              ? 1
              : 0
          }
          glow={0.16}
        />,
      )}
      <Grade vignette={0.6} />
      <Subtitle lines={L} f={f} />
      <DialogAudio lines={L} />
    </AbsoluteFill>
  );
};
