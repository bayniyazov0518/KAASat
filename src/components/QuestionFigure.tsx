import React from 'react';
import { Figure } from '../types/sat';

const INK = '#0F172A';
const BLUE = '#1D4ED8';
const W = 260;
const H = 170;

const Label: React.FC<{ x: number; y: number; children: React.ReactNode; color?: string }> = ({
  x,
  y,
  children,
  color = INK,
}) => (
  <text x={x} y={y} fontSize="13" fontWeight="600" fill={color} textAnchor="middle">
    {children}
  </text>
);

const point = (cx: number, cy: number, r: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)] as const;
};

function draw(figure: Figure): { title: string; body: React.ReactNode } {
  switch (figure.kind) {
    case 'triangle': {
      const [up, along] = figure.legs;
      const k = Math.min(110 / up, 190 / along);
      const x = (W - along * k) / 2, y = 138;
      const top = y - up * k, right = x + along * k;
      const [a, b, c] = figure.names;
      return {
        title: `Right triangle ${a}${b}${c}`,
        body: (
          <>
            <polygon points={`${x},${y} ${right},${y} ${x},${top}`} fill="#F8FAFC" stroke={INK} strokeWidth="2" />
            <rect x={x} y={y - 12} width="12" height="12" fill="none" stroke={INK} strokeWidth="1.5" />
            <Label x={x} y={top - 8}>{a}</Label>
            <Label x={x - 12} y={y + 12}>{b}</Label>
            <Label x={right + 12} y={y + 12}>{c}</Label>
          </>
        ),
      };
    }
    case 'equilateral': {
      const half = 72, y = 145, top = y - half * Math.sqrt(3);
      return {
        title: 'Equilateral triangle with its height',
        body: (
          <>
            <polygon points={`${130 - half},${y} ${130 + half},${y} 130,${top}`} fill="#F8FAFC" stroke={INK} strokeWidth="2" />
            <line x1="130" y1={top} x2="130" y2={y} stroke={BLUE} strokeWidth="1.8" strokeDasharray="4 3" />
            <rect x="130" y={y - 10} width="10" height="10" fill="none" stroke={BLUE} strokeWidth="1.3" />
          </>
        ),
      };
    }
    case 'arc': {
      const [bx, by] = point(130, 85, 64, figure.degrees);
      return {
        title: 'Circle with a central angle',
        body: (
          <>
            <circle cx="130" cy="85" r="64" fill="#F8FAFC" stroke={INK} strokeWidth="2" />
            <path
              d={`M 130 85 L 194 85 A 64 64 0 ${figure.degrees > 180 ? 1 : 0} 0 ${bx} ${by} Z`}
              fill="#DBEAFE"
              stroke={BLUE}
              strokeWidth="2.2"
            />
            <circle cx="130" cy="85" r="3" fill={INK} />
            {figure.names && (
              <>
                <Label x={130} y={104}>O</Label>
                <Label x={206} y={90}>A</Label>
                <Label x={130 + (bx - 130) * 1.19} y={89 + (by - 85) * 1.19}>B</Label>
              </>
            )}
          </>
        ),
      };
    }
    case 'inscribed': {
      const [ax, ay] = point(130, 85, 64, 270 - figure.central / 2);
      const [cx, cy] = point(130, 85, 64, 270 + figure.central / 2);
      const [bx, by] = point(130, 85, 64, 110);
      return {
        title: 'Inscribed angle ABC and central angle AOC',
        body: (
          <>
            <circle cx="130" cy="85" r="64" fill="#F8FAFC" stroke={INK} strokeWidth="2" />
            <polyline points={`${ax},${ay} ${bx},${by} ${cx},${cy}`} fill="none" stroke={INK} strokeWidth="1.8" />
            <polyline points={`${ax},${ay} 130,85 ${cx},${cy}`} fill="none" stroke={BLUE} strokeWidth="1.8" />
            <circle cx="130" cy="85" r="3" fill={INK} />
            <Label x={143} y={82}>O</Label>
            <Label x={ax - 9} y={ay + 12}>A</Label>
            <Label x={bx - 3} y={by - 6}>B</Label>
            <Label x={cx + 9} y={cy + 12}>C</Label>
          </>
        ),
      };
    }
    case 'parallel': {
      const slope = 1 / Math.tan((figure.angle * Math.PI) / 180);
      const at = (y: number) => 105 + (y - 80) * slope;
      return {
        title: 'Two parallel lines cut by a transversal',
        body: (
          <>
            <line x1="20" y1="45" x2="238" y2="45" stroke={INK} strokeWidth="2" />
            <line x1="20" y1="115" x2="238" y2="115" stroke={INK} strokeWidth="2" />
            <line x1={at(12)} y1="12" x2={at(150)} y2="150" stroke={BLUE} strokeWidth="2" />
            <g fontSize="13" fontWeight="600" fill={BLUE}>
              <text x={at(62) + 9} y="62">{figure.top}</text>
              <text x={at(107) + 9} y="107">{figure.bottom}</text>
            </g>
            {figure.names && (
              <>
                <Label x={248} y={49}>m</Label>
                <Label x={248} y={119}>n</Label>
                <Label x={at(150) + 10} y={156}>t</Label>
              </>
            )}
          </>
        ),
      };
    }
    case 'parabola': {
      const { a, h, k, line } = figure;
      const x0 = Math.min(-1.5, h - 4.5), x1 = h + 4.5;
      const y0 = Math.min(0, k) - 2, y1 = Math.max(0, k) + 7;
      const px = (x: number) => ((x - x0) / (x1 - x0)) * W;
      const py = (y: number) => H - ((y - y0) / (y1 - y0)) * H;
      const reach = Math.sqrt((y1 - k) / a);
      const curve = Array.from({ length: 61 }, (_, i) => {
        const x = h - reach + (i / 60) * 2 * reach;
        return `${px(x)},${py(a * (x - h) ** 2 + k)}`;
      }).join(' ');
      return {
        title: 'Parabola in the xy-plane',
        body: (
          <>
            <line x1="0" y1={py(0)} x2={W} y2={py(0)} stroke="#64748B" strokeWidth="1.4" />
            <line x1={px(0)} y1="0" x2={px(0)} y2={H} stroke="#64748B" strokeWidth="1.4" />
            <Label x={W - 8} y={py(0) - 6} color="#64748B">x</Label>
            <Label x={px(0) - 9} y={13} color="#64748B">y</Label>
            {line !== undefined && (
              <>
                <line x1="0" y1={py(line)} x2={W} y2={py(line)} stroke="#DC2626" strokeWidth="1.8" />
                <Label x={W - 24} y={py(line) + 16} color="#DC2626">y = {line}</Label>
              </>
            )}
            <polyline points={curve} fill="none" stroke={BLUE} strokeWidth="2.4" />
          </>
        ),
      };
    }
    case 'scatter': {
      const flip = (y: number) => (figure.trend === 'up' ? y : 152 - y);
      const dots = [[62, 114], [85, 97], [108, 92], [131, 73], [158, 65], [182, 47], [206, 41]];
      return {
        title: 'Scatterplot with a line of best fit',
        body: (
          <>
            <line x1="40" y1="138" x2="235" y2="138" stroke="#475569" strokeWidth="1.5" />
            <line x1="40" y1="15" x2="40" y2="138" stroke="#475569" strokeWidth="1.5" />
            <line x1="48" y1={flip(118)} x2="220" y2={flip(32)} stroke={BLUE} strokeWidth="2" />
            {dots.map(([x, y]) => (
              <circle key={x} cx={x} cy={flip(y)} r="3.5" fill={INK} />
            ))}
            <Label x={230} y={154} color="#475569">x</Label>
            <Label x={28} y={24} color="#475569">y</Label>
          </>
        ),
      };
    }
    case 'cylinder':
      return {
        title: 'Right circular cylinder',
        body: (
          <>
            <path d="M 80 36 V 130 A 50 15 0 0 0 180 130 V 36" fill="#F8FAFC" stroke={INK} strokeWidth="2" />
            <path d="M 80 130 A 50 15 0 0 1 180 130" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 3" />
            <ellipse cx="130" cy="36" rx="50" ry="15" fill="#F8FAFC" stroke={INK} strokeWidth="2" />
            <line x1="130" y1="36" x2="180" y2="36" stroke={BLUE} strokeWidth="1.6" />
            <Label x={153} y={32} color={BLUE}>r</Label>
            <Label x={191} y={88}>h</Label>
          </>
        ),
      };
    case 'cones': {
      // The radii are in the ratio 1 : 3, as in the question.
      const cone = (cx: number, r: number) => (
        <g key={cx} stroke={INK} strokeWidth="1.8">
          <path d={`M ${cx - r} 140 L ${cx} ${140 - 2 * r} L ${cx + r} 140 A ${r} ${r / 4} 0 0 1 ${cx - r} 140`} fill="#F8FAFC" />
          <path d={`M ${cx - r} 140 A ${r} ${r / 4} 0 0 1 ${cx + r} 140`} fill="none" stroke="#94A3B8" strokeDasharray="4 3" />
        </g>
      );
      return { title: 'Two similar cones', body: [cone(55, 20), cone(170, 60)] };
    }
  }
}

export const QuestionFigure: React.FC<{ figure: Figure }> = ({ figure }) => {
  const { title, body } = draw(figure);
  return (
    <div className="my-3 flex justify-center">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-[260px] max-w-full h-auto" role="img" aria-label={title}>
        {body}
      </svg>
    </div>
  );
};
