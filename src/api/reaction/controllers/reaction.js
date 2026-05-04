'use strict';

/**
 * reaction controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::reaction.reaction', ({ strapi }) => ({
  async toggle(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const { type, articleId, reviewId, collectionId } = ctx.request.body;
    const targetType = articleId ? 'article' : reviewId ? 'review' : 'collection';
    const targetId = articleId || reviewId || collectionId;
    
    if (!type || !targetId) return ctx.badRequest('Missing type or target ID');

    try {
      const apiUid = `api::${targetType}.${targetType}`;

      // 1. Find existing reaction record
      const filters = { user: user.id };
      if (articleId) filters.article = articleId;
      if (reviewId) filters.review = reviewId;
      if (collectionId) filters.collection = collectionId;

      const [existing] = await strapi.entityService.findMany('api::reaction.reaction', { filters });

      // 2. Perform Toggle Logic
      if (existing && existing.type === type) {
        await strapi.entityService.delete('api::reaction.reaction', existing.id);
      } else if (existing) {
        await strapi.entityService.update('api::reaction.reaction', existing.id, { data: { type } });
      } else {
        await strapi.entityService.create('api::reaction.reaction', {
          data: { type, user: user.id, article: articleId, review: reviewId, collection: collectionId }
        });
      }

      // 3. Recalculate Totals
      const fetchCounts = async (reactionType) => {
        const count = await strapi.db.query('api::reaction.reaction').count({
          where: {
            [targetType]: {
              documentId: targetId
            },
            type: reactionType,
          },
        }).catch(async () => {
          return await strapi.db.query('api::reaction.reaction').count({
            where: {
              [targetType]: { id: targetId },
              type: reactionType,
            },
          });
        });
        return count || 0;
      };

      const likesCount = await fetchCounts('like');
      const dislikesCount = await fetchCounts('dislike');

      // 4. STRAPI 5 DOCUMENT SERVICE (The bridge between Draft and Published)
      // This ensures the live website sees the updates immediately
      if (strapi.documents) {
        await strapi.documents(apiUid).update({
          documentId: targetId,
          data: {
            likesCount: likesCount,
            dislikesCount: dislikesCount,
          },
          status: 'published', // Force it to the live version
        });
      } else {
        // Fallback for older Strapi 5 betas or specific configs
        await strapi.entityService.update(apiUid, targetId, {
          data: {
            likesCount: likesCount,
            dislikesCount: dislikesCount,
            publishedAt: new Date(),
          },
        });
      }

      console.log(`[DocumentSync] ${targetType} ${targetId} -> L:${likesCount} D:${dislikesCount}`);

      return { 
        status: !existing ? 'created' : (existing.type === type ? 'removed' : 'updated'),
        counts: { likes: likesCount, dislikes: dislikesCount }
      };
    } catch (err) {
      console.error('[DocumentSync Error]', err);
      return ctx.badRequest(err.message);
    }
  },
}));
