export default {
  routes: [
    {
      method: "POST",
      path: "/biddings",
      handler: "bidding.create",
    },
    {
      method: "GET",
      path: "/biddings",
      handler: "bidding.find",
    },
    {
      method: "GET",
      path: "/biddings/:id",
      handler: "bidding.findOne", // 👈 REQUIRED
    },
    // {
    //   method: "GET",
    //   path: "/biddingparticipantforms/by-bidding/:biddingId",
    //   handler: "biddingparticipantform.findByBidding",
    //   config: { auth: false },
    // },
    // {
    //   method: "PUT",
    //   path: "/biddingparticipantforms/:id/verify",
    //   handler: "biddingparticipantform.verify",
    //   config: { auth: false },
    // },
  ],
};
