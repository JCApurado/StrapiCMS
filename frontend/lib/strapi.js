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

  // If it's an array, normalize each item
  if (Array.isArray(entity)) {
    return entity.map(normalizeEntity);
  }

  // If it's a primitive, return as is
  if (typeof entity !== 'object') {
    return entity;
  }

  // Handle { data: ... } wrapper
  if (entity.data !== undefined) {
    return normalizeEntity(entity.data);
  }

  // At this point, entity is an object (either {id, attributes} or a flat object)
  const id = entity.id ?? entity.documentId;
  const attributes = entity.attributes ?? entity;

  // Combine ID and attributes
  const result = {};
  if (id !== undefined) result.id = id;
  
  if (typeof attributes === 'object' && attributes !== null) {
    Object.assign(result, attributes);
  }

  // Recursively normalize properties, but avoid infinite loops or re-normalizing common keys
  for (const key in result) {
    const value = result[key];
    
    // Skip normalization for known flat types or specific keys
    if (
      value && 
      typeof value === 'object' && 
      !Array.isArray(value) && 
      value.data === undefined && 
      value.attributes === undefined
    ) {
      // It looks flat already, but it might be a nested relation that IS flat (Strapi 5)
      // We still want to recurse once to be sure, but only if it's not a common primitive object (like a Date)
      if (!(value instanceof Date)) {
         // If it's just a regular object, we still check its children
         for (const subKey in value) {
            if (value[subKey] && typeof value[subKey] === 'object') {
                value[subKey] = normalizeEntity(value[subKey]);
            }
         }
      }
      continue;
    }

    if (value && typeof value === 'object') {
      result[key] = normalizeEntity(value);
    }
  }

  return result;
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
