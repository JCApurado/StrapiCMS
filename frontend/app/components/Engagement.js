import { normalizeCollection, strapiFetch } from '../../lib/strapi';
import { getJwtFromCookies } from '../../lib/server-auth';
import EngagementClient from './EngagementClient';

export default async function Engagement({ type, id, jwt: propJwt }) {
  // Ensure we have the JWT even if not passed as a prop
  const jwt = propJwt || await getJwtFromCookies();
  const isAuthed = !!jwt;
  let currentUserReaction = null;

  // 1. Fetch the Target Item with counts
  // We check both documentId and numeric ID to be 100% sure
  let articleRes = await strapiFetch(
    `/api/${type}s?filters[documentId][$eq]=${id}`,
    { cache: 'no-store' }
  );
  
  let article = normalizeCollection(articleRes)[0];
  
  // Fallback if not found by documentId
  if (!article) {
    articleRes = await strapiFetch(
      `/api/${type}s?filters[id][$eq]=${id}`,
      { cache: 'no-store' }
    );
    article = normalizeCollection(articleRes)[0];
  }

  const likesCount = article?.likesCount || 0;
  const dislikesCount = article?.dislikesCount || 0;

  // 2. Fetch Comments
  const commentsRes = await strapiFetch(
    `/api/comments?filters[${type}][documentId][$eq]=${id}&populate=author`,
    { cache: 'no-store' }
  ).catch(async () => {
    return await strapiFetch(
      `/api/comments?filters[${type}][id][$eq]=${id}&populate=author`,
      { cache: 'no-store' }
    );
  });
  
  const comments = normalizeCollection(commentsRes);

  // 3. Check current user's reaction
  if (isAuthed) {
    const user = await strapiFetch('/api/users/me', { token: jwt }).catch(() => null);
    if (user) {
      const reactionRes = await strapiFetch(
        `/api/reactions?filters[user][id][$eq]=${user.id}&filters[$or][0][${type}][documentId][$eq]=${id}&filters[$or][1][${type}][id][$eq]=${id}`,
        { token: jwt, cache: 'no-store' }
      ).catch(() => null);

      if (reactionRes?.data && reactionRes.data.length > 0) {
        currentUserReaction = reactionRes.data[0].type || reactionRes.data[0].attributes?.type;
      }
    }
  }

  return (
    <EngagementClient 
      type={type}
      id={id}
      initialComments={comments}
      initialLikes={likesCount}
      initialDislikes={dislikesCount}
      currentUserReaction={currentUserReaction}
      isAuthed={isAuthed}
    />
  );
}
