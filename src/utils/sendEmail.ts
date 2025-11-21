// utils/sendEmail.ts
import type { MailDataRequired } from '@sendgrid/mail';
import sgMail from '../lib/sendgridClient';
import { Template } from '../models';
import { CustomError } from './CustomError';
import { ENV } from '../config/environments';

interface TemplateData {
  [key: string]: any;
}

export interface EmailAttachment {
  content: string; // Base64 encoded file content
  filename: string;
  type: string; // MIME type
  disposition?: 'attachment' | 'inline';
}

/**
 * Sends an email using SendGrid with a dynamic template.
 * @param templateName
 * @param toAddress
 * @param templateData
 * @param subject
 * @param emailFrom
 * @param attachments
 */
export const sendEmail = async (
  templateName: string,
  toAddress: string | string[],
  templateData: TemplateData,
  subject?: string,
  emailFrom: string = ENV.EMAIL_FROM || '',
  attachments?: EmailAttachment[],
): Promise<void> => {
  if (ENV.NODE_ENV === 'test') return;

  const template = await Template.findOne({ templateName }).lean();

  if (!template) {
    throw new CustomError('NOT_FOUND', 'Email template not found');
  }

  const msg: MailDataRequired = {
    to: toAddress,
    subject,
    from: emailFrom,
    dynamicTemplateData: templateData,
    templateId: template.templateId || '',
    ...(attachments && attachments.length > 0 && { attachments }),
  };

  try {
    const response = await sgMail.send(msg);
    console.log('✅ Email sent successfully:', response);
  } catch (error: any) {
    console.error('❌ Failed to send email:', error?.message);
  }
};
