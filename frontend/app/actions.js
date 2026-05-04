'use server'

import { cookies } from 'next/headers';
import { strapiFetch } from '../lib/strapi';
import { getJwtFromCookies } from '../lib/server-auth';

// Action to check if an item is bookmarked
export async function checkIsBookmarked(itemType, itemId) {
  const jwt = await getJwtFromCookies();
  if (!jwt) return { isBookmarked: false };

  try {
    const params = new URLSearchParams();
    params.set('me', '1');
    params.set('itemType', itemType);
    params.set('itemId', String(itemId));
    const url = `/api/bookmarks?${params.toString()}`;
    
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
        data: {}
      };
      
      if (itemType === 'article') {
        payload.data.article = { connect: [itemId] };
      } else if (itemType === 'review') {
        payload.data.review = { connect: [itemId] };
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
    const url = `/api/bookmarks?me=1`;
    const res = await strapiFetch(url, { token: jwt });
    
    return { bookmarks: res?.data || [] };
  } catch (e) {
    return { error: e.message };
  }
}
