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

      const resolveTarget = async () => {
        const raw = targetId;
        let numericId = null;
        let documentId = null;

        if (typeof raw === 'number' && Number.isFinite(raw)) {
          numericId = raw;
        } else if (typeof raw === 'string') {
          const trimmed = raw.trim();
          if (/^\d+$/.test(trimmed)) {
            numericId = Number(trimmed);
          } else if (trimmed) {
            documentId = trimmed;
          }
        }

        let entity = null;
        if (numericId != null) {
          entity = await strapi.db.query(apiUid).findOne({
            where: { id: numericId },
            select: ['id', 'documentId', 'publishedAt'],
          });
        }
        if (!entity && documentId) {
          entity = await strapi.db.query(apiUid).findOne({
            where: { documentId },
            select: ['id', 'documentId', 'publishedAt'],
          });
        }

        if (!entity) {
          throw new Error(`${targetType} not found`);
        }

        return {
          id: entity.id,
          documentId: entity.documentId,
          status: entity.publishedAt ? 'published' : 'draft',
        };
      };

      const target = await resolveTarget();

      // 1. Find existing reaction record (Robust Lookup)
      const existing = await strapi.db.query('api::reaction.reaction').findOne({
        where: {
          user: user.id,
          [targetType]: target.id,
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
        await strapi.db.query('api::reaction.reaction').create({
          data: { 
            type, 
            user: user.id, 
            [targetType]: target.id,
          }
        });
      }

      // 3. Recalculate Totals
      /** @param {'like' | 'dislike'} reactionType */
      const fetchCounts = async (reactionType) => {
        const count = await strapi.db.query('api::reaction.reaction').count({
          where: {
            [targetType]: target.id,
            type: reactionType,
          },
        });
        return count ?? 0;
      };

      const likesCount = await fetchCounts('like');
      const dislikesCount = await fetchCounts('dislike');

      // 4. STRAPI 5 DOCUMENT SERVICE (The bridge between Draft and Published)
      // @ts-ignore
      if (strapi.documents && target.documentId) {
        // @ts-ignore
        await strapi.documents(apiUid)
          .update({
            documentId: target.documentId,
            data: {
              // @ts-ignore
              likesCount: likesCount,
              // @ts-ignore
              dislikesCount: dislikesCount,
            },
            status: target.status,
          })
          .catch(async () => {
            // If status guess was wrong, try both.
            // @ts-ignore
            await strapi.documents(apiUid).update({
              documentId: target.documentId,
              data: {
                // @ts-ignore
                likesCount: likesCount,
                // @ts-ignore
                dislikesCount: dislikesCount,
              },
              status: 'published',
            });
          })
          .catch(async () => {
            // @ts-ignore
            await strapi.documents(apiUid).update({
              documentId: target.documentId,
              data: {
                // @ts-ignore
                likesCount: likesCount,
                // @ts-ignore
                dislikesCount: dislikesCount,
              },
              status: 'draft',
            });
          });
      } else {
        // @ts-ignore
        await strapi.entityService.update(apiUid, target.id, {
          data: {
            // @ts-ignore
            likesCount: likesCount,
            // @ts-ignore
            dislikesCount: dislikesCount,
          },
        });
      }

      console.log(`[DocumentSync] ${targetType} ${target.documentId || target.id} -> L:${likesCount} D:${dislikesCount}`);

      return { 
        status: !existing ? 'created' : (existing.type === type ? 'removed' : 'updated'),
        counts: { likes: likesCount, dislikes: dislikesCount }
      };
    } catch (err) {
      console.error('[DocumentSync Error]', err);
      /** @type {any} */
      const anyErr = err;
      return ctx.internalServerError(anyErr?.message || 'Failed to toggle reaction');
    }
  },
}));
