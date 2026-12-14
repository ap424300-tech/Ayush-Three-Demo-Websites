require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const SITE_LABELS = { portfolio: 'Ayush Pal Portfolio', restaurant: 'Ember & Oak Restaurant', coaching: 'Northstar Academy' };
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '20kb', strict: true }));
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many requests. Please wait a little and try again.' } }));

const smtpReady = Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.ENQUIRY_TO);
const transporter = smtpReady ? nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true',
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000
}) : null;

function clean(value, max = 5000) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
function validEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254; }
function validate(body) {
  const data = {
    site: clean(body.site, 30), name: clean(body.name, 100), email: clean(body.email, 254),
    phone: clean(body.phone, 25), message: clean(body.message, 5000),
    date: clean(body.date, 10), guests: clean(body.guests, 30), program: clean(body.program, 100)
  };
  if (!SITE_LABELS[data.site]) return 'Invalid website source.';
  if (!data.name || data.name.length < 2) return 'Please enter your name (at least 2 characters).';
  if (!validEmail(data.email)) return 'Please enter a valid email address.';
  if (data.message.length < 5 && data.site === 'portfolio') return 'Please enter a message of at least 5 characters.';
  if (data.site === 'restaurant') {
    if (!/^\+?[0-9 ()-]{8,25}$/.test(data.phone)) return 'Please enter a valid phone number.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(Date.parse(data.date))) return 'Please choose a valid reservation date.';
    if (data.date < new Date().toISOString().slice(0, 10)) return 'Reservation date cannot be in the past.';
    if (!data.guests) return 'Please select the number of guests.';
  }
  if (data.site === 'coaching' && !/^\+?[0-9 ()-]{8,25}$/.test(data.phone)) return 'Please enter a valid phone number.';
  if (data.message.length > 5000) return 'Message is too long.';
  return data;
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok', emailConfigured: smtpReady }));
app.post('/api/enquiries', async (req, res, next) => {
  try {
    const body = req.body || {};
    // Hidden honeypot: quietly accept bot submissions without sending mail.
    if (clean(body.website, 200)) return res.status(200).json({ ok: true });
    const result = validate(body);
    if (typeof result === 'string') return res.status(400).json({ error: result });
    if (!smtpReady) return res.status(503).json({ error: 'The enquiry service is not configured yet. Please try again later or contact us using the details on this website.' });

    const { site, name, email, phone, message, date, guests, program } = result;
    const details = [
      `Website: ${SITE_LABELS[site]}`, `Name: ${name}`, `Email: ${email}`,
      phone ? `Phone: ${phone}` : '', date ? `Requested date: ${date}` : '',
      guests ? `Guests: ${guests}` : '', program ? `Program: ${program}` : '',
      '', 'Message:', message || '(No additional message provided)'
    ].filter(Boolean).join('\n');
    const htmlRows = [
      ['Website', SITE_LABELS[site]], ['Name', name], ['Email', email], ['Phone', phone],
      ['Requested date', date], ['Guests', guests], ['Program', program], ['Message', message || '(No additional message provided)']
    ].filter(([, value]) => value).map(([label, value]) => `<tr><th align="left" style="padding:8px;border-bottom:1px solid #ddd">${escapeHtml(label)}</th><td style="padding:8px;border-bottom:1px solid #ddd">${escapeHtml(value)}</td></tr>`).join('');
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: process.env.ENQUIRY_TO,
      replyTo: email,
      subject: `[${SITE_LABELS[site]}] New enquiry from ${name}`,
      text: details,
      html: `<div style="font-family:Arial,sans-serif"><h2>New website enquiry</h2><table style="border-collapse:collapse;width:100%">${htmlRows}</table></div>`
    });
    return res.status(200).json({ ok: true, message: 'Enquiry sent successfully.' });
  } catch (error) { return next(error); }
});

// Serve each static website and its shared API from one origin (no browser CORS setup required).
app.get('/', (_req, res) => res.redirect('/portfolio/'));
for (const site of Object.keys(SITE_LABELS)) {
  const folder = path.join(ROOT, site);
  if (fs.existsSync(folder)) app.use(`/${site}`, express.static(folder, { extensions: ['html'], maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0, etag: true }));
}
app.use((err, _req, res, _next) => {
  console.error('Request failed:', err.message);
  res.status(500).json({ error: 'Something went wrong on the server. Please try again later.' });
});
app.listen(PORT, () => console.log(`Websites running on http://localhost:${PORT}\nPortfolio: http://localhost:${PORT}/portfolio/\nRestaurant: http://localhost:${PORT}/restaurant/\nCoaching: http://localhost:${PORT}/coaching/`));
