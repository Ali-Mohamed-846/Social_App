
import { Schema, model, Types, Document } from "mongoose";
import type { IFollow } from "../../common/Types/interfaces.types.js";


const followSchema = new Schema<IFollow>(
  {
    follower: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    following: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

followSchema.index(
  { follower: 1, following: 1 },
  { unique: true }
);

export const Follow = model<IFollow>("Follow", followSchema);
