import React, { useId } from 'react';
import { ASPECT_RATIOS } from '../data/templates';
import { PhotocardState } from '../types/photocard';

interface PhotocardSvgProps {
  state: PhotocardState;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  className?: string;
}

const FONT_BN = "'Noto Sans Bengali', 'Hind Siliguri', 'SolaimanLipi', sans-serif";
const FONT_EN = "'Inter', 'Segoe UI', Arial, sans-serif";

interface WordToken {
  text: string;
  highlight: boolean;
}

function wrapTokens(headline: string, highlight: string, maxCharsPerLine: number): WordToken[][] {
  const tokens: WordToken[] = [];
  for (const w of headline.trim().split(/\s+/).filter(Boolean)) {
    tokens.push({ text: w, highlight: false });
  }
  for (const w of highlight.trim().split(/\s+/).filter(Boolean)) {
    tokens.push({ text: w, highlight: true });
  }
  if (tokens.length === 0) return [[{ text: 'শিরোনাম লিখুন', highlight: false }]];

  const lines: WordToken[][] = [];
  let current: WordToken[] = [];
  let len = 0;

  for (const tok of tokens) {
    const add = tok.text.length + (current.length > 0 ? 1 : 0);
    if (current.length > 0 && len + add > maxCharsPerLine) {
      lines.push(current);
      current = [tok];
      len = tok.text.length;
    } else {
      current.push(tok);
      len += add;
    }
  }
  if (current.length > 0) lines.push(current);
  return lines;
}

function renderLines(
  lines: WordToken[][],
  x: number,
  startY: number,
  lineHeight: number,
  fontSize: number,
  normalColor: string,
  highlightColor: string,
  anchor: 'middle' | 'start' = 'middle'
) {
  return lines.map((line, idx) => (
    <text
      key={idx}
      x={x}
      y={startY + idx * lineHeight}
      textAnchor={anchor}
      fontFamily={FONT_BN}
      fontWeight="800"
      fontSize={fontSize}
      fill={normalColor}
    >
      {line.map((tok, tIdx) => (
        <tspan key={tIdx} fill={tok.highlight ? highlightColor : normalColor}>
          {tIdx > 0 ? ' ' : ''}
          {tok.text}
        </tspan>
      ))}
    </text>
  ));
}

function FbIcon({ cx, cy, r, bg, fg }: { cx: number; cy: number; r: number; bg: string; fg: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={bg} />
      <text
        x={cx}
        y={cy + r * 0.42}
        textAnchor="middle"
        fontFamily={FONT_EN}
        fontWeight="800"
        fontSize={r * 1.35}
        fill={fg}
      >
        f
      </text>
    </g>
  );
}

function YtIcon({ cx, cy, w, h, bg, fg }: { cx: number; cy: number; w: number; h: number; bg: string; fg: string }) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const p1 = `${cx - w * 0.14},${cy - h * 0.26}`;
  const p2 = `${cx + w * 0.22},${cy}`;
  const p3 = `${cx - w * 0.14},${cy + h * 0.26}`;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h * 0.28} fill={bg} />
      <polygon points={`${p1} ${p2} ${p3}`} fill={fg} />
    </g>
  );
}

function SocialPair({
  centerX,
  cy,
  fbHandle,
  ytHandle,
  fg,
  iconBg,
  iconFg,
  fontSize = 20,
}: {
  centerX: number;
  cy: number;
  fbHandle: string;
  ytHandle: string;
  fg: string;
  iconBg: string;
  iconFg: string;
  fontSize?: number;
}) {
  const fb = fbHandle.trim() || '@AbuSadat23';
  const yt = ytHandle.trim() || '@AbuSadat23';
  const fbW = fb.length * (fontSize * 0.65);
  const ytW = yt.length * (fontSize * 0.65);
  const iconGap = 18;
  const betweenGap = 42;
  const totalHalf = (23 + iconGap + fbW + betweenGap + 26 + iconGap + ytW) / 2;
  const fbIconX = centerX - totalHalf + 11.5;
  const fbTextX = fbIconX + 19;
  const ytIconX = fbTextX + fbW + betweenGap;
  const ytTextX = ytIconX + 20;
  return (
    <g>
      <FbIcon cx={fbIconX} cy={cy} r={11.5} bg={iconBg} fg={iconFg} />
      <text x={fbTextX} y={cy + 7} fontFamily={FONT_EN} fontWeight="600" fontSize={fontSize} fill={fg}>
        {fb}
      </text>
      <YtIcon cx={ytIconX} cy={cy} w={26} h={18} bg={iconBg} fg={iconFg} />
      <text x={ytTextX} y={cy + 7} fontFamily={FONT_EN} fontWeight="600" fontSize={fontSize} fill={fg}>
        {yt}
      </text>
    </g>
  );
}

