import Link from 'next/link';
import { getCollectionsPageContent } from '../../lib/cms';
import { getJwtFromCookies } from '../../lib/server-auth';
import { normalizeCollection, strapiFetch } from '../../lib/strapi';

export const metadata = { title: 'Collections - Hobbyist' };

function timeAgo(value) {
  if (!value) return '';
  const diff = Date.now() - new Date(value).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'today';
  if (days === 1) return '1d ago';
  return `${days}d ago`;
}

async function getCollectionsData() {
  const [pageContent, collectionsPayload, jwt] = await Promise.all([
    getCollectionsPageContent(),
    strapiFetch('/api/collections?sort=publishedAt:desc&pagination[pageSize]=40&populate=owner'),
    getJwtFromCookies(),
  ]);

  const collections = normalizeCollection(collectionsPayload);
  return { pageContent, collections, isAuthed: Boolean(jwt) };
}

export default async function CollectionsIndexPage({ searchParams }) {
  const { pageContent, collections, isAuthed } = await getCollectionsData();
  const resolvedParams = await searchParams;
  const header = pageContent?.header || {};
  const emptyState = pageContent?.emptyState || {};

  const q = String(resolvedParams?.q || '').trim().toLowerCase();
  const filteredCollections = q
    ? collections.filter((c) =>
      String(c.title || '').toLowerCase().includes(q) ||
      String(c.description || '').toLowerCase().includes(q)
    )
    : collections;

  return (
    <main className="stack">
      <section className="card stack">
        <div>
          <div className="kicker">{header.kicker || 'Hobbyist'}</div>
          <h1>{header.title || 'Collections'}</h1>
          <p className="muted">{header.description || 'Browse hobby collections curated by the community.'}</p>
        </div>

        {isAuthed ? (
          <Link href="/collections/new" className="btn btn--primary">Post a collection</Link>
        ) : (
          <Link href={pageContent?.loginPrompt?.href || '/login'} className="btn btn--secondary">
            {pageContent?.loginPrompt?.label || 'Log in to create a collection'}
          </Link>
        )}

        <form action="/collections" method="GET">
          <input
            type="search"
            name="q"
            defaultValue={resolvedParams?.q || ''}
            placeholder={pageContent?.searchPlaceholder || 'Search collections...'}
          />
        </form>
      </section>

      {!filteredCollections.length ? (
        <section className="card">
          <h2>{emptyState.title || 'No collections yet'}</h2>
          <p className="muted">{emptyState.description || 'Be the first to share your hobby collection.'}</p>
          {emptyState?.cta?.href && emptyState?.cta?.label ? (
            <p>
              <Link href={emptyState.cta.href}>{emptyState.cta.label}</Link>
            </p>
          ) : null}
        </section>
      ) : (
        <section className="stack">
          <h2>Collections</h2>
          <div className="grid-3" role="list">
            {filteredCollections.map((collection) => (
              <Link key={collection.id} href={`/collections/${collection.slug}`} role="listitem" className="tile">
                <div className="tile__title">{collection.title}</div>
                {collection.description ? <div className="tile__meta muted">{collection.description}</div> : null}
                <div className="tile__meta muted">
                  By {collection?.owner?.username || 'user'}
                  {Array.isArray(collection.items) ? ` · ${collection.items.length} items` : ''}
                  {collection.publishedAt ? ` · ${timeAgo(collection.publishedAt)}` : ''}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
