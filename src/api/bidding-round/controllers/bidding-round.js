const UID = "api::bidding-round.bidding-round";

/**
 * Finalize a round (admin end OR auto end)
 */
async function finalizeRound(round) {
  const commissionPercent = Number(round.company_commission || 40);
  const totalPool = Number(round.currentBidAmount || 0);

  const commissionAmount = (totalPool * commissionPercent) / 100;
  const payout = totalPool - commissionAmount;

  return await strapi.documents(UID).update({
    documentId: round.documentId,
    data: {
      roundStatus: "COMPLETED",
      endTime: new Date(),
      winner: round.last_bidder || null,
      winnerPayout: round.last_bidder ? Math.floor(payout) : 0,
      adminAmount: Math.floor(commissionAmount),
    },
    status: "published",
  });
}

export default {
  /**
   * OPEN EXISTING ROUND (Week Start)
   */
  async start(ctx) {
    const { documentId } = ctx.params;

    const round = await strapi.documents(UID).findOne({ documentId });
    if (!round) return ctx.notFound("Round not found");

    if (round.roundStatus !== "PENDING") {
      return ctx.badRequest("Round already started or completed");
    }

    const updated = await strapi.documents(UID).update({
      documentId,
      data: {
        roundStatus: "OPEN",
        startTime: new Date(),
      },
      status: "published",
    });

    ctx.body = { data: updated };
  },

  /**
   * MANUAL END ROUND (Admin)
   */
  async end(ctx) {
    const { documentId } = ctx.params;

    const round = await strapi.documents(UID).findOne({
      documentId,
      populate: ["last_bidder"],
    });

    if (!round) return ctx.notFound("Round not found");
    if (round.roundStatus !== "OPEN") {
      return ctx.badRequest("Round not open");
    }

    const closed = await finalizeRound(round);
    ctx.body = { data: closed };
  },

  /**
   * GET ROUND (AUTO END IF TIME EXCEEDED)
   */
  async findByDocumentId(ctx) {
    const { documentId } = ctx.params;

    const round = await strapi.documents(UID).findOne({
      documentId,
      populate: ["last_bidder", "winner", "bidding"],
    });

    if (!round) return ctx.notFound("Round not found");

    if (
      round.roundStatus === "OPEN" &&
      round.endTime &&
      new Date() > new Date(round.endTime)
    ) {
      const closed = await finalizeRound(round);
      return (ctx.body = { data: closed });
    }

    ctx.body = { data: round };
  },

  /**
   * PLACE BID
   */
  async placeBid(ctx) {
    const { documentId } = ctx.params;
    const { bidderId, bidderName, bidAmount } =
      ctx.request.body.data || {};

    if (!bidderId || !bidderName || !bidAmount) {
      return ctx.badRequest("Invalid bid data");
    }

    const round = await strapi.documents(UID).findOne({
      documentId,
      populate: ["last_bidder"],
    });

    if (!round) return ctx.notFound("Round not found");

    if (
      round.roundStatus !== "OPEN" ||
      (round.endTime && new Date() > new Date(round.endTime))
    ) {
      if (round.roundStatus === "OPEN") {
        await finalizeRound(round);
      }
      return ctx.badRequest("Bidding closed");
    }

    if (Number(bidAmount) <= Number(round.currentBidAmount || 0)) {
      return ctx.badRequest(
        `Bid must be higher than ${round.currentBidAmount}`
      );
    }

    if (
      round.last_bidder &&
      round.last_bidder.documentId === bidderId
    ) {
      return ctx.badRequest("Wait for another bidder");
    }

    const updated = await strapi.documents(UID).update({
      documentId,
      data: {
        currentBidAmount: Number(bidAmount),
        last_bidder: bidderId,
        bidHistory: [
          {
            bidderId,
            bidderName,
            amount: Number(bidAmount),
            time: new Date(),
          },
          ...(round.bidHistory || []),
        ].slice(0, 20),
      },
      status: "published",
    });

    ctx.body = { data: updated };
  },

  /**
   * GET ROUNDS BY BIDDING (Week Lock Logic)
   */
  async findByBidding(ctx) {
    const { biddingId } = ctx.params;

    const rounds = await strapi.documents(UID).findMany({
      filters: { bidding: biddingId },
      sort: { Round_Number: "asc" },
    });

    let lock = false;
    const result = rounds.map((r) => {
      if (lock) return { ...r, isLocked: true };
      if (r.roundStatus !== "COMPLETED") lock = true;
      return { ...r, isLocked: false };
    });

    ctx.body = { data: result };
  },
};