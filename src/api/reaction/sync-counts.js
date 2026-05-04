'use strict';

module.exports = {
  async bootstrap({ strapi }) {
    console.log('--- Syncing engagement counts ---');

    const types = ['article', 'review', 'collection'];

    for (const type of types) {
      const apiUid = `api::${type}.${type}`;
      const entities = await strapi.entityService.findMany(apiUid);

      for (const entity of entities) {
        const id = entity.id;

        const likesCount = await strapi.db.query('api::reaction.reaction').count({
          where: {
            [type]: id,
            type: 'like',
          },
        });

        const dislikesCount = await strapi.db.query('api::reaction.reaction').count({
          where: {
            [type]: id,
            type: 'dislike',
          },
        });

        await strapi.entityService.update(apiUid, id, {
          data: { likesCount, dislikesCount },
        });

        console.log(`Updated ${type} ${id}: Likes=${likesCount}, Dislikes=${dislikesCount}`);
      }
    }

    console.log('--- Sync complete ---');
  },
};
