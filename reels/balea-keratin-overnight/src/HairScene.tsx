import React from "react";
import { interpolate, random, useCurrentFrame, Easing } from "remotion";

// مشهد خصل شعر مرسومة بالكود (مفيش تصوير ولا وشوش)
// night: الهوك (الشعر على المخدة + شرار احتكاك عند الأطراف)
// day: طريقة الاستخدام (نقط الفلويد بتنزل على الأطراف + لمعة بتعدي على الخصل)

type Props = {
  theme: "night" | "day";
  width: number;
  height: number;
  local: number; // الفريم جوه المشهد
  dur: number;
};

const N = 18;
const VB_W = 1000;
const VB_H = 620;

const strandPath = (i: number, frame: number) => {
  const t = i / (N - 1);
  const x0 = -30;
  const y0 = 70 + t * 150;
  const x3 = 700 + t * 170 + Math.sin(frame / 22 + i) * 8;
  const y3 = 360 + t * 150 + Math.cos(frame / 26 + i * 0.7) * 6;
  const wave = Math.sin(frame / 30 + i * 0.45) * 22;
  const x1 = 260 + t * 40;
  const y1 = y0 - 60 + wave;
  const x2 = 480 + t * 90;
  const y2 = y3 + 40 - wave;
  return { d: `M ${x0} ${y0} C ${x1} ${y1}, ${x2} ${y2}, ${x3} ${y3}`, end: { x: x3, y: y3 } };
};

export const HairScene: React.FC<Props> = ({ theme, width, height, local, dur }) => {
  const frame = useCurrentFrame();
  const night = theme === "night";
  const strandColor = night ? "#6B4A3A" : "#5A3C2E";
  const strandHi = night ? "#9C7360" : "#8C6550";

  const strands = Array.from({ length: N }, (_, i) => strandPath(i, frame));

  // لمعة بتعدي على الخصل في مشهد الاستخدام بعد ما النقط تنزل
  const gloss = interpolate(local, [dur * 0.45, dur * 0.85], [-0.3, 1.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  return (
    <svg width={width} height={height} viewBox={`0 0 ${VB_W} ${VB_H}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="satin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={night ? "#3B4290" : "#F4DCE5"} />
          <stop offset="0.5" stopColor={night ? "#5560B5" : "#FBEFF3"} />
          <stop offset="1" stopColor={night ? "#2E347A" : "#EBC9D6"} />
        </linearGradient>
        <linearGradient id="gloss" x1="0" y1="0" x2="1" y2="0">
          <stop offset={Math.max(0, gloss - 0.12)} stopColor="rgba(255,255,255,0)" />
          <stop offset={Math.min(1, Math.max(0, gloss))} stopColor="rgba(255,240,230,0.85)" />
          <stop offset={Math.min(1, gloss + 0.12)} stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>

      {/* المخدة */}
      {night && <rect x={-80} y={300} width={VB_W + 160} height={380} rx={120} fill="url(#satin)" />}
      {night && <path
        d={`M -60 360 Q ${VB_W / 2} ${330 + Math.sin(frame / 35) * 8} ${VB_W + 60} 370`}
        stroke={night ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.8)"}
        strokeWidth={6}
        fill="none"
      />}

      {/* الخصل */}
      {strands.map((s, i) => (
        <path
          key={`s${i}`}
          d={s.d}
          stroke={i % 3 === 0 ? strandHi : strandColor}
          strokeWidth={9 - (i % 4)}
          strokeLinecap="round"
          fill="none"
        />
      ))}
      {!night &&
        strands.map((s, i) => (
          <path key={`g${i}`} d={s.d} stroke="url(#gloss)" strokeWidth={5} strokeLinecap="round" fill="none" />
        ))}

      {/* night: أطراف متقصفة + شرار احتكاك */}
      {night &&
        strands.map((s, i) =>
          [0, 1, 2].map((k) => {
            const a = random(`a${i}-${k}`) * Math.PI * 1.2 - 0.6 + Math.sin(frame / 6 + i + k) * 0.25;
            const r = 26 + random(`r${i}-${k}`) * 26;
            return (
              <line
                key={`f${i}-${k}`}
                x1={s.end.x}
                y1={s.end.y}
                x2={s.end.x + Math.cos(a) * r}
                y2={s.end.y + Math.sin(a) * r}
                stroke={strandHi}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            );
          })
        )}
      {night &&
        Array.from({ length: 22 }, (_, k) => {
          const base = strands[Math.floor(random(`p${k}`) * N)].end;
          const phase = (frame * 0.035 + random(`ph${k}`)) % 1;
          const op = Math.sin(phase * Math.PI);
          return (
            <circle
              key={`p${k}`}
              cx={base.x + 20 + phase * 70 * (random(`dx${k}`) - 0.2)}
              cy={base.y - phase * 90 * random(`dy${k}`)}
              r={3 + random(`sz${k}`) * 4}
              fill={k % 2 ? "#FFD6E4" : "#FFFFFF"}
              opacity={op * 0.9}
            />
          );
        })}

      {/* day: نقط الفلويد بتنزل على الأطراف */}
      {!night &&
        [0, 1, 2].map((k) => {
          const start = 6 + k * 12;
          const target = strands[6 + k * 5].end;
          const t = interpolate(local, [start, start + 16], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.in(Easing.quad),
          });
          const splash = interpolate(local, [start + 16, start + 28], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          if (local < start) return null;
          const x = target.x - 40;
          const y = interpolate(t, [0, 1], [-260, target.y - 40]);
          return (
            <g key={`d${k}`}>
              <path
                d={`M ${x} ${y} c 0 0 -18 24 -18 34 a 18 18 0 0 0 36 0 c 0 -10 -18 -34 -18 -34 z`}
                fill="rgba(255,248,250,0.95)"
                stroke="#E9B9CB"
                strokeWidth={2}
                opacity={1 - splash}
              />
              <ellipse
                cx={x}
                cy={target.y}
                rx={10 + splash * 46}
                ry={4 + splash * 10}
                fill="rgba(255,240,246,0.75)"
                opacity={splash > 0 ? 1 - splash * 0.7 : 0}
              />
            </g>
          );
        })}
    </svg>
  );
};
