import { HydratedDocument, model, Schema, Types } from 'mongoose';
import { IUser } from './user.model';
import { IExperience } from './experience.model';

// Define allowed post types
export const postTypes = ['post', 'event', 'job', 'funding'] as const;
export const postEventTypes = ['On-site', 'Online', 'On-site & online'] as const;
export type PostType = (typeof postTypes)[number];

// Define the TypeScript interface
export interface IPost {
  _id: Types.ObjectId;
  author: Types.ObjectId | IUser;
  isPostByAdmin?: boolean;
  repostsBy?: Types.ObjectId[] | IUser[];
  repost?: Types.ObjectId | IPost;
  repostCount?: number;
  type: PostType;
  title?: string;
  content?: string;
  mediaUrls?: string[];
  logoUrl?: string;
  videoUrl?: string;
  urls?: string[];
  startDate?: Date;
  endDate?: Date;
  startTime?: string;
  endTime?: string;
  eventType?: string;
  locationName?: string;
  companyName?: string;
  availableSeats?: number;
  attendees?: Types.ObjectId[] | IUser[];
  commentCount?: number;
  likes?: Types.ObjectId[];
  likeCount?: number;
  experience?: Types.ObjectId | IExperience;
  createdAt: Date;
  updatedAt: Date;
}

// Optionally export the hydrated version if used elsewhere
export type PostDocument = HydratedDocument<IPost>;

// Create the schema
const PostSchema = new Schema<IPost>(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User' },
    isPostByAdmin: { type: Boolean, default: false }, // Field to indicate if the post is created by an admin
    repostsBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    repost: { type: Schema.Types.ObjectId, ref: 'Post' },
    repostCount: { type: Number, default: 0 },
    type: { type: String, enum: postTypes, required: true },
    title: { type: String },
    content: { type: String },
    mediaUrls: [{ type: String }],
    logoUrl: { type: String },
    videoUrl: { type: String },
    urls: [{ type: String }],
    startDate: { type: Date }, // Optional field for event or job posts
    endDate: { type: Date }, // Optional field for event or job posts
    startTime: { type: String }, // Optional field for event or job posts
    endTime: { type: String }, // Optional field for event or job posts
    eventType: { type: String, enum: postEventTypes, default: 'On-site' }, // Optional field for event posts
    locationName: { type: String }, // Optional field for event or job posts
    companyName: { type: String },
    availableSeats: { type: Number }, // Optional field for event posts
    attendees: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    commentCount: { type: Number, default: 0 },
    likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    likeCount: { type: Number, default: 0 },
    experience: { type: Schema.Types.ObjectId, ref: 'Experience' },
  },
  { timestamps: true },
);

// Create and export the model
export const Post = model<IPost>('Post', PostSchema);
