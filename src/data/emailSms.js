const nodemailer = require('nodemailer');
// const { SMS } = require('@vonage/sms');

// si se usa esto, serian las variables que usa lo demas
// process.env.VONAGE_API_KEY
// process.env.VONAGE_API_SECRET
// process.env.SMS_FROM

const TEMPLATES = {
    asignacionAprobada: {
        subject: 'Asignación aprobada',
        body: 'Saludos {{beneficiario}}, fue registrado/a en el programa {{programa}}',
    },
    asignacionCancelada: {
        subject: 'Asignación cancelada',
        body: 'Saludos {{beneficiario}}, le informamos que no fue aceptado en el programa {{programa}}.',
    },
};

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
});

// const smsClient = new SMS({ apiKey: process.env.VONAGE_API_KEY, apiSecret: process.env.VONAGE_API_SECRET });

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
        from: process.env.GMAIL_USER,
        to,
        subject,
        text,
        ...options,
    });
}

// Envío final de SMS.
// async function sendSms({ to, text, from = process.env.SMS_FROM }) {
//   const resp = await smsClient.send({ to, from, text });
//   const msg = resp.messages[0];
//   if (msg.status !== '0') {
//     throw new Error(`SMS falló (status ${msg.status}): ${msg['error-text']}`);
//   }
//   return resp;
// }

module.exports = { TEMPLATES, buildContent, sendEmail };
// module.exports = { TEMPLATES, buildContent, sendEmail, sendSms };
// El modulo de sms que me salio, era de un ecosistema de una pagina que no conozco que pide cuenta,
// asi que eso lo vemos luego