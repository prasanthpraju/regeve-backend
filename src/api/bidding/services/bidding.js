'use strict';

/**
 * bidding service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::bidding.bidding');
