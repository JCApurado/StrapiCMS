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

		ctx.request.body = {
			...requestBody,
			data: {
				...data,
				reviewer: userId,
			},
		};

		return await super.create(ctx);
	},
}));
