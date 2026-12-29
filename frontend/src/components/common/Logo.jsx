import { brand } from '@/lib/brand';
import { cn } from '@/lib/utils';

const LOGO_SRC = '/logo.webp';

export default function Logo({ variant = 'horizontal', className = '' }) {
  if (variant === 'emblem') {
    return (
      <img
        src={LOGO_SRC}
        alt={brand.name}
        width={56}
        height={56}
        draggable="false"
        loading="eager"
        decoding="async"
        className={cn('h-12 w-auto select-none object-contain sm:h-14', className)}
      />
    );
  }

  if (variant === 'stacked') {
    return (
      <div className={cn('flex flex-col items-center', className)}>
        <img
          src={LOGO_SRC}
          alt={brand.name}
          width={144}
          height={144}
          draggable="false"
          loading="eager"
          decoding="async"
          className="h-28 w-auto select-none object-contain sm:h-36"
        />
        <span className="mt-2 text-[0.6875rem] uppercase tracking-[0.4em] text-ink/50 sm:text-[0.75rem]">
          Creative - Decors - Innovative - Design
        </span>
      </div>
    );
  }

  return (
    <img
      src={LOGO_SRC}
      alt={brand.name}
      width={212}
      height={192}
      draggable="false"
      loading="eager"
      decoding="async"
      className={cn('h-14 w-auto max-w-[13.75rem] select-none object-contain sm:h-16 sm:max-w-[17.5rem]', className)}
    />
  );
}