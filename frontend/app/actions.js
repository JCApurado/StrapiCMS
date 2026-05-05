'use server'

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { strapiFetch, normalizeEntity } from '../lib/strapi';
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
// Action to toggle reaction (like/dislike)
export async function toggleReaction({ type, articleId, reviewId, collectionId, path }) {
  const jwt = await getJwtFromCookies();
  if (!jwt) return { error: 'Not authenticated' };

  try {
    const res = await strapiFetch('/api/reactions/toggle', {
      method: 'POST',
      token: jwt,
      body: { type, articleId, reviewId, collectionId }
    });
    
    if (path) revalidatePath(path);
    return { success: true, ...res };
  } catch (e) {
    return {
      error: e?.message || 'Failed to toggle reaction',
      status: e?.status,
      payload: e?.payload,
    };
  }
}

// Action to add a comment
export async function addComment({ content, articleId, reviewId, collectionId, path }) {
  const jwt = await getJwtFromCookies();
  if (!jwt) return { error: 'Not authenticated' };

  try {
    const data = { content };
    if (articleId) data.article = articleId;
    if (reviewId) data.review = reviewId;
    if (collectionId) data.collection = collectionId;

    const res = await strapiFetch('/api/comments', {
      method: 'POST',
      token: jwt,
      body: { data }
    });
    
    if (path) revalidatePath(path);
    const normalized = normalizeEntity(res.data);
    return { success: true, data: normalized };
  } catch (e) {
    return { error: e.message || 'Failed to post comment' };
  }
}

// Action to update user profile
export async function updateUserProfile(data) {
  const jwt = await getJwtFromCookies();
  if (!jwt) return { error: 'Not authenticated' };

  try {
    const me = await strapiFetch('/api/users/me', { token: jwt });
    if (!me?.id) return { error: 'User not found' };

    // Strapi users-permissions update endpoint
    const res = await strapiFetch(`/api/users/${me.id}`, {
      method: 'PUT',
      token: jwt,
      body: data
    });

    revalidatePath('/account');
    return { success: true, data: res };
  } catch (e) {
    return { error: e.message || 'Failed to update profile' };
  }
}
