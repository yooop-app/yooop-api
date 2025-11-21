// utils/sendgridClient.ts
import sgMail from '@sendgrid/mail';
import { ENV } from '../config/environments';

sgMail.setApiKey(ENV.SENDGRID_API_KEY || 'SG.test');

export default sgMail;
