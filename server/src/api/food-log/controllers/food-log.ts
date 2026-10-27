
import { factories } from '@strapi/strapi';

export default factories.createCoreController(
  'api::food-log.food-log',
  ({ strapi }) => ({
    async create(ctx) {
      const user = ctx.state.user;

      if (!user) {
        return ctx.unauthorized('Login required to create food log');
      }

      const body = ctx.request.body?.data;

      if (!body) {
        return ctx.badRequest('Food data is required');
      }

      const entry = await strapi.entityService.create(
        'api::food-log.food-log',
        {
          data: {
            ...body,
            users_permissions_user: user.id,
          },
          populate: ['users_permissions_user'],
        }
      );

      return { data: entry };
    },

    async find(ctx) {
      const user = ctx.state.user;

      if (!user) {
        return ctx.unauthorized('Login required');
      }

      const result = await strapi.entityService.findMany(
        'api::food-log.food-log',
        {
          filters: {
            users_permissions_user: {
              id: user.id,
            },
          },
          populate: ['users_permissions_user'],
        }
      );

      return { data: result };
    },

    async findOne(ctx) {
      const user = ctx.state.user;

      if (!user) {
        return ctx.unauthorized('Login required');
      }

      const { id } = ctx.params;

      const result = await strapi.entityService.findMany(
        'api::food-log.food-log',
        {
          filters: {
            id,
            users_permissions_user: {
              id: user.id,
            },
          },
          populate: ['users_permissions_user'],
        }
      );

      if (!result.length) {
        return ctx.notFound('Food log not found');
      }

      return { data: result[0] };
    },
  })
);
