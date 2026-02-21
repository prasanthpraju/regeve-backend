export default {
  // POST /api/biddings
  async create(ctx) {
    try {
      // For create, entityService is still okay for raw DB operations,
      // but let's use Document API for consistency
      const lastBidding = await strapi
        .documents("api::bidding.bidding")
        .findMany({
          sort: { id: "desc" },
          limit: 1,
        });

      let newIdNumber = 1;

      if (lastBidding.length > 0) {
        const lastCode = lastBidding[0].biddingid || "BI000";
        const numberPart = parseInt(lastCode.replace("BI", ""), 10);
        newIdNumber = numberPart + 1;
      }

      const formattedId = `BI${String(newIdNumber).padStart(3, "0")}`;

      // Create using Document API
      const entry = await strapi.documents("api::bidding.bidding").create({
        data: {
          ...ctx.request.body.data,
          biddingid: formattedId,
        },
        status: "published",
      });

      return entry;
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  // GET /api/biddings
  async find(ctx) {
    // 🔥 FIX: Use Document API so it returns documentId
    const entries = await strapi.documents("api::bidding.bidding").findMany({
      status: "published",
    });

    // Wrap in standard Strapi format to avoid breaking frontend logic
    return { data: entries };
  },

  // GET /api/biddings/:id (Now expects documentId in the URL)
  async findOne(ctx) {
    const { id } = ctx.params; // 'id' here will actually be the documentId from the URL

    // 🔥 FIX: Search explicitly by documentId
    const entry = await strapi.documents("api::bidding.bidding").findOne({
      documentId: id,
    });

    if (!entry) {
      return ctx.notFound("Bidding not found");
    }

    return { data: entry };
  },
};
