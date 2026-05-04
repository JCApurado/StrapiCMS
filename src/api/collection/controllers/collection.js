'use strict';

/**
 * collection controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::collection.collection', ({ strapi }) => ({
	async create(ctx) {
		const userId = ctx?.state?.user?.id;
		if (!userId) {
			return ctx.unauthorized();
		}

		const requestBody = ctx.request.body || {};
		const data = requestBody.data || {};
		const { items, owner, ...safeData } = data;

		const publishedAt = safeData.publishedAt || new Date().toISOString();

		const created = await strapi.entityService.create('api::collection.collection', {
			data: {
				...safeData,
				owner: userId,
				publishedAt,
			},
			populate: {
				owner: { fields: ['id', 'documentId', 'username'] },
				articles: { populate: ['coverImage', 'author'] },
				reviews: { populate: ['coverImage', 'author'] },
				coverImage: true,
			},
		});

		return this.transformResponse(created);
	},
}));
