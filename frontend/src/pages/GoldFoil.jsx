import { Link } from 'react-router-dom';
import ProductGrid from '@/components/common/ProductGrid';
import ProductGridSkeleton from '@/components/common/ProductGridSkeleton';
import Seo from '@/components/common/Seo';
import useFetch from '@/hooks/useFetch';
import { normalizeProduct } from '@/lib/utils';
import { breadcrumbSchema, collectionSchema } from '@/lib/seo';
import { GOLD_FOIL, hasGoldFoil } from '@/lib/seoContent';

const PATH = '/gold-foil-wall-art';

export default function GoldFoil() {
  const { data, loading, error } = useFetch('/products?limit=100');
  const products = (data?.data || []).filter(hasGoldFoil).map(normalizeProduct);

  return (
    <div className="bg-bone">
      <Seo
        title={GOLD_FOIL.title}
        description={GOLD_FOIL.description}
        canonical={PATH}
        schema={[
          breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Gold Foil Wall Art', path: PATH }]),
          collectionSchema({ name: GOLD_FOIL.title, path: PATH, products }),
        ]}
      />
      <div className="border-b border-hairline/60 py-7 text-center sm:py-9">
        <div className="container-page">
          <p className="eyebrow-gold">Handcrafted in India</p>
          <h1 className="mt-2 font-display text-2xl leading-tight text-ink sm:text-3xl lg:text-4xl">{GOLD_FOIL.heading}</h1>
          <p className="mx-auto mt-2.5 max-w-md text-xs leading-relaxed text-ink-soft sm:text-sm">{GOLD_FOIL.blurb}</p>
        </div>
      </div>

      <div className="container-page py-section-sm">
        <h2 className="sr-only">Artworks</h2>
        {loading ? (
          <ProductGridSkeleton columns={4} count={8} />
        ) : error && !products.length ? (
          <p className="py-section text-center text-sm text-ink-muted">Could not load the artworks. Please refresh the page.</p>
        ) : (
          <ProductGrid products={products} eagerCount={4} />
        )}

        <div className="mx-auto mt-10 max-w-2xl space-y-6">
          {GOLD_FOIL.sections.map((section) => (
            <section key={section.title}>
              <h2 className="font-display text-xl text-ink">{section.title}</h2>
              <p className="mt-2 text-sm leading-7 text-ink-soft">{section.text}</p>
            </section>
          ))}
          <p className="text-center text-sm">
            <Link to="/size-guide" className="inline-block py-1 font-semibold text-gold-deep underline">See the size guide</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
