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

		const publishedAt = data.publishedAt || new Date().toISOString();

		ctx.request.body = {
			...requestBody,
			data: {
				...data,
				owner: userId,
				publishedAt,
			},
		};

		return await super.create(ctx);
	},
}));
