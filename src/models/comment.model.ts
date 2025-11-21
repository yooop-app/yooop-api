import { HydratedDocument, model, Schema, Types } from 'mongoose';
import { IUser } from './user.model';
import { IPost } from './post.model';

// Type for a Comment
export interface IComment {
  post: Types.ObjectId | IPost; // support for population
  author: Types.ObjectId | IUser;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CommentDocument = HydratedDocument<IComment>;

const CommentSchema = new Schema<IComment>(
  {
    post: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
  },
  { timestamps: true },
);

export const Comment = model<IComment>('Comment', CommentSchema);
