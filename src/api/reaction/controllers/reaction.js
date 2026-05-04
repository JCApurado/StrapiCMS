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

      // 1. Find existing reaction record (Robust Lookup)
      const existing = await strapi.db.query('api::reaction.reaction').findOne({
        where: {
          user: user.id,
          [targetType]: {
            $or: [
              { documentId: targetId },
              { id: targetId }
            ]
          }
        }
      });

      // 2. Perform Toggle Logic
      if (existing && existing.type === type) {
        // Toggle Off: Remove the reaction
        await strapi.db.query('api::reaction.reaction').delete({ where: { id: existing.id } });
      } else if (existing) {
        // Switch: Change type (e.g. like -> dislike)
        await strapi.db.query('api::reaction.reaction').update({
          where: { id: existing.id },
          data: { type }
        });
      } else {
        // Create: New reaction
        // We need the numeric ID of the target to create a record in Strapi
        let targetNumericId = targetId;
        if (typeof targetId === 'string') {
          const targetItem = await strapi.db.query(apiUid).findOne({ where: { documentId: targetId } });
          if (targetItem) targetNumericId = targetItem.id;
        }

        await strapi.db.query('api::reaction.reaction').create({
          data: { 
            type, 
            user: user.id, 
            [targetType]: targetNumericId 
          }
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
      // @ts-ignore
      if (strapi.documents) {
        // @ts-ignore
        await strapi.documents(apiUid).update({
          documentId: targetId,
          data: {
            // @ts-ignore
            likesCount: likesCount,
            // @ts-ignore
            dislikesCount: dislikesCount,
          },
          status: 'published',
        });
      } else {
        // @ts-ignore
        await strapi.entityService.update(apiUid, targetId, {
          data: {
            // @ts-ignore
            likesCount: likesCount,
            // @ts-ignore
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
