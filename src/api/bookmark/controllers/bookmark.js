'use strict';

/**
 * bookmark controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::bookmark.bookmark', ({ strapi }) => ({
	async create(ctx) {
		const userId = ctx?.state?.user?.id;
		if (!userId) {
			return ctx.unauthorized();
		}

		const requestBody = ctx.request.body || {};
		const data = requestBody.data || {};
		const { owner, ...safeData } = data;

		const created = await strapi.entityService.create('api::bookmark.bookmark', {
			data: {
				...safeData,
				owner: userId,
			},
			populate: {
				owner: true,
				article: { populate: ['coverImage'] },
				review: { populate: ['coverImage'] },
			},
		});

		return this.transformResponse ? this.transformResponse(created) : created;
	},

	async find(ctx) {
		if (!ctx?.query?.me) {
			return await super.find(ctx);
		}

		const userId = ctx?.state?.user?.id;
		if (!userId) {
			return ctx.unauthorized();
		}

		const itemType = ctx.query?.itemType;
		const itemId = ctx.query?.itemId;
		const filters = {
			owner: userId,
			...(itemType === 'article' && itemId ? { article: itemId } : {}),
			...(itemType === 'review' && itemId ? { review: itemId } : {}),
		};

		const bookmarks = await strapi.entityService.findMany('api::bookmark.bookmark', {
			filters,
			populate: {
				article: { populate: ['coverImage'] },
				review: { populate: ['coverImage'] },
			},
			sort: { createdAt: 'desc' },
			limit: itemId ? 1 : undefined,
		});

		return this.transformResponse ? this.transformResponse(bookmarks) : bookmarks;
	},
}));
