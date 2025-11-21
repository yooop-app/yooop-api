import { HydratedDocument, model, Schema, Types } from 'mongoose';
import { IUser } from './user.model';

export interface IExperience {
  _id: Types.ObjectId;
  user: Types.ObjectId | IUser;
  title: string;
  companyName: string;
  locationName?: string;
  currentWorkplace: boolean;
  startDate: Date;
  endDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type ExperienceDocument = HydratedDocument<IExperience>;

const ExperienceSchema = new Schema<IExperience>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    companyName: { type: String, required: true },
    locationName: { type: String },
    currentWorkplace: { type: Boolean, default: false },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
  },
  { timestamps: true },
);

export const Experience = model<IExperience>('Experience', ExperienceSchema);
