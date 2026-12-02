"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fireBaseProvider = exports.nodeMailerProvider = exports.mailjetProvider = void 0;
const mailjet_js_1 = require("../../pkg/notifaction/mailjet.js");
const nodemailer_js_1 = require("../../pkg/notifaction/nodemailer.js");
const env_js_1 = require("../config/env.js");
const firebase_js_1 = require("../../pkg/notifaction/firebase.js");
const node_fs_1 = __importDefault(require("node:fs"));
exports.mailjetProvider = new mailjet_js_1.MailjetProvider({
    apiKey: env_js_1.env.mailjet.apiKey,
    apiSecret: env_js_1.env.mailjet.apiSecret,
    fromEmail: env_js_1.env.mailjet.fromEmail,
    fromName: env_js_1.env.mailjet.fromName,
});
exports.nodeMailerProvider = new nodemailer_js_1.NodeMailerProvider(env_js_1.env.nodemailer);
const fireBaseconfig = JSON.parse(node_fs_1.default.readFileSync('src/lib/config/social-app-f8ec4-firebase-adminsdk-fbsvc-d631a4f694.json', { encoding: 'utf-8' }));
exports.fireBaseProvider = new firebase_js_1.FireBaseProvider(fireBaseconfig);
