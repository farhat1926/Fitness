
/**
 * activity-log controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController(
  'api::activity-log.activity-log',
  ({ strapi }) => ({
    async create(ctx) {
  const user = ctx.state.user;

  if (!user) {
    return ctx.unauthorized('Login required');
  }

  const body = ctx.request.body?.data;

  if (!body) {
    return ctx.badRequest('Data is required');
  }

  const entry = await strapi
    .documents('api::activity-log.activity-log')
    .create({
      data: {
        name: body.name,
        duration: body.duration,
        calories: body.calories,
        users_permissions_user: user.id,
      },
      status: 'published',
    });

  return {
    data: {
      documentId: entry.documentId,
      name: entry.name,
      duration: entry.duration,
      calories: entry.calories,
      publishedAt: entry.publishedAt,
    },
  };
},

    async find(ctx) {
  const user = ctx.state.user;

  if (!user) {
    return ctx.unauthorized('Login required');
  }

  const result = await strapi.db
    .query('api::activity-log.activity-log')
    .findMany({
      where: {
        users_permissions_user: {
          id: user.id,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

  return result;
},  

    async findOne(ctx) {
      const user = ctx.state.user;

      if (!user) {
        return ctx.unauthorized('Login required');
      }

      const { id } = ctx.params;

      const result = await strapi.db
        .query('api::activity-log.activity-log')
        .findOne({
          where: {
            id: Number(id),
            users_permissions_user: {
              id: user.id,
            },
          },
          populate: ['users_permissions_user'],
        });

      if (!result) {
        return ctx.notFound('Activity log not found');
      }

      return result;
    },
  })
);
