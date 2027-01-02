import { Link } from 'react-router-dom';
import Seo from '@/components/common/Seo';
import SizeVisualiser from '@/components/common/SizeVisualiser';
import { breadcrumbSchema } from '@/lib/seo';
import { SIZE_GUIDE } from '@/lib/guides';

export default function SizeGuide() {
  return (
    <div className="container-page max-w-6xl py-section-sm">
      <Seo
        title={SIZE_GUIDE.title}
        description={SIZE_GUIDE.description}
        canonical="/size-guide"
        schema={[breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Size Guide', path: '/size-guide' }])]}
      />
      <h1 className="font-display text-3xl sm:text-4xl text-ink">{SIZE_GUIDE.heading}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-ink-soft">{SIZE_GUIDE.intro}</p>

      <SizeVisualiser sizes={SIZE_GUIDE.sizes} />

      <div className="mt-10 grid gap-6 md:grid-cols-3 md:gap-8">
        {SIZE_GUIDE.tips.map((tip) => (
          <section key={tip.title} className="border-t-2 border-gold pt-4">
            <h2 className="font-display text-xl text-ink">{tip.title}</h2>
            <p className="mt-2 text-sm leading-7 text-ink-soft">{tip.text}</p>
          </section>
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-ink-soft">
        Not sure which size? <Link to="/contact" className="font-semibold text-gold-deep underline">Send us a photo of your wall</Link>
      </p>
    </div>
  );
}
