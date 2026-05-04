import Link from 'next/link';
import { getMediaUrl, normalizeCollection, strapiFetch } from '../../lib/strapi';
import { getJwtFromCookies } from '../../lib/server-auth';

const ALLOWED_TYPES = ['news', 'reviews', 'collections'];

function parseTypes(typesParam) {
  if (!typesParam) return ALLOWED_TYPES;
  const parts = String(typesParam)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const filtered = parts.filter((p) => ALLOWED_TYPES.includes(p));
  return filtered.length ? filtered : ALLOWED_TYPES;
}

function normalizeSort(sortParam) {
  const sort = String(sortParam || 'relevance');
  if (sort === 'newest' || sort === 'oldest' || sort === 'relevance') return sort;
  return 'relevance';
}

function addOrFilters(params, fields, query) {
  fields.forEach((field, idx) => {
    params.set(`filters[$or][${idx}][${field}][$containsi]`, query);
  });
}

function buildEndpoint(type, query, sort) {
  const params = new URLSearchParams();
  params.set('pagination[pageSize]', '12');

  const direction = sort === 'oldest' ? 'asc' : 'desc';

  if (type === 'news') {
    params.set('sort', `publishedAt:${direction}`);
    params.set('populate', 'coverImage');
    addOrFilters(params, ['title', 'excerpt'], query);
    return `/api/articles?${params.toString()}`;
  }

  if (type === 'reviews') {
    params.set('sort', `publishedAt:${direction}`);
    params.set('populate', 'coverImage');
    addOrFilters(params, ['title', 'summary', 'productName'], query);
    return `/api/reviews?${params.toString()}`;
  }

  // collections
  params.set('sort', `publishedAt:${direction}`);
  params.set('populate[0]', 'owner');
  params.set('populate[1]', 'items.image');
  addOrFilters(params, ['title', 'description'], query);
  return `/api/collections?${params.toString()}`;
}

export default async function SearchPage({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const q = (resolvedSearchParams?.q || '').trim();
  const types = parseTypes(resolvedSearchParams?.types);
  const sort = normalizeSort(resolvedSearchParams?.sort);
  const jwt = await getJwtFromCookies();

  if (!q) {
    return (
      <main className="card">
        <h1>Search</h1>
        <p className="muted">Use the Search menu in the top bar to search across news, reviews, and collections.</p>
      </main>
    );
  }

  const effectiveSort = sort === 'relevance' ? 'newest' : sort;

  let byType = {};
  let error = null;
  try {
    const results = await Promise.all(
      types.map(async (t) => {
        const endpoint = buildEndpoint(t, q, effectiveSort);
        const payload = await strapiFetch(endpoint, { token: jwt });
        return [t, normalizeCollection(payload)];
      })
    );
    byType = Object.fromEntries(results);
  } catch (e) {
    error = e?.message || 'Search failed.';
  }

  return (
    <main className="stack">
      <section className="card">
        <h1>Search</h1>
        <p className="muted">Results for “{q}”</p>
        {error ? <p className="muted">{error}</p> : null}
      </section>

      {types.includes('news') ? (
        <section className="stack">
          <h2>News</h2>
          {byType.news?.length ? (
            <div className="grid-3" role="list">
              {byType.news.map((a) => (
                <Link key={a.id} role="listitem" className="tile" href={`/news/${a.slug}`}>
                  <div className="tile__cover">
                    <img src={getMediaUrl(a.coverImage?.url)} alt="" className="tile__img" />
                  </div>
                  <div className="tile__content">
                    <div className="tile__title">{a.title}</div>
                    {a.excerpt ? <div className="tile__meta muted">{a.excerpt}</div> : null}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="muted">No news results.</p>
          )}
        </section>
      ) : null}

      {types.includes('reviews') ? (
        <section className="stack">
          <h2>Reviews</h2>
          {byType.reviews?.length ? (
            <div className="grid-3" role="list">
              {byType.reviews.map((r) => (
                <Link key={r.id} role="listitem" className="tile" href={`/reviews/${r.slug}`}>
                  <div className="tile__cover">
                    <img src={getMediaUrl(r.coverImage?.url)} alt="" className="tile__img" />
                  </div>
                  <div className="tile__content">
                    <div className="tile__title">{r.title}</div>
                    {r.productName ? <div className="tile__meta muted">Product: {r.productName}</div> : null}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="muted">No review results.</p>
          )}
        </section>
      ) : null}

      {types.includes('collections') ? (
        <section className="stack">
          <h2>Collections</h2>
          {byType.collections?.length ? (
            <div className="grid-3" role="list">
              {byType.collections.map((c) => {
                const firstImage = c.items?.[0]?.image;
                return (
                  <Link key={c.id} role="listitem" className="tile" href={`/collections/${c.slug}`}>
                    <div className="tile__cover">
                      <img src={getMediaUrl(firstImage?.url)} alt="" className="tile__img" />
                    </div>
                    <div className="tile__content">
                      <div className="tile__title">{c.title}</div>
                      <div className="tile__meta muted">
                        By {c.owner?.username || 'user'}
                        {c.description ? ` · ${c.description}` : ''}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="muted">No collection results.</p>
          )}
        </section>
      ) : null}
    </main>
  );
}
