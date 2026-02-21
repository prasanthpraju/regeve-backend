async function finishRound(round) {
  const commission =
    (Number(round.currentBidAmount) * Number(round.company_commission)) / 100;

  const winnerPayout =
    Number(round.currentBidAmount) - commission;

  await strapi.documents("api::bidding-round.bidding-round").update({
    documentId: round.documentId,
    data: {
      roundStatus: "COMPLETED",
      winner: round.last_bidder || null,
      winnerPayout,
    },
    status: "published",
  });
}

export default {
  // ⏰ RUNS EVERY 1 MINUTE
  "*/1 * * * *": async () => {
    const now = new Date();

    const openRounds = await strapi.documents(
      "api::bidding-round.bidding-round"
    ).findMany({
      filters: {
        roundStatus: "OPEN",
        endTime: {
          $lt: now,
        },
      },
    });

    for (const round of openRounds) {
      await finishRound(round);
    }
  },
};