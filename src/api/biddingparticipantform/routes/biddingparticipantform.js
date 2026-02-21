"use strict";

module.exports = {
  routes: [
    {
      method: "POST",
      path: "/biddingparticipantforms",
      handler: "biddingparticipantform.create",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/biddingparticipantforms/by-bidding/:biddingId",
      handler: "biddingparticipantform.findByBidding",
      config: { auth: false },
    },
    {
      method: "PUT",
      path: "/biddingparticipantforms/:id/verify",
      handler: "biddingparticipantform.verify",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/biddingparticipantforms/by-phone",
      handler: "biddingparticipantform.findByPhone",
      config: { auth: false },
    },
  ],
};
