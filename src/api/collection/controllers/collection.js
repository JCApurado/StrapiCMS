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
		const { owner, ...safeData } = data;

		// Simple slugify helper
		const slugify = (text) =>
			text
				.toString()
				.toLowerCase()
				.trim()
				.replace(/\s+/g, '-')     // Replace spaces with -
				.replace(/[^\w-]+/g, '')  // Remove all non-word chars
				.replace(/--+/g, '-');    // Replace multiple - with single -

		// Auto-generate unique slug if missing
		if (!safeData.slug && safeData.title) {
			safeData.slug = `${slugify(safeData.title)}-${Date.now()}`;
		}

		const publishedAt = safeData.publishedAt || new Date().toISOString();

		const created = await strapi.entityService.create('api::collection.collection', {
			data: {
				...safeData,
				owner: userId,
				publishedAt,
			},
			// @ts-ignore
			populate: {
				owner: { fields: ['id', 'username'] },
				coverImage: true,
				items: {
					populate: {
						image: true,
					},
				},
			},
		});

		return this.transformResponse(created);
	},

	async update(ctx) {
		const { id } = ctx.params;
		const userId = ctx?.state?.user?.id;

		if (!userId) {
			return ctx.unauthorized();
		}

		// Check ownership
		const existing = await strapi.entityService.findOne('api::collection.collection', id, {
			populate: { owner: true },
		});

		if (!existing) {
			return ctx.notFound();
		}

		if (existing && existing['owner'] && existing['owner'].id !== userId) {
			return ctx.forbidden('You do not own this collection');
		}

		const requestBody = ctx.request.body || {};
		const data = requestBody.data || {};
		const { owner, ...safeData } = data; // Prevent changing owner

		const updated = await strapi.entityService.update('api::collection.collection', id, {
			data: safeData,
			// @ts-ignore
			populate: {
				owner: { fields: ['id', 'username'] },
				coverImage: true,
				items: {
					populate: {
						image: true,
					},
				},
			},
		});

		return this.transformResponse(updated);
	},
}));
