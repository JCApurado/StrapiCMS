'use strict';

const isAuthenticated = (policyContext) => {
  const user = policyContext?.state?.user;
  return Boolean(user && user.id);
};

const getModelNameFromRoute = (policyContext) => {
  const routeInfo = policyContext?.route?.info;
  return routeInfo?.apiName && routeInfo?.typeName
    ? `api::${routeInfo.apiName}.${routeInfo.typeName}`
    : null;
};

const getOwnerField = (uid) => {
  if (uid === 'api::collection.collection') {
    return 'owner';
  }

  if (uid === 'api::collection-review.collection-review') {
    return 'reviewer';
  }

  return null;
};

module.exports = async (policyContext, config, { strapi }) => {
  if (!isAuthenticated(policyContext)) {
    return false;
  }

  const uid = config?.uid || getModelNameFromRoute(policyContext);
  const ownerField = config?.ownerField || getOwnerField(uid);

  if (!uid || !ownerField) {
    return true;
  }

  const id = policyContext?.params?.id;
  if (!id) {
    return false;
  }

  const entity = await strapi.db.query(uid).findOne({
    where: { id },
    select: ['id'],
    populate: { [ownerField]: { select: ['id'] } }
  });

  if (!entity || !entity[ownerField]) {
    return false;
  }

  return String(entity[ownerField].id) === String(policyContext.state.user.id);
};
