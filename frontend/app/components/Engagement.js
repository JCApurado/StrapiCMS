import { normalizeCollection, strapiFetch } from '../../lib/strapi';
import { getJwtFromCookies } from '../../lib/server-auth';
import EngagementClient from './EngagementClient';

export default async function Engagement({ type, id, jwt: propJwt }) {
  // Ensure we have the JWT even if not passed as a prop
  const jwt = propJwt || await getJwtFromCookies();
  const isAuthed = !!jwt;

  // Fetch Comments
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

  return (
    <EngagementClient 
      type={type}
      id={id}
      initialComments={comments}
      isAuthed={isAuthed}
    />
  );
}
