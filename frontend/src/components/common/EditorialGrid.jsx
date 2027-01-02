import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import MediaImage from '@/components/ui/MediaImage';
import { cn } from '@/lib/utils';

// From md up. Below that the cards show one at a time, so the page stays short.
const columnClasses = {
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-2 xl:grid-cols-4',
};

const SLIDE_MS = 4000;
const GLIDE_MS = 900;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// How long a touch, tap or keyboard focus holds the current card.
const HOLD_MS = 8000;

/*
 * On phones one card shows at a time and they slide on their own, always forward:
 * a copy of the first card follows the last, and once it arrives the row is put
 * back to the start, which looks the same. From md up the cards sit side by side.
 */
export default function EditorialGrid({ items = [], columns = 3, className = '' }) {
  const track = useRef(null);
  const [index, setIndex] = useState(0);

  const loops = items.length > 1;
  const slides = loops ? [...items, items[0]] : items;
  const glide = useRef(0);

  // Distance from one card to the next, including the gap.
  const step = () => {
    const [first, second] = track.current.children;
    return second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
  };

  const stop = () => {
    cancelAnimationFrame(glide.current);
    glide.current = 0;
    if (track.current) track.current.style.scrollSnapType = '';
  };

  const onScroll = () => {
    const el = track.current;
    const at = el.scrollLeft / step();
    // On the copy of the first card: move to the real one without animation.
    if (loops && at >= items.length - 0.01) el.scrollLeft = 0;
    setIndex(Math.round(at) % items.length);
  };

  const show = (i) => {
    const el = track.current;
    stop();
    const from = el.scrollLeft;
    const distance = i * step() - from;
    const started = performance.now();
    // Snapping would pull each frame back to a card, so it is off while gliding.
    el.style.scrollSnapType = 'none';
    const frame = (now) => {
      const t = Math.min(1, (now - started) / GLIDE_MS);
      el.scrollLeft = from + distance * ease(t);
      if (t < 1) glide.current = requestAnimationFrame(frame);
      else stop();
    };
    glide.current = requestAnimationFrame(frame);
  };

  const heldUntil = useRef(0);
  const hold = () => {
    stop();
    heldUntil.current = Date.now() + HOLD_MS;
  };

  useEffect(() => {
    if (items.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => {
      const el = track.current;
      if (!el || document.hidden || Date.now() < heldUntil.current) return;
      if (el.scrollWidth <= el.clientWidth + 1) return; // side by side: nothing to slide
      const box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      show((Math.round(el.scrollLeft / step()) % items.length) + 1);
    }, SLIDE_MS);
    return () => {
      clearInterval(timer);
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  return (
    <div className={cn('relative mx-auto max-w-sm md:max-w-none', className)}>
      <div
        ref={track}
        onScroll={onScroll}
        onTouchStart={hold}
        onTouchEnd={hold}
        onPointerDown={hold}
        onFocus={hold}
        className={cn('scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto md:grid md:gap-6 md:overflow-visible', columnClasses[columns] || columnClasses[3])}
      >
        {slides.map((item, i) => (
          <Link
            key={i < items.length ? item.href || item.title : 'loop'}
            to={item.href}
            aria-hidden={i === items.length || undefined}
            tabIndex={i === items.length ? -1 : undefined}
            className={cn(
              'duration-700 md:scale-100 md:opacity-100',
              i % items.length === index ? 'scale-100 opacity-100' : 'scale-95 opacity-60',
              i === items.length && 'md:hidden',
              'group relative flex aspect-[3/4] w-full shrink-0 snap-center flex-col justify-end overflow-hidden rounded-3xl border border-hairline/70 bg-bone-soft shadow-[0_12px_36px_rgba(22,22,22,0.06)] transition-all hover:border-gold/70 hover:shadow-[0_20px_48px_rgba(22,22,22,0.14)] md:aspect-auto md:w-auto md:min-h-[28.75rem]'
            )}
          >
            <div className="absolute inset-0">
              <MediaImage
                src={item.image}
                alt={item.title}
                label={item.title}
                width={1000}
                height={1200}
                gravity="auto"
                sizes="(max-width: 768px) calc(100vw - 2rem), 33vw"
                className="h-full w-full"
                imgClassName="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 via-50% to-transparent" />
              <div className="absolute inset-0 bg-gold/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              {/* A fine gold frame, like the edge of a mounted print. */}
              <div className="pointer-events-none absolute inset-2.5 rounded-2xl border border-gold/60 md:hidden" />
            </div>

            <div className="relative flex flex-col p-5 md:p-7">
              <h3 className="max-w-xs font-display text-xl font-medium leading-snug text-white md:text-2xl">
                {item.title}
              </h3>
              {item.blurb && (
                <p className="mt-1.5 line-clamp-2 max-w-xs text-xs leading-relaxed text-white/80 transition-colors group-hover:text-white md:text-sm">
                  {item.blurb}
                </p>
              )}

              {/* Phones: badge and arrow along the bottom. Wider screens: badge above the title. */}
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-gold/40 pt-3 md:order-first md:mb-2.5 md:mt-0 md:border-0 md:pt-0">
                {item.eyebrow && (
                  <span className="w-fit rounded-full border border-gold/40 bg-black/60 px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-gold shadow-sm backdrop-blur-md md:py-0.5 md:tracking-[0.24em]">
                    {item.eyebrow}
                  </span>
                )}
                <span className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-ink md:hidden">
                  <FiArrowRight size={16} />
                </span>
              </div>

              <span className="mt-4 hidden w-fit items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.22em] text-white backdrop-blur-sm transition-all duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-ink group-hover:shadow-[0_4px_16px_rgba(197,158,89,0.3)] md:inline-flex">
                {item.ctaLabel || 'Explore'}
                <FiArrowRight size={11} className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {items.length > 1 && (
        <>
          <div className="mt-3 flex justify-center gap-1 md:hidden">
            {items.map((item, i) => (
              <button key={item.href || item.title} type="button" aria-label={`Show ${item.eyebrow || item.title}`} aria-current={i === index} onClick={() => {
                  hold();
                  show(i);
                }} className="flex h-6 w-8 items-center justify-center">
                <span className={cn('h-0.5 w-6 rounded-full transition-colors', i === index ? 'bg-gold-deep' : 'bg-ink/15')} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
