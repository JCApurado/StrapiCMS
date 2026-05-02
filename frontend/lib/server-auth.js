import { cookies } from 'next/headers';

export async function getJwtFromCookies() {
  const cookieStoreOrPromise = cookies();
  const cookieStore =
    typeof cookieStoreOrPromise?.then === 'function'
      ? await cookieStoreOrPromise
      : cookieStoreOrPromise;

  return cookieStore.get('strapi_jwt')?.value || null;
}
