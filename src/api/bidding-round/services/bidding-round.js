'use strict';

/**
 * bidding-round service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::bidding-round.bidding-round');