function CricketIcon({ cx, cy, color, seam = '#ffffff' }: { cx: number; cy: number; color: string; seam?: string }) {
  return (
    <g transform={`translate(${cx},${cy})`}>
      <g transform="rotate(-40)" fill={color}>
        <rect x="-3.2" y="-34" width="6.4" height="17" rx="2.5" />
        <rect x="-4.5" y="-35.5" width="9" height="3.2" rx="1.5" />
        <path d="M -3.2,-17 L -9.5,-10 L -9.5,24 Q -9.5,29 0,29 Q 9.5,29 9.5,24 L 9.5,-10 L 3.2,-17 Z" />
        <line x1="0" y1="-12" x2="0" y2="25" stroke={seam} strokeWidth="1.6" opacity="0.45" />
      </g>
      <circle cx="17" cy="14" r="9.5" fill={color} />
      <path d="M 11.5,8.5 Q 17,14 22.5,19.5" stroke={seam} strokeWidth="1.6" strokeDasharray="2.5,2" fill="none" />
    </g>
  );
}

function FootballIcon({ cx, cy, r, dark = '#111827', light = '#ffffff' }: { cx: number; cy: number; r: number; dark?: string; light?: string }) {
  return (
    <g transform={`translate(${cx},${cy})`}>
      <circle cx="0" cy="0" r={r} fill={light} stroke={dark} strokeWidth={r * 0.12} />
      <polygon
        points={`0,${-r * 0.42} ${r * 0.4},${-r * 0.13} ${r * 0.25},${r * 0.34} ${-r * 0.25},${r * 0.34} ${-r * 0.4},${-r * 0.13}`}
        fill={dark}
      />
      <g stroke={dark} strokeWidth={r * 0.09}>
        <line x1="0" y1={-r * 0.42} x2="0" y2={-r * 0.88} />
        <line x1={r * 0.4} y1={-r * 0.13} x2={r * 0.84} y2={-r * 0.28} />
        <line x1={r * 0.25} y1={r * 0.34} x2={r * 0.54} y2={r * 0.74} />
        <line x1={-r * 0.25} y1={r * 0.34} x2={-r * 0.54} y2={r * 0.74} />
        <line x1={-r * 0.4} y1={-r * 0.13} x2={-r * 0.84} y2={-r * 0.28} />
      </g>
    </g>
  );
}

