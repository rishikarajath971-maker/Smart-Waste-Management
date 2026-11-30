import { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';

export interface CaptchaChallenge {
  code: string;
  digits: {
    char: string;
    x: number;
    y: number;
    rotate: number;
    color: string;
  }[];
  lines: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    color: string;
  }[];
  dots: {
    cx: number;
    cy: number;
    r: number;
    color: string;
  }[];
}

const DIGIT_COLORS = ['#064e3b', '#047857', '#0f172a', '#1e3a8a', '#374151'];
const NOISE_COLORS = ['#94a3b8', '#cbd5e1', '#6ee7b7', '#a7f3d0'];

export function createCaptchaChallenge(): CaptchaChallenge {
  const code = String(Math.floor(10000 + Math.random() * 90000));
  const digits = code.split('').map((char, i) => ({
    char,
    x: 24 + i * 32 + Math.floor(Math.random() * 6 - 3),
    y: 36 + Math.floor(Math.random() * 10 - 5),
    rotate: Math.floor(Math.random() * 34 - 17),
    color: DIGIT_COLORS[Math.floor(Math.random() * DIGIT_COLORS.length)],
  }));

  const lines = Array.from({ length: 5 }, () => ({
    x1: Math.floor(Math.random() * 40),
    y1: Math.floor(Math.random() * 56),
    x2: Math.floor(140 + Math.random() * 40),
    y2: Math.floor(Math.random() * 56),
    color: NOISE_COLORS[Math.floor(Math.random() * NOISE_COLORS.length)],
  }));

  const dots = Array.from({ length: 24 }, () => ({
    cx: Math.floor(Math.random() * 180),
    cy: Math.floor(Math.random() * 56),
    r: Number((0.9 + Math.random() * 1.4).toFixed(1)),
    color: NOISE_COLORS[Math.floor(Math.random() * NOISE_COLORS.length)],
  }));

  return { code, digits, lines, dots };
}

interface SvgCaptchaProps {
  challenge: CaptchaChallenge;
  value: string;
  onChange: (val: string) => void;
  onRefresh: () => void;
}

export function SvgCaptcha({ challenge, value, onChange, onRefresh }: SvgCaptchaProps) {
  const svgMarkup = useMemo(() => challenge, [challenge]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
      <label>Security Verification (Captcha)</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
        <div
          style={{
            borderRadius: '8px',
            overflow: 'hidden',
            border: '1px solid var(--border)',
            backgroundColor: '#f8fafc',
            lineHeight: 0,
            userSelect: 'none',
          }}
        >
          <svg
            width="180"
            height="56"
            viewBox="0 0 180 56"
            role="img"
            aria-label="5-digit captcha challenge"
          >
            <rect width="180" height="56" fill="#f1f5f9" />
            {svgMarkup.lines.map((line, idx) => (
              <line
                key={`line-${idx}`}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke={line.color}
                strokeWidth="1.5"
                opacity="0.75"
              />
            ))}
            {svgMarkup.dots.map((dot, idx) => (
              <circle
                key={`dot-${idx}`}
                cx={dot.cx}
                cy={dot.cy}
                r={dot.r}
                fill={dot.color}
                opacity="0.8"
              />
            ))}
            {svgMarkup.digits.map((d, idx) => (
              <text
                key={`digit-${idx}`}
                x={d.x}
                y={d.y}
                fill={d.color}
                fontSize="26"
                fontWeight="800"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                transform={`rotate(${d.rotate} ${d.x} ${d.y})`}
              >
                {d.char}
              </text>
            ))}
          </svg>
        </div>

        <button
          type="button"
          className="btn btn-outline"
          style={{ fontSize: '0.8rem', padding: '0.45rem 0.75rem' }}
          onClick={onRefresh}
        >
          <RefreshCw size={14} /> New captcha
        </button>
      </div>

      <input
        type="text"
        inputMode="numeric"
        maxLength={5}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
        placeholder="Type the 5 digits"
        required
      />
    </div>
  );
}
