import Link from 'next/link';
import { getReviewsPageContent } from '../../lib/cms';
import { normalizeCollection, strapiFetch } from '../../lib/strapi';

export const metadata = { title: 'Reviews - Hobbyist' };

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

async function getReviewsData() {
  const [pageContent, reviewsPayload] = await Promise.all([
    getReviewsPageContent(),
    strapiFetch('/api/reviews?sort=publishedAt:desc&pagination[pageSize]=30&populate=coverImage'),
  ]);

  const reviews = normalizeCollection(reviewsPayload);
  return { pageContent, reviews };
}

export default async function ReviewsIndexPage() {
  const { pageContent, reviews } = await getReviewsData();
  const header = pageContent?.header || {};
  const emptyState = pageContent?.emptyState || {};

  const topRated = [...reviews]
    .filter((r) => Number.isFinite(r.rating))
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 3);

  return (
    <main className="stack">
      <section className="card">
        <div className="kicker">{header.kicker || 'Hobbyist'}</div>
        <h1>{header.title || 'Reviews'}</h1>
        <p className="muted">{header.description || 'Honest product reviews from the Hobbyist team.'}</p>
      </section>

      {!reviews.length ? (
        <section className="card">
          <h2>{emptyState.title || 'No reviews yet'}</h2>
          <p className="muted">{emptyState.description || 'Publish your first review.'}</p>
          {emptyState?.cta?.href && emptyState?.cta?.label ? (
            <p>
              <Link href={emptyState.cta.href}>{emptyState.cta.label}</Link>
            </p>
          ) : null}
        </section>
      ) : (
        <>
          {topRated.length ? (
            <section className="card stack">
              <h2>{pageContent?.topRatedLabel || 'Top rated'}</h2>
              <div className="stack">
                {topRated.map((review) => (
                  <Link key={review.id} href={`/reviews/${review.slug}`} className="listItem">
                    <div className="tile__title">{review.title}</div>
                    <div className="muted">
                      {review.productName || 'Product'}
                      {Number.isFinite(review.rating) ? ` · ${review.rating}/10` : ''}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <section className="stack">
            <h2>All reviews</h2>
            <div className="grid-3" role="list">
              {reviews.map((review) => (
                <Link key={review.id} href={`/reviews/${review.slug}`} role="listitem" className="tile">
                  <div className="tile__title">{review.title}</div>
                  <div className="tile__meta muted">
                    {review.productName || 'Product'}
                    {Number.isFinite(review.rating) ? ` · ${review.rating}/10` : ''}
                  </div>
                  {review.summary ? <div className="tile__meta muted">{review.summary}</div> : null}
                  {review.publishedAt ? <div className="tile__meta muted">{formatDate(review.publishedAt)}</div> : null}
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
