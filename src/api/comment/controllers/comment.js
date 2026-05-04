'use strict';

/**
 * comment controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::comment.comment', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) {
      return ctx.unauthorized();
    }

    const requestBody = ctx.request.body || {};
    const data = requestBody.data || {};

    // Force author to be the current user
    const created = await strapi.entityService.create('api::comment.comment', {
      data: {
        ...data,
        author: user.id,
      },
      // @ts-ignore
      populate: {
        author: { fields: ['id', 'username'] },
      },
    });

    return this.transformResponse(created);
  },
}));