export const PhotocardSvg: React.FC<PhotocardSvgProps> = ({ state, svgRef, className }) => {
  const rawUid = useId();
  const uid = rawUid.replace(/:/g, '');
  const dims = ASPECT_RATIOS[state.aspectRatio];
  const W = state.aspectRatio === '16:9' ? 1280 : 864;
  const H = state.aspectRatio === '16:9' ? 720 : state.aspectRatio === '1:1' ? 864 : 1080;
  const isWide = state.aspectRatio === '16:9';
  const maxChars = isWide ? 34 : 22;
  const lines = wrapTokens(state.headline, state.highlightText, maxChars);

  const renderPhoto = (clipId: string, imgH: number, frameX = 0, frameY = 0, frameW = W) => {
    if (!state.photoUrl) return null;
    const scale = state.photoScale;
    const tx = frameX + (frameW * (1 - scale)) / 2;
    const ty = frameY + (imgH * (1 - scale)) / 2 + state.photoOffsetY * 2;
    return (
      <g clipPath={`url(#${clipId})`}>
        <image
          href={state.photoUrl}
          x={tx}
          y={ty}
          width={frameW * scale}
          height={imgH * scale}
          preserveAspectRatio="xMidYMid slice"
        />
      </g>
    );
  };

  const renderLogo = (x: number, y: number, w: number, h: number, withBacking = true, rx = 14) => {
    if (!state.showLogo || !state.logoUrl) return null;
    return (
      <g>
        {withBacking && <rect x={x} y={y} width={w} height={h} rx={rx} fill="#ffffff" />}
        <image
          href={state.logoUrl}
          x={x + 8}
          y={y + 4}
          width={w - 16}
          height={h - 8}
          preserveAspectRatio="xMidYMid meet"
        />
      </g>
    );
  };

  const renderTemplate = () => {
    switch (state.templateId) {
      case 'ct_breaking': {
        const photoH = Math.round(H * 0.74);
        const fontSize = isWide ? 44 : 48;
        const lineH = isWide ? 56 : 64;
        const headY = H - (lines.length * lineH + 145);
        return (
          <>
            <defs>
              <clipPath id={`ctClip_${uid}`}><rect x="0" y="0" width={W} height={photoH} /></clipPath>
              <linearGradient id={`ctGrad_${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={state.primaryColor} stopOpacity="0" />
                <stop offset="30%" stopColor={state.primaryColor} stopOpacity="0.6" />
                <stop offset="56%" stopColor={state.primaryColor} stopOpacity="0.96" />
                <stop offset="68%" stopColor={state.primaryColor} stopOpacity="1" />
                <stop offset="100%" stopColor={state.primaryColor} stopOpacity="1" />
              </linearGradient>
            </defs>
            <rect width={W} height={H} fill={state.primaryColor} />
            {renderPhoto(`ctClip_${uid}`, photoH)}
            <rect x="0" y={H * 0.34} width={W} height={H * 0.66} fill={`url(#ctGrad_${uid})`} />
            <g fill="none" stroke={state.secondaryColor} strokeWidth="22" opacity="0.18">
              <circle cx="40" cy={H - 36} r="105" />
              <circle cx="40" cy={H - 36} r="175" />
              <circle cx={W - 40} cy={H - 36} r="105" />
              <circle cx={W - 40} cy={H - 36} r="175" />
            </g>
            {state.showLogo && state.logoUrl ? (
              renderLogo(W / 2 - 125, 22, 250, 74)
            ) : (
              state.brandName && (
                <text x={W / 2} y="62" textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize="34" fill="#ffffff">
                  {state.brandName}
                </text>
              )
            )}
            <rect x={W / 2 - 120} y={headY - 104} width="240" height="44" rx="8" fill={state.secondaryColor} />
            <circle cx={W / 2 - 92} cy={headY - 82} r="5.5" fill="#ffffff" />
            <text x={W / 2 + 10} y={headY - 73} textAnchor="middle" fontFamily={FONT_BN} fontWeight="700" fontSize="24" fill="#04121f">
              {state.categoryLabel}
            </text>
            {renderLines(lines, W / 2, headY, lineH, fontSize, '#ffffff', state.accentColor)}
            <line x1={W / 2 - 200} y1={H - 118} x2={W / 2 - 105} y2={H - 118} stroke={state.secondaryColor} strokeWidth="3" />
            <text x={W / 2} y={H - 110} textAnchor="middle" fontFamily={FONT_BN} fontWeight="600" fontSize="22" fill="#e2e8f0">
              {state.ctaText}
            </text>
            <line x1={W / 2 + 105} y1={H - 118} x2={W / 2 + 200} y2={H - 118} stroke={state.secondaryColor} strokeWidth="3" />
            <SocialPair centerX={W / 2} cy={H - 50} fbHandle={state.fbHandle} ytHandle={state.ytHandle} fg="#e2e8f0" iconBg="#ffffff" iconFg={state.primaryColor} />
          </>
        );
      }

      case 'sports_score': {
        const photoH = Math.round(H * 0.58);
        const sbY = photoH - 60;
        const headY = sbY + (isWide ? 140 : 190);
        const lineH = isWide ? 54 : 64;
        return (
          <>
            <defs>
              <clipPath id={`spClip_${uid}`}><rect x="0" y="0" width={W} height={photoH} /></clipPath>
            </defs>
            <rect width={W} height={H} fill={state.primaryColor} />
            {renderPhoto(`spClip_${uid}`, photoH)}
            <polygon points={`0,${photoH - 5} ${W},${photoH - 55} ${W},${photoH - 35} 0,${photoH + 15}`} fill={state.accentColor} />
            <polygon points={`0,${photoH + 10} ${W},${photoH - 40} ${W},${H} 0,${H}`} fill={state.primaryColor} />
            <rect x="34" y="30" width="160" height="48" rx="10" fill={state.secondaryColor} />
            <circle cx="60" cy="54" r="9" fill={state.accentColor} />
            <text x="126" y="63" textAnchor="middle" fontFamily={FONT_BN} fontWeight="700" fontSize="25" fill="#ffffff">{state.categoryLabel}</text>
            {state.showLogo && state.logoUrl ? (
              renderLogo(W - 268, 24, 234, 68, true, 16)
            ) : (
              <>
                <rect x={W - 216} y="30" width="182" height="50" rx="25" fill="#ffffff" />
                <text x={W - 125} y="63" textAnchor="middle" fontFamily={FONT_BN} fontWeight="700" fontSize="23" fill={state.secondaryColor}>{state.brandName}</text>
              </>
            )}
            <rect x="44" y={sbY} width={W - 88} height="110" rx="18" fill={state.primaryColor} stroke={state.accentColor} strokeWidth="3" />
            <text x={W * 0.2} y={sbY + 66} textAnchor="middle" fontFamily={FONT_BN} fontWeight="700" fontSize="32" fill="#ffffff">{state.teamA}</text>
            <rect x={W / 2 - 125} y={sbY + 15} width="250" height="80" rx="14" fill={state.secondaryColor} />
            <text x={W / 2} y={sbY + 66} textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize="32" fill="#ffffff">{state.scoreText}</text>
            <text x={W * 0.8} y={sbY + 66} textAnchor="middle" fontFamily={FONT_BN} fontWeight="700" fontSize="32" fill="#ffffff">{state.teamB}</text>
            {renderLines(lines, W / 2, headY, lineH, isWide ? 42 : 48, '#ffffff', state.accentColor)}
            <text x="44" y={H - 43} fontFamily={FONT_BN} fontWeight="600" fontSize="21" fill="#cbd5e1">{state.dateText}</text>
            <SocialPair centerX={W - 232} cy={H - 50} fbHandle={state.fbHandle} ytHandle={state.ytHandle} fg="#e2e8f0" iconBg="#ffffff" iconFg={state.primaryColor} fontSize={19} />
          </>
        );
      }

      case 'tc_cricket':
      case 'tc_sports': {
        const topH = Math.round(H * (isWide ? 0.44 : 0.52));
        const fontSize = isWide ? 40 : 48;
        const lineH = isWide ? 52 : 64;
        const headY = topH + (isWide ? 96 : 138);
        return (
          <>
            <defs>
              <linearGradient id={`tcTop_${uid}`} x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0%" stopColor={state.primaryColor} />
                <stop offset="100%" stopColor={state.secondaryColor} />
              </linearGradient>
              <filter id={`tcSh_${uid}`} x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="#000000" floodOpacity="0.16" />
              </filter>
            </defs>
            <rect width={W} height={topH} fill={`url(#tcTop_${uid})`} />
            <rect y={topH} width={W} height={H - topH} fill="#f1f5f9" />
            <g opacity="0.1">
              {state.templateId === 'tc_cricket' ? (
                <g transform={`translate(110,${topH - 110}) scale(2.6)`}>
                  <CricketIcon cx={0} cy={0} color="#ffffff" />
                </g>
              ) : (
                <FootballIcon cx={115} cy={topH - 110} r={78} dark="#ffffff" light="transparent" />
              )}
              <circle cx={W - 90} cy={topH - 150} r="130" fill="none" stroke="#ffffff" strokeWidth="10" />
            </g>
            <circle cx={W / 2} cy={topH * 0.34} r={isWide ? 50 : 58} fill="#ffffff" filter={`url(#tcSh_${uid})`} />
            {renderLogo(28, 24, 210, 62, true, 12)}
            {state.templateId === 'tc_cricket' ? (
              <CricketIcon cx={W / 2} cy={topH * 0.34} color={state.secondaryColor} />
            ) : (
              <FootballIcon cx={W / 2} cy={topH * 0.34} r={isWide ? 36 : 42} dark={state.primaryColor} light="#ffffff" />
            )}
            <text x={W / 2} y={topH * 0.63} textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize={isWide ? 54 : 72} fill="#ffffff" filter={`url(#tcSh_${uid})`}>
              {state.categoryLabel}
            </text>
            {renderLines(lines, W / 2, headY, lineH, fontSize, state.accentColor, '#1e293b')}
            <rect y={H - 80} width={W} height="80" fill="#e2e8f0" />
            <text x="44" y={H - 33} fontFamily={FONT_BN} fontWeight="600" fontSize="21" fill="#334155">{state.dateText}</text>
            <SocialPair centerX={W - 232} cy={H - 40} fbHandle={state.fbHandle} ytHandle={state.ytHandle} fg="#1e293b" iconBg="#1e293b" iconFg="#ffffff" fontSize={19} />
          </>
        );
      }

      case 'tf_sports': {
        const topH = Math.round(H * 0.56);
        const fontSize = isWide ? 42 : 50;
        const lineH = isWide ? 54 : 66;
        return (
          <>
            <defs>
              <linearGradient id={`tfGrad_${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={state.primaryColor} />
                <stop offset="62%" stopColor={state.secondaryColor} />
                <stop offset="88%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#ffffff" />
              </linearGradient>
            </defs>
            <rect width={W} height={H} fill="#ffffff" />
            <rect width={W} height={topH} fill={`url(#tfGrad_${uid})`} />
            <rect x="6" y="6" width={W - 12} height={H - 12} rx="14" fill="none" stroke={state.secondaryColor} strokeWidth="12" />
            {renderLogo(28, 26, 204, 60, true, 12)}
            <circle cx={W / 2} cy={H * (isWide ? 0.14 : 0.16)} r={isWide ? 48 : 56} fill="#ffffff" />
            <FootballIcon cx={W / 2} cy={H * (isWide ? 0.14 : 0.16)} r={isWide ? 36 : 42} dark="#0f172a" light="#ffffff" />
            <text x={W / 2} y={H * (isWide ? 0.34 : 0.31)} textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize={isWide ? 56 : 76} fill="#ffffff">
              {state.categoryLabel}
            </text>
            <rect x={W / 2 - 130} y={H * 0.44} width="260" height="48" rx="24" fill={state.secondaryColor} />
            <text x={W / 2} y={H * 0.44 + 31} textAnchor="middle" fontFamily={FONT_BN} fontWeight="700" fontSize="24" fill="#ffffff">
              {state.ctaText}
            </text>
            {renderLines(lines, W / 2, H * 0.63, lineH, fontSize, '#111827', state.accentColor)}
            <line x1="44" y1={H - 96} x2={W - 44} y2={H - 96} stroke="#cbd5e1" strokeWidth="2" />
            <text x="44" y={H - 43} fontFamily={FONT_BN} fontWeight="600" fontSize="21" fill="#334155">{state.dateText}</text>
            <SocialPair centerX={W - 232} cy={H - 50} fbHandle={state.fbHandle} ytHandle={state.ytHandle} fg="#0f172a" iconBg={state.secondaryColor} iconFg="#ffffff" fontSize={19} />
          </>
        );
      }

      case 'tx_breaking_red': {
        const fontSize = isWide ? 50 : 60;
        const lineH = isWide ? 64 : 78;
        const headY = isWide ? 350 : state.aspectRatio === '1:1' ? 400 : 475;
        return (
          <>
            <defs>
              <radialGradient id={`txBrGrad_${uid}`} cx="45%" cy="42%" r="72%">
                <stop offset="0%" stopColor={state.secondaryColor} />
                <stop offset="60%" stopColor={state.primaryColor} />
                <stop offset="100%" stopColor="#050b18" />
              </radialGradient>
            </defs>
            <rect width={W} height={H} fill={`url(#txBrGrad_${uid})`} />
            <g opacity="0.09" fill="none" stroke="#93c5fd" strokeWidth="14">
              <circle cx={W - 110} cy={H * 0.48} r="22" />
              <path d={`M ${W - 165},${H * 0.48 - 55} A 80,80 0 0,0 ${W - 165},${H * 0.48 + 55}`} />
              <path d={`M ${W - 55},${H * 0.48 - 55} A 80,80 0 0,1 ${W - 55},${H * 0.48 + 55}`} />
            </g>
            {state.showLogo && state.logoUrl ? (
              renderLogo(44, 32, 256, 78, true, 14)
            ) : (
              <>
                <rect x="44" y="34" width="230" height="82" rx="14" fill="#ffffff" />
                <text x="159" y="83" textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize="31" fill="#0f172a">{state.brandName}</text>
              </>
            )}
            <rect x={W - 176} y="50" width="132" height="44" rx="22" fill="#0f172a" opacity="0.75" />
            <circle cx={W - 146} cy="72" r="7.5" fill="#ffffff" />
            <text x={W - 96} y="79" textAnchor="middle" fontFamily={FONT_EN} fontWeight="700" fontSize="22" fill="#ffffff">LIVE</text>
            <rect x="44" y="154" width="380" height="70" fill="#ffffff" />
            <text x="234" y="206" textAnchor="middle" fontFamily={FONT_EN} fontWeight="900" fontSize="50" fill={state.secondaryColor} letterSpacing="2">BREAKING</text>
            <rect x="44" y="224" width="256" height="58" fill={state.accentColor} />
            <text x="172" y="262" textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize="32" fill="#0f172a">{state.categoryLabel}</text>
            {renderLines(lines, 44, headY, lineH, fontSize, '#ffffff', state.accentColor, 'start')}
            <text x={W / 2} y={H - 122} textAnchor="middle" fontFamily={FONT_BN} fontWeight="600" fontSize="22" fill="#e2e8f0">
              {state.dateText} {state.timeText ? ` |  ${state.timeText}` : ''} {state.ctaText ? ` |  ${state.ctaText}` : ''}
            </text>
            <rect y={H - 86} width={W} height="86" fill="#050b18" />
            <polygon points={`0,${H - 86} 200,${H - 86} 170,${H} 0,${H}`} fill={state.accentColor} />
            <text x="88" y={H - 32} textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize="28" fill="#050b18">সর্বশেষ</text>
            <SocialPair centerX={100 + W / 2} cy={H - 42} fbHandle={state.fbHandle} ytHandle={state.ytHandle} fg="#ffffff" iconBg="#ffffff" iconFg="#050b18" fontSize={21} />
          </>
        );
      }

      case 'tx_cricket': {
        const stripes = Array.from({ length: 12 }, (_, i) => (
          <rect key={i} y={(i * H) / 12} width={W} height={H / 12 + 1} fill={i % 2 === 0 ? state.primaryColor : state.secondaryColor} />
        ));
        const fontSize = isWide ? 48 : 60;
        const lineH = isWide ? 62 : 78;
        return (
          <>
            <defs>
              <linearGradient id={`spBeam_${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={state.accentColor} stopOpacity="0.24" />
                <stop offset="100%" stopColor={state.accentColor} stopOpacity="0.06" />
              </linearGradient>
            </defs>
            {stripes}
            <polygon points={`${W / 2 - 40},220 ${W / 2 + 40},220 ${W / 2 + 150},${H - 84} ${W / 2 - 150},${H - 84}`} fill={`url(#spBeam_${uid})`} />
            {state.showLogo && state.logoUrl ? (
              renderLogo(W / 2 - 148, 34, 296, 92, true, 18)
            ) : (
              <>
                <rect x={W / 2 - 148} y="34" width="296" height="92" rx="18" fill="#ffffff" />
                <text x={W / 2} y="89" textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize="36" fill="#0f172a">{state.brandName}</text>
              </>
            )}
            <circle cx={W - 110} cy="126" r="82" fill="#dc2626" opacity="0.92" />
            <path d={`M ${W - 118},45 Q ${W - 102},126 ${W - 118},207 M ${W - 102},45 Q ${W - 118},126 ${W - 102},207`} stroke="#ffffff" strokeWidth="3" strokeDasharray="7,6" fill="none" />
            <rect x={W / 2 - 76} y="164" width="152" height="46" rx="23" fill={state.accentColor} />
            <text x={W / 2} y="194" textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize="26" fill="#04121f">{state.categoryLabel}</text>
            {renderLines(lines, W / 2, isWide ? 340 : 480, lineH, fontSize, '#ffffff', state.accentColor)}
            <text x={W / 2} y={H - 122} textAnchor="middle" fontFamily={FONT_BN} fontWeight="600" fontSize="22" fill="#e2e8f0">
              {state.dateText} {state.timeText ? ` |  ${state.timeText}` : ''} {state.ctaText ? ` |  ${state.ctaText}` : ''}
            </text>
            <rect y={H - 84} width={W} height="84" fill="#050b18" />
            <SocialPair centerX={W / 2} cy={H - 42} fbHandle={state.fbHandle} ytHandle={state.ytHandle} fg="#ffffff" iconBg="#ffffff" iconFg="#050b18" fontSize={21} />
          </>
        );
      }

      case 'tx_football': {
        const stripes = Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={(i * W) / 10} width={W / 10} height={H} fill={i % 2 === 0 ? state.primaryColor : state.secondaryColor} />
        ));
        const fontSize = isWide ? 48 : 60;
        const lineH = isWide ? 62 : 78;
        return (
          <>
            {stripes}
            <rect x="30" y="30" width={W - 60} height={H - 185} fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.16" />
            <line x1="30" y1={H * 0.48} x2={W - 30} y2={H * 0.48} stroke="#ffffff" strokeWidth="2" opacity="0.16" />
            <circle cx={W / 2} cy={H * 0.48} r={isWide ? 105 : 138} fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.16" />
            {state.showLogo && state.logoUrl ? (
              renderLogo(W / 2 - 148, 34, 296, 92, true, 18)
            ) : (
              <>
                <rect x={W / 2 - 148} y="34" width="296" height="92" rx="18" fill="#ffffff" />
                <text x={W / 2} y="89" textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize="36" fill="#0f172a">{state.brandName}</text>
              </>
            )}
            <rect x={W / 2 - 86} y="164" width="172" height="48" rx="24" fill={state.accentColor} />
            <FootballIcon cx={W / 2 - 42} cy={188} r={12} dark="#083344" light={state.accentColor} />
            <text x={W / 2 + 16} y="195" textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize="25" fill="#083344">{state.categoryLabel}</text>
            {renderLines(lines, W / 2, isWide ? 340 : 480, lineH, fontSize, '#ffffff', state.accentColor)}
            <text x={W / 2} y={H - 122} textAnchor="middle" fontFamily={FONT_BN} fontWeight="600" fontSize="22" fill="#e2e8f0">
              {state.dateText} {state.timeText ? ` |  ${state.timeText}` : ''} {state.ctaText ? ` |  ${state.ctaText}` : ''}
            </text>
            <rect y={H - 84} width={W} height="84" fill="#050b18" />
            <SocialPair centerX={W / 2} cy={H - 42} fbHandle={state.fbHandle} ytHandle={state.ytHandle} fg="#ffffff" iconBg="#ffffff" iconFg="#050b18" fontSize={21} />
          </>
        );
      }

      case 'city_sky': {
        const photoH = Math.round(H * 0.74);
        const fontSize = isWide ? 44 : 52;
        const lineH = isWide ? 56 : 68;
        const headY = H - (lines.length * lineH + 170);
        return (
          <>
            <defs>
              <clipPath id={`skyClip_${uid}`}><rect x="0" y="0" width={W} height={photoH} /></clipPath>
              <linearGradient id={`skyFade_${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={state.primaryColor} stopOpacity="0" />
                <stop offset="28%" stopColor={state.primaryColor} stopOpacity="0.55" />
                <stop offset="50%" stopColor={state.primaryColor} stopOpacity="0.95" />
                <stop offset="60%" stopColor={state.primaryColor} stopOpacity="1" />
                <stop offset="100%" stopColor={state.primaryColor} stopOpacity="1" />
              </linearGradient>
            </defs>
            <rect width={W} height={H} fill={state.primaryColor} />
            {renderPhoto(`skyClip_${uid}`, photoH)}
            <rect x="0" y={H * 0.42} width={W} height={H * 0.58 - 80} fill={`url(#skyFade_${uid})`} />
            {renderLogo(28, 24, 240, 70, true, 14)}
            {(state.ctaText || 'বিস্তারিত কমেন্টে') && (
              <>
                <rect x={W / 2 - 105} y={headY - 102} width="210" height="42" rx="21" fill={state.secondaryColor} />
                <text x={W / 2} y={headY - 74} textAnchor="middle" fontFamily={FONT_BN} fontWeight="700" fontSize="22" fill="#ffffff">
                  {state.ctaText || 'বিস্তারিত কমেন্টে'}
                </text>
              </>
            )}
            {renderLines(lines, W / 2, headY, lineH, fontSize, state.accentColor, '#ffffff')}
            <text x="44" y={H - 118} fontFamily={FONT_BN} fontWeight="600" fontSize="22" fill="#ffffff">{state.dateText}</text>
            <text x={W - 44} y={H - 118} textAnchor="end" fontFamily={FONT_BN} fontWeight="600" fontSize="22" fill="#ffffff">{state.sourceText}</text>
            <rect y={H - 84} width={W} height="84" fill={state.secondaryColor} />
            <SocialPair centerX={W / 2} cy={H - 42} fbHandle={state.fbHandle} ytHandle={state.ytHandle} fg="#ffffff" iconBg="#ffffff" iconFg={state.secondaryColor} fontSize={21} />
          </>
        );
      }

      case 'framed_night_street': {
        const frameH = Math.round(H * 0.50);
        const fontSize = isWide ? 40 : 50;
        const lineH = isWide ? 52 : 64;
        return (
          <>
            <defs>
              <clipPath id={`frClip_${uid}`}><rect x="26" y="24" width={W - 52} height={frameH} rx="18" /></clipPath>
              <filter id={`frSh_${uid}`} x="-5%" y="-5%" width="110%" height="115%">
                <feDropShadow dx="0" dy="5" stdDeviation="8" floodColor="#000000" floodOpacity="0.18" />
              </filter>
            </defs>
            <rect width={W} height={H} fill="#f8fafc" />
            <rect x="22" y="20" width={W - 44} height={frameH + 8} rx="20" fill="#ffffff" filter={`url(#frSh_${uid})`} />
            {renderPhoto(`frClip_${uid}`, frameH, 26, 24, W - 52)}
            {state.showLogo && state.logoUrl ? (
              <g filter={`url(#frSh_${uid})`}>{renderLogo(W / 2 - 135, frameH - 14, 270, 76, true, 14)}</g>
            ) : (
              <>
                <rect x={W / 2 - 130} y={frameH - 10} width="260" height="58" rx="12" fill={state.secondaryColor} stroke="#ffffff" strokeWidth="4" filter={`url(#frSh_${uid})`} />
                <text x={W / 2} y={frameH + 30} textAnchor="middle" fontFamily={FONT_BN} fontWeight="800" fontSize="32" fill="#ffffff">{state.brandName}</text>
              </>
            )}
            {renderLines(lines, W / 2, frameH + (isWide ? 105 : 148), lineH, fontSize, '#0f172a', state.accentColor)}
            <rect x={W / 2 - 90} y={H - 156} width="180" height="38" rx="8" fill={state.secondaryColor} />
            <text x={W / 2} y={H - 130} textAnchor="middle" fontFamily={FONT_BN} fontWeight="700" fontSize="21" fill="#ffffff">{state.ctaText}</text>
            <line x1="28" y1={H - 94} x2={W - 28} y2={H - 94} stroke="#cbd5e1" strokeWidth="2" />
            <text x="44" y={H - 43} fontFamily={FONT_BN} fontWeight="600" fontSize="21" fill="#334155">{state.dateText}</text>
            <SocialPair centerX={W - 232} cy={H - 50} fbHandle={state.fbHandle} ytHandle={state.ytHandle} fg="#0f172a" iconBg={state.secondaryColor} iconFg="#ffffff" fontSize={19} />
          </>
        );
      }

      case 'river_city_blue': {
        const photoH = Math.round(H * 0.74);
        const fontSize = isWide ? 42 : 48;
        const lineH = isWide ? 54 : 66;
        const boxH = lines.length * lineH + 54;
        const boxY = H - boxH - 196;
        return (
          <>
            <defs>
              <clipPath id={`rivClip_${uid}`}><rect x="0" y="0" width={W} height={photoH} /></clipPath>
              <linearGradient id={`rivFade_${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={state.secondaryColor} stopOpacity="0" />
                <stop offset="28%" stopColor={state.secondaryColor} stopOpacity="0.58" />
                <stop offset="48%" stopColor={state.primaryColor} stopOpacity="0.96" />
                <stop offset="56%" stopColor={state.primaryColor} stopOpacity="1" />
                <stop offset="100%" stopColor={state.primaryColor} stopOpacity="1" />
              </linearGradient>
            </defs>
            <rect width={W} height={H} fill={state.primaryColor} />
            {renderPhoto(`rivClip_${uid}`, photoH)}
            <rect x="0" y={H * 0.38} width={W} height={H * 0.62} fill={`url(#rivFade_${uid})`} />
            {renderLogo(28, 24, 240, 70, true, 14)}
            <rect x="58" y={boxY} width={W - 116} height={boxH} fill="none" stroke="#ffffff" strokeWidth="3" />
            {renderLines(lines, W / 2, boxY + lineH + 4, lineH, fontSize, '#ffffff', state.accentColor)}
            <rect x={W / 2 - 90} y={H - 128} width="180" height="36" rx="8" fill="#ffffff" />
            <text x={W / 2} y={H - 103} textAnchor="middle" fontFamily={FONT_BN} fontWeight="700" fontSize="20" fill={state.primaryColor}>{state.ctaText}</text>
            <text x="44" y={H - 43} fontFamily={FONT_BN} fontWeight="600" fontSize="21" fill="#e2e8f0">{state.dateText}</text>
            <SocialPair centerX={W - 232} cy={H - 50} fbHandle={state.fbHandle} ytHandle={state.ytHandle} fg="#ffffff" iconBg="#ffffff" iconFg={state.primaryColor} fontSize={19} />
          </>
        );
      }
    }
  };

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      viewBox={`0 0 ${W} ${H}`}
      width={dims.width}
      height={dims.height}
      className={className}
    >
      {renderTemplate()}
    </svg>
  );
};
