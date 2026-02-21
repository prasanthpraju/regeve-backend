export default {
  // ✅ 1. CREATE PARTICIPANT
  async create(ctx) {
    try {
      const requestData = ctx.request.body.data || ctx.request.body;

      const {
        candidateid,
        name,
        phonenumber,
        whatsappnumber,
        age,
        gender,
        bidding,
      } = requestData;

      if (!bidding) {
        return ctx.badRequest("Bidding ID is required");
      }
 
      const existing = await strapi
        .documents("api::biddingparticipantform.biddingparticipantform")
        .findMany({
          filters: {
            phonenumber,
            bidding: {
              documentId: bidding,
            },
          },
          status: "published",
        });

      if (existing.length > 0) {
        return ctx.badRequest("Already registered with this phone number");
      }
      const participant = await strapi
        .documents("api::biddingparticipantform.biddingparticipantform")
        .create({
          data: {
            candidateid,
            name,
            phonenumber,
            whatsappnumber,
            age,
            gender,
            bidding,
            is_verified: false,
            is_winned_candidate: false,
            biddinghistory: [],
          },
          status: "published",
        });

      ctx.body = {
        success: true,
        message: "Bidding participant created",
        data: participant,
      };
    } catch (error) {
      ctx.throw(500, error);
    }
  },

  // ✅ 2. CUSTOM: GET PARTICIPANTS BY BIDDING DOCUMENT ID
  async findByBidding(ctx) {
    try {
      const { biddingId } = ctx.params;

      // Use Document API to search relationships
      const participants = await strapi
        .documents("api::biddingparticipantform.biddingparticipantform")
        .findMany({
          filters: {
            bidding: {
              documentId: biddingId, // Search by the linked Bidding's documentId
            },
          },
          status: "published",
        });

      // Wrap in data for standard frontend parsing
      ctx.body = { data: participants };
    } catch (error) {
      ctx.throw(500, error);
    }
  },
  // ✅ FIND PARTICIPANT BY PHONE + BIDDING
async findByPhone(ctx) {
  const { phone, biddingId } = ctx.query;

  if (!phone || !biddingId) {
    return ctx.badRequest("Phone and biddingId required");
  }

  const participants = await strapi.documents(
    "api::biddingparticipantform.biddingparticipantform"
  ).findMany({
    filters: {
      phonenumber: Number(phone),
      bidding: {
        documentId: biddingId,
      },
    },
    status: "published",
  });

  if (!participants.length) {
    return ctx.notFound("Not registered");
  }

  ctx.body = { data: participants[0] };
},
  // ✅ 3. CUSTOM: VERIFY PARTICIPANT
  async verify(ctx) {
    try {
      const { id } = ctx.params; // This is the participant's documentId

      const updated = await strapi
        .documents("api::biddingparticipantform.biddingparticipantform")
        .update({
          documentId: id,
          data: {
            is_verified: true,
          },
          status: "published",
        });

      ctx.body = { data: updated };
    } catch (error) {
      ctx.throw(500, error);
    }
  },
};
