import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

// The drawn wall, in inches. Everything on it is placed to this scale.
const WALL_W = 144;
const WALL_H = 120;
const FLOOR = 4;
const SOFA_W = 72;
const SOFA_H = 34;
const GAP = 8;

const x = (inches) => `${(inches / WALL_W) * 100}%`;
const y = (inches) => `${(inches / WALL_H) * 100}%`;

const FRAMES = [
  { name: 'Without Frame', border: '0', className: '' },
  { name: 'Black', border: '1.5', className: 'bg-[#1b1917]' },
  { name: 'Antique', border: '2.5', className: 'bg-[linear-gradient(135deg,#7a5a24,#e3c57e_35%,#8a6a2e_65%,#d9b768)]' },
  { name: 'Stretched', border: '0', className: 'shadow-[0.35rem_0.35rem_0_#b9ac93]' },
];

const chip = (on) =>
  cn(
    'rounded-xl border px-2 py-2 text-center transition-colors',
    on ? 'border-gold-deep bg-gold-deep text-bone' : 'border-hairline bg-bone-soft text-ink hover:border-gold'
  );

// A gold-line landscape standing in for the artwork: it crops cleanly to any shape.
function Canvas() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <rect width="100" height="100" fill="#1f2b2a" />
      <circle cx="58" cy="36" r="14" fill="#c59e59" />
      <path d="M0 68 C20 52 36 56 52 66 S82 74 100 56 V100 H0Z" fill="#2f4240" />
      <path d="M0 82 C24 68 44 84 66 78 S90 70 100 74 V100 H0Z" fill="#131c1b" />
      <g fill="none" stroke="#e3c57e" strokeWidth="0.8">
        <path d="M0 68 C20 52 36 56 52 66 S82 74 100 56" />
        <path d="M0 82 C24 68 44 84 66 78 S90 70 100 74" />
      </g>
    </svg>
  );
}

function Sofa() {
  const left = (WALL_W - SOFA_W) / 2;
  const part = (l, bottom, w, h, className) => (
    <span className={cn('absolute', className)} style={{ left: x(l), bottom: y(FLOOR + bottom), width: x(w), height: y(h) }} />
  );
  return (
    <>
      {part(left + 6, 12, SOFA_W - 12, SOFA_H - 12, 'rounded-t-2xl bg-[#b7a78c]')}
      {part(left, 5, 8, 20, 'rounded-t-xl bg-[#a8977b]')}
      {part(left + SOFA_W - 8, 5, 8, 20, 'rounded-t-xl bg-[#a8977b]')}
      {part(left + 7, 5, SOFA_W - 14, 12, 'rounded-md bg-[#c4b59a]')}
      {part(left + 5, 0, 2, 5, 'bg-[#4a3f30]')}
      {part(left + SOFA_W - 7, 0, 2, 5, 'bg-[#4a3f30]')}
    </>
  );
}

export default function SizeVisualiser({ sizes }) {
  const [size, setSize] = useState('36×48');
  const [sideways, setSideways] = useState(true);
  const [frameName, setFrameName] = useState('Black');

  const row = sizes.find((s) => s.size === size) || sizes[0];
  const framable = row.frames !== 'Without Frame only';
  const frame = FRAMES.find((f) => f.name === (framable ? frameName : 'Without Frame'));

  const [short, long] = row.size.split('×').map(Number).sort((a, b) => a - b);
  const width = sideways ? long : short;
  const height = sideways ? short : long;
  const cm = (inches) => Math.round(inches * 2.54);

  const aboveSofa = FLOOR + SOFA_H + GAP + height <= WALL_H - 2;
  const bottom = aboveSofa ? FLOOR + SOFA_H + GAP : Math.max(2, (WALL_H - height) / 2);

  const groups = [
    { title: 'Framed or unframed', rows: sizes.filter((s) => s.frames !== 'Without Frame only') },
    { title: 'Without frame only', rows: sizes.filter((s) => s.frames === 'Without Frame only') },
  ];

  return (
    <div className="mt-5 grid items-start gap-5 sm:mt-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10">
      <figure className="lg:sticky lg:top-28">
        <div className="relative aspect-[6/5] w-full overflow-hidden rounded-3xl border border-hairline bg-bone-muted shadow-soft">
          <span className="absolute inset-x-0 bottom-0 border-t border-ink/15 bg-[#d9cbb0]" style={{ height: y(FLOOR) }} />
          <div
            className={cn('absolute shadow-[0_0.6rem_1.4rem_rgba(22,22,22,0.25)] transition-all duration-500 motion-reduce:transition-none', frame.className)}
            style={{
              left: x((WALL_W - width) / 2),
              bottom: y(bottom),
              width: x(width),
              height: y(height),
              // Percent padding follows the parent's width, so it stays even on all four sides.
              padding: `${(Number(frame.border) / WALL_W) * 100}%`,
            }}
          >
            <Canvas />
          </div>
          {aboveSofa && <Sofa />}
        </div>
        <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1" aria-live="polite">
          <span className="font-display text-2xl text-ink sm:text-3xl">
            {width} × {height} in
          </span>
          <span className="text-sm text-ink-soft">
            {cm(width)} × {cm(height)} cm
          </span>
          <span className="w-full text-sm leading-6 text-ink-soft">
            {aboveSofa
              ? `Drawn to scale above a ${SOFA_W}-inch sofa. This width suits furniture about ${Math.round(width * 1.5)} inches wide.`
              : 'Too tall to hang above a sofa this way, so it is shown on an open wall.'}
          </span>
        </figcaption>
      </figure>

      <div className="space-y-5">
        {groups.map((group) => (
          <fieldset key={group.title}>
            <legend className="mb-2 font-display text-lg text-ink">{group.title}</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
              {group.rows.map((s) => (
                <button key={s.size} type="button" aria-pressed={s.size === row.size} onClick={() => setSize(s.size)} className={chip(s.size === row.size)}>
                  <span className="block text-sm font-semibold">{s.size}</span>
                  <span className="block text-[0.6875rem] opacity-80">{s.cm} cm</span>
                </button>
              ))}
            </div>
          </fieldset>
        ))}

        <fieldset>
          <legend className="mb-2 font-display text-lg text-ink">Which way up</legend>
          <div className="grid grid-cols-2 gap-2">
            {[['Sideways', true], ['Upright', false]].map(([label, value]) => (
              <button key={label} type="button" aria-pressed={sideways === value} onClick={() => setSideways(value)} className={cn(chip(sideways === value), 'text-sm font-medium')}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-display text-lg text-ink">Frame</legend>
          <div className="grid grid-cols-2 gap-2">
            {FRAMES.map((f) => {
              const disabled = !framable && f.name !== 'Without Frame';
              return (
                <button
                  key={f.name}
                  type="button"
                  disabled={disabled}
                  aria-pressed={frame.name === f.name}
                  onClick={() => setFrameName(f.name)}
                  className={cn(chip(frame.name === f.name), 'text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-hairline')}
                >
                  {f.name}
                </button>
              );
            })}
          </div>
          {!framable && <p className="mt-2 text-xs text-ink-soft">This size is sold without a frame.</p>}
        </fieldset>

        <Button asChild variant="primary" size="lg" className="w-full">
          <Link to="/shop">Browse all artworks</Link>
        </Button>
      </div>
    </div>
  );
}
