export function getStrapiUrl() {
  return (
    process.env.NEXT_PUBLIC_STRAPI_URL ||
    process.env.STRAPI_URL ||
    'http://127.0.0.1:1337'
  );
}

export function getMediaUrl(url) {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${getStrapiUrl()}${url}`;
}

export function normalizeEntity(entity) {
  if (!entity) return null;
  const attributes = entity.attributes ?? entity;
  return {
    id: entity.id ?? attributes.id ?? entity.documentId ?? attributes.documentId,
    ...attributes,
  };
}

export function normalizeCollection(payload) {
  const list = payload?.data;
  if (!Array.isArray(list)) return [];
  return list.map(normalizeEntity).filter(Boolean);
}

export async function strapiFetch(path, { token, method, body, cache } = {}) {
  const url = `${getStrapiUrl()}${path.startsWith('/') ? '' : '/'}${path}`;

  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      method: method || 'GET',
      headers,
      body: body ? JSON.stringify(body) : undefined,
      cache: cache || 'no-store',
    });
  } catch (cause) {
    const error = new Error(
      `Failed to fetch Strapi at ${url}. ` +
        `Check that Strapi is running and NEXT_PUBLIC_STRAPI_URL points to it.`
    );
    error.cause = cause;
    throw error;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || response.statusText;
    const error = new Error(message || `Request failed (${response.status})`);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}
