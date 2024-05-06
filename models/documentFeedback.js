const mongoose = require("mongoose");
const { model, Schema } = mongoose;


const DocumentFeedbackSchema = new Schema(
    {
        documentId: {
            type: Schema.Types.ObjectId,
            ref: "documents",
            required: true
        },
        feedback: { type: String, required: true },
        creatorId: { type: String, required: true },
        createdAt: { type: Date, default: Date.now, required: true },
        creatorName: { type: String, required: true },
        creatorRole: { type: String, required: true },
    },
    { timestamps: true }
)

const DocumentFeedback = model("documentFeedback", DocumentFeedbackSchema);
module.exports = DocumentFeedback;
