import {MailjetProvider} from "../../pkg/notifaction/mailjet.js";
import { NodeMailerProvider } from "../../pkg/notifaction/nodemailer.js";
import {env} from "../config/env.js";
import { FireBaseProvider } from '../../pkg/notifaction/firebase.js';
import fs from 'node:fs'

export const mailjetProvider = new MailjetProvider({
    apiKey: env.mailjet.apiKey,
    apiSecret: env.mailjet.apiSecret,
    fromEmail: env.mailjet.fromEmail,
    fromName: env.mailjet.fromName,
});

export const nodeMailerProvider = new NodeMailerProvider(env.nodemailer);


const fireBaseconfig=JSON.parse(fs.readFileSync('src/lib/config/social-app-f8ec4-firebase-adminsdk-fbsvc-d631a4f694.json',{encoding:'utf-8'}))
export const fireBaseProvider=new FireBaseProvider(fireBaseconfig)