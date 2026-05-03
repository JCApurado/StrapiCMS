'use server'

import { cookies } from 'next/headers';
import { strapiFetch, getStrapiUrl } from '../lib/strapi';
import { getJwtFromCookies } from '../lib/server-auth';

// Helper to get current user ID
async function getCurrentUserId(jwt) {
  const userRes = await fetch(`${getStrapiUrl()}/api/users/me`, {
    headers: { Authorization: `Bearer ${jwt}` }
  });
  if (!userRes.ok) return null;
  const user = await userRes.json();
  return user?.id || null;
}

// Action to check if an item is bookmarked
export async function checkIsBookmarked(itemType, itemId) {
  const jwt = await getJwtFromCookies();
  if (!jwt) return { isBookmarked: false };

  try {
    const userId = await getCurrentUserId(jwt);
    if (!userId) return { isBookmarked: false };

    const typeQuery = itemType === 'article' ? `filters[article][id][$eq]=${itemId}` : `filters[review][id][$eq]=${itemId}`;
    const url = `/api/bookmarks?filters[owner][id][$eq]=${userId}&${typeQuery}`;
    
    const res = await strapiFetch(url, { token: jwt });
    const isBookmarked = res?.data && res.data.length > 0;
    const bookmarkId = isBookmarked ? (res.data[0].documentId || res.data[0].id) : null;
    
    return { isBookmarked, bookmarkId };
  } catch (e) {
    return { isBookmarked: false };
  }
}

// Action to toggle bookmark status
export async function toggleBookmark(itemType, itemId) {
  const jwt = await getJwtFromCookies();
  if (!jwt) return { error: 'Not authenticated' };

  try {
    const userId = await getCurrentUserId(jwt);
    if (!userId) return { error: 'Failed to get user ID' };

    // Check existing bookmark
    const { isBookmarked, bookmarkId } = await checkIsBookmarked(itemType, itemId);

    if (isBookmarked && bookmarkId) {
      // Unsave (Delete bookmark)
      await strapiFetch(`/api/bookmarks/${bookmarkId}`, {
        method: 'DELETE',
        token: jwt,
      });
      return { success: true, isBookmarked: false };
    } else {
      // Save (Create bookmark)
      const payload = {
        data: {
          owner: userId,
        }
      };
      
      if (itemType === 'article') {
        payload.data.article = itemId;
      } else if (itemType === 'review') {
        payload.data.review = itemId;
      }

      await strapiFetch('/api/bookmarks', {
        method: 'POST',
        token: jwt,
        body: payload
      });
      return { success: true, isBookmarked: true };
    }
  } catch (e) {
    return { error: e.message || 'Failed to toggle bookmark' };
  }
}

// Action to get user's bookmarks for account page
export async function getUserBookmarks() {
  const jwt = await getJwtFromCookies();
  if (!jwt) return { error: 'Not authenticated' };

  try {
    const userId = await getCurrentUserId(jwt);
    if (!userId) return { error: 'Failed to get user ID' };

    const url = `/api/bookmarks?filters[owner][id][$eq]=${userId}&populate[0]=article.coverImage&populate[1]=review.coverImage&sort=createdAt:desc`;
    const res = await strapiFetch(url, { token: jwt });
    
    return { bookmarks: res?.data || [] };
  } catch (e) {
    return { error: e.message };
  }
}
