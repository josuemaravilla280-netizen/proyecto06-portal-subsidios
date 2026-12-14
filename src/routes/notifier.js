const express = require('express');
const { buildContent, sendEmail} = require('../data/emailSms');
// const { buildContent, sendEmail, sendSms } = require('../data/emailSms');

const router = express.Router();

// Body esperado: { usuario, asignacion, email?, telefono? }
function notifyHandler(templateName) {
  return async (req, res) => {
    const { usuario, asignacion, email, telefono } = req.body;

    if (!email && !telefono) {
      return res.status(400).json({ error: 'Se requiere email o telefono' });
    }

    try {
      const { subject, text } = buildContent(templateName, { usuario, asignacion });
      const tasks = [];
      if (email) tasks.push(sendEmail({ to: email, subject, text }));
    //   if (telefono) tasks.push(sendSms({ to: telefono, text }));

      await Promise.all(tasks);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  };
}

router.post('/asignacion/aprovada', notifyHandler('asignacionAprobada'));
router.post('/asignacion/cancelada', notifyHandler('asignacionCancelada'));

module.exports = router;