import { HydratedDocument, model, Schema, Types } from 'mongoose';

// Interface for Admin
export interface ITemplate {
  _id: Types.ObjectId;
  templateId?: string;
  templateName: string;
  createdAt: Date;
  updatedAt: Date;
}

export type TemplateDocument = HydratedDocument<ITemplate>;

const TemplateSchema = new Schema<ITemplate>(
  {
    templateId: { type: String, required: true }, // example: "d-1234567890abc"
    templateName: { type: String, required: true }, // example: "welcome-email"
  },
  { timestamps: true },
);

export const Template = model<ITemplate>('Template', TemplateSchema);
