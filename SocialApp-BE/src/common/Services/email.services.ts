import { EventEmitter } from "node:events";

import { emailTransporter } from "../Clients/email.client.js"
import { BadRequestException } from "../Utils/Errors/exception.error.js";
import envConfig from "../../config/env.config.js";
import type { SendMailOptions } from "nodemailer";
const {email} = envConfig
export const sendEmail = async ({to,subject ="No reply",html = '',attachments=[]}:SendMailOptions) => {
    if (!html && !attachments.length) throw new BadRequestException('Message or attachments are required', null, 'SEND_MAIL_ERROR')
    try {
        const info = await emailTransporter.sendMail({
            from: `"Sarahah Team" <${email.user}>`, // sender address
            to,
            subject,
            html,
            attachments
        });

        console.log("Message sent: %s", info.messageId);
        return true
    } catch (err) {
        console.error("Error while sending mail:", err);
        throw new BadRequestException("Error while sending mail:", null, 'SEND_MAIL_ERROR')
    }
}


export const eventEmitter = new EventEmitter();

eventEmitter.on(
  "sendMailEvent",
  ({ to, subject = "No reply", html, attachments = [] }:SendMailOptions) => {
    sendEmail({
      to,
      subject,
      html,
      attachments,
    });
    console.log("data received successfully.");
  }
);