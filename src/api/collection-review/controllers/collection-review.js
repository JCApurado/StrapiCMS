'use strict';

/**
 * collection-review controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::collection-review.collection-review', ({ strapi }) => ({
	async create(ctx) {
		const userId = ctx?.state?.user?.id;
		if (!userId) {
			return ctx.unauthorized();
		}

		const requestBody = ctx.request.body || {};
		const data = requestBody.data || {};
		const { reviewer, ...safeData } = data;

		const created = await strapi.entityService.create('api::collection-review.collection-review', {
			data: {
				...safeData,
				reviewer: userId,
			},
			populate: {
				collection: true,
				reviewer: { fields: ['id', 'documentId', 'username'] },
			},
		});

		return this.transformResponse(created);
	},
}));
