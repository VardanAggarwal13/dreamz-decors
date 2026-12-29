import { Link } from 'react-router-dom';
import Seo from '@/components/common/Seo';
import { breadcrumbSchema } from '@/lib/seo';
import { SIZE_GUIDE } from '@/lib/guides';

export default function SizeGuide() {
  return (
    <div className="container-page max-w-3xl py-section-sm">
      <Seo
        title={SIZE_GUIDE.title}
        description={SIZE_GUIDE.description}
        canonical="/size-guide"
        schema={[breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Size Guide', path: '/size-guide' }])]}
      />
      <h1 className="font-display text-3xl sm:text-4xl text-ink">{SIZE_GUIDE.heading}</h1>
      <p className="mt-3 text-sm leading-7 text-ink-soft">{SIZE_GUIDE.intro}</p>

      <div className="surface-card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-hairline text-ink">
              <th className="px-4 py-3 font-semibold">Inches</th>
              <th className="px-4 py-3 font-semibold">Centimetres</th>
              <th className="px-4 py-3 font-semibold">Frame options</th>
            </tr>
          </thead>
          <tbody>
            {SIZE_GUIDE.sizes.map((row) => (
              <tr key={row.size} className="border-b border-hairline/60 text-ink-soft last:border-0">
                <td className="whitespace-nowrap px-4 py-2.5 font-medium text-ink">{row.size}</td>
                <td className="whitespace-nowrap px-4 py-2.5">{row.cm}</td>
                <td className="px-4 py-2.5">{row.frames}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {SIZE_GUIDE.tips.map((tip) => (
        <section key={tip.title} className="mt-8">
          <h2 className="font-display text-xl text-ink">{tip.title}</h2>
          <p className="mt-2 text-sm leading-7 text-ink-soft">{tip.text}</p>
        </section>
      ))}

      <p className="mt-10 text-sm text-ink-soft">
        Ready to choose? <Link to="/shop" className="font-semibold text-gold-deep underline">Browse all artworks</Link>
      </p>
    </div>
  );
}
