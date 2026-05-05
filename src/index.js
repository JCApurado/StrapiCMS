"use strict";

// Run environment validation early so missing secrets produce a clear error in logs
try {
  require('./validateEnv');
} catch (e) {
  // Re-throw to make sure Strapi fails fast; the error has already been logged.
  throw e;
}

module.exports = {
  register(/*{ strapi }*/) {},

  async bootstrap({ strapi }) {
    // Set up roles and permissions
    const roleQuery = strapi.db.query('plugin::users-permissions.role');
    const permissionQuery = strapi.db.query('plugin::users-permissions.permission');

    const getRoleByType = async (type) => roleQuery.findOne({ where: { type } });

    const ensureRole = async ({ type, name, description }) => {
      const existing = await getRoleByType(type);
      if (existing) return existing;
      return roleQuery.create({ data: { type, name, description } });
    };

    const ensurePermissions = async (roleId, actions) => {
      for (const action of actions) {
        const existing = await permissionQuery.findOne({ where: { action, role: roleId } });
        if (!existing) {
          await permissionQuery.create({ data: { action, role: roleId } });
        }
      }
    };

    const publicRole = await getRoleByType('public');
    const authenticatedRole = await getRoleByType('authenticated');

    if (!publicRole || !authenticatedRole) {
      strapi.log.warn('Users-permissions roles not ready; skipping permission bootstrap.');
      return;
    }

    const authorRole = await ensureRole({
      type: 'author',
      name: 'Author',
      description: 'Can publish news and product reviews.',
    });

    const readOnlyActions = [
      'api::global.global.find',
      'api::landing-page.landing-page.find',
      'api::news-page.news-page.find',
      'api::reviews-page.reviews-page.find',
      'api::collections-page.collections-page.find',
      'api::article.article.find',
      'api::article.article.findOne',
      'api::review.review.find',
      'api::review.review.findOne',
      'api::collection.collection.find',
      'api::collection.collection.findOne',
      'api::collection-review.collection-review.find',
      'api::collection-review.collection-review.findOne',
      'api::tag.tag.find',
      'api::tag.tag.findOne',
      'api::comment.comment.find',
      'api::comment.comment.findOne',
      'api::reaction.reaction.find',
      'api::reaction.reaction.findOne',
    ];

    await ensurePermissions(publicRole.id, [
      ...readOnlyActions,
      'plugin::users-permissions.user.find',
      'plugin::users-permissions.user.findOne',
    ]);
    await ensurePermissions(authenticatedRole.id, [
      ...readOnlyActions,
      'api::collection.collection.create',
      'api::collection.collection.update',
      'api::collection.collection.delete',
      'api::collection-review.collection-review.create',
      'api::collection-review.collection-review.update',
      'api::collection-review.collection-review.delete',
      'api::comment.comment.create',
      'api::reaction.reaction.toggle',
      'plugin::upload.content-api.upload',
      'plugin::users-permissions.user.find',
      'plugin::users-permissions.user.findOne',
    ]);

    await ensurePermissions(authorRole.id, [
      ...readOnlyActions,
      'api::article.article.create',
      'api::article.article.update',
      'api::article.article.delete',
      'api::review.review.create',
      'api::review.review.update',
      'api::review.review.delete',
      'plugin::upload.content-api.upload',
      'plugin::users-permissions.user.find',
      'plugin::users-permissions.user.findOne',
    ]);

    // Seed/update all single types with frontend-expected content.
    const now = new Date().toISOString();

    const upsertSingleType = async (uid, data) => {
      const query = strapi.db.query(uid);
      const existing = await query.findOne({});

      // Strapi v5 path: keep published and draft variants in sync when document API is available.
      if (strapi.documents) {
        if (existing?.documentId) {
          await strapi.documents(uid).update({
            documentId: existing.documentId,
            status: 'draft',
            data,
          });

          await strapi.documents(uid).update({
            documentId: existing.documentId,
            status: 'published',
            data,
          });
          return;
        }

        const created = await strapi.documents(uid).create({
          status: 'published',
          data,
        });

        if (created?.documentId) {
          await strapi.documents(uid).update({
            documentId: created.documentId,
            status: 'draft',
            data,
          });
        }
        return;
      }

      // Fallback for environments without document API.
      if (existing) {
        await strapi.entityService.update(uid, existing.id, {
          data: {
            ...data,
            publishedAt: existing.publishedAt || now,
          },
        });
        return;
      }

      await strapi.entityService.create(uid, {
        data: {
          ...data,
          publishedAt: now,
        },
      });
    };

    await upsertSingleType('api::global.global', {
      title: 'Hobbyist',
      description: 'News • Reviews • Collections',
      header: {
        logo: {
          href: '/',
          label: 'Hobbyist',
          isExternal: false,
        },
        navItems: [
          { href: '/news', label: 'News', isExternal: false, isButtonLink: false, type: null },
          { href: '/reviews', label: 'Reviews', isExternal: false, isButtonLink: false, type: null },
          { href: '/collections', label: 'Collections', isExternal: false, isButtonLink: false, type: null },
        ],
        cta: null,
      },
      footer: {
        logo: {
          href: '/',
          label: 'Hobbyist',
          isExternal: false,
        },
        navItems: [
          { href: '/', label: 'Home', isExternal: false, isButtonLink: false, type: null },
          { href: '/news', label: 'News', isExternal: false, isButtonLink: false, type: null },
          { href: '/reviews', label: 'Reviews', isExternal: false, isButtonLink: false, type: null },
          { href: '/collections', label: 'Collections', isExternal: false, isButtonLink: false, type: null },
        ],
        socialLinks: [],
        text: `© ${new Date().getFullYear()} Hobbyist. All rights reserved.`,
      },
    });

    // Seed/update Landing Page with frontend-expected content
    const landingSectionData = {
      latestNewsTitle: 'Latest news',
      latestNewsEmptyText: 'No news yet.',
      latestNewsCtaLabel: 'View all news',
      latestNewsCtaHref: '/news',
      latestReviewsTitle: 'Latest reviews',
      latestReviewsEmptyText: 'No reviews yet.',
      latestReviewsCtaLabel: 'View all reviews',
      latestReviewsCtaHref: '/reviews',
      latestCollectionsTitle: 'Latest collections',
      latestCollectionsEmptyText: 'No collections yet.',
      latestCollectionsCtaLabel: 'Browse collections',
      latestCollectionsCtaHref: '/collections',
      postCardTitle: 'Post yours',
      postCardDescription: 'Sign in to post your collection and review other collections.',
      postCardAccountCtaLabel: 'Go to account',
      postCardAccountCtaHref: '/account',
      postCardCollectionCtaLabel: 'Post a collection',
      postCardCollectionCtaHref: '/collections/new',
    };

    const landingPageData = {
      title: 'Hobbyist News & Reviews',
      description: 'News, reviews, and hobby collections (toys, gundam, anime figures).',
      ...landingSectionData,
      blocks: [
        {
          __component: 'blocks.hero',
          heading: 'Discover the latest releases, builds, and collections',
          text: 'Read news and product reviews from authors, then sign in to post your collection and review other collectors.',
          links: [
            { href: '/news', label: 'Browse news', isExternal: false, isButtonLink: true, type: 'PRIMARY' },
            { href: '/collections', label: 'Browse collections', isExternal: false, isButtonLink: true, type: 'SECONDARY' },
          ],
          image: null,
        },
      ],
    };

    await upsertSingleType('api::landing-page.landing-page', landingPageData);

    await upsertSingleType('api::news-page.news-page', {
      header: {
        kicker: 'Hobbyist',
        title: 'News',
        description: 'The latest hobby news, releases, and announcements.',
      },
      featuredLabel: 'Featured',
      latestLabel: 'Latest posts',
      moreLabel: 'More articles',
      emptyState: {
        title: 'No news yet',
        description: 'Publish your first news article.',
        cta: null,
      },
    });

    await upsertSingleType('api::reviews-page.reviews-page', {
      header: {
        kicker: 'Hobbyist',
        title: 'Reviews',
        description: 'Honest product reviews from the Hobbyist team.',
      },
      topRatedLabel: 'Top rated',
      emptyState: {
        title: 'No reviews yet',
        description: 'Publish your first review.',
        cta: null,
      },
    });

    await upsertSingleType('api::collections-page.collections-page', {
      header: {
        kicker: 'Hobbyist',
        title: 'Collections',
        description: 'Browse hobby collections curated by the community.',
      },
      searchPlaceholder: 'Search collections...',
      loginPrompt: {
        href: '/login',
        label: 'Log in to create a collection',
        isExternal: false,
      },
      emptyState: {
        title: 'No collections yet',
        description: 'Be the first to share your hobby collection.',
        cta: {
          href: '/collections/new',
          label: 'Post a collection',
          isExternal: false,
        },
      },
    });

    strapi.log.info('CMS roles/permissions ensured (public/authenticated/author).');
  },
};
