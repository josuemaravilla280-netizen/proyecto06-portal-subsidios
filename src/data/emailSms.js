const nodemailer = require('nodemailer');
// const { SMS } = require('@vonage/sms');

const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;
const VONAGE_API_KEY = process.env.VONAGE_API_KEY;
const VONAGE_API_SECRET = process.env.VONAGE_API_SECRET;
const SMS_FROM = process.env.SMS_FROM || 'Notificaciones';

const TEMPLATES = {
  asignacionAprobada: {
    subject: 'Asignación aprobada',
    body: 'Saludos {{usuario}}, fue registrado/a en el programa {{asignacion}}',
  },
  asignacionCancelada: {
    subject: 'Asignación cancelada',
    body: 'Saludos {{usuario}}, le informamos que no {{asignacion}}.',
  },
};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
});

// const smsClient = new SMS({ apiKey: VONAGE_API_KEY, apiSecret: VONAGE_API_SECRET });

function buildContent(templateName, vars = {}) {
  const template = TEMPLATES[templateName];
  if (!template) throw new Error(`Plantilla inexistente: ${templateName}`);

  const fill = (text) =>
    text.replace(/\{\{(\w+)\}\}/g, (_, key) => (vars[key] !== undefined ? vars[key] : ''));

  return { subject: fill(template.subject), text: fill(template.body) };
}

// Envío final de correo. `options` admite cualquier opción de nodemailer
// (cc, bcc, html, attachments, etc.).
async function sendEmail({ to, subject, text, ...options }) {
  return transporter.sendMail({
    from: GMAIL_USER,
    to,
    subject,
    text,
    ...options,
  });
}

// Envío final de SMS.
// async function sendSms({ to, text, from = SMS_FROM }) {
//   const resp = await smsClient.send({ to, from, text });
//   const msg = resp.messages[0];
//   if (msg.status !== '0') {
//     throw new Error(`SMS falló (status ${msg.status}): ${msg['error-text']}`);
//   }
//   return resp;
// }

module.exports = { TEMPLATES, buildContent, sendEmail};
// module.exports = { TEMPLATES, buildContent, sendEmail, sendSms };
// El modulo de sms que me salio, era de un ecosistema de una pagina que no conozco que pide cuenta,
// asi que eso lo vemos luego