export default {
  routes: [
    {
      method: "POST",
      path: "/bidding-rounds/:documentId/start",
      handler: "bidding-round.start",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/bidding-rounds/:documentId/end",
      handler: "bidding-round.end",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/bidding-rounds/:documentId",
      handler: "bidding-round.findByDocumentId",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/bidding-rounds/:documentId/bid",
      handler: "bidding-round.placeBid",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/bidding-rounds/by-bidding/:biddingId",
      handler: "bidding-round.findByBidding",
      config: { auth: false },
    },
  ],
};