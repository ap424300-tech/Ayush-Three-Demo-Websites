# Ayush Pal — Three Website Suite

Three responsive websites with a shared Node.js/Express backend and real SMTP email delivery:

- **Portfolio:** `http://localhost:3000/portfolio/`
- **Restaurant:** `http://localhost:3000/restaurant/`
- **Coaching:** `http://localhost:3000/coaching/`
- **Backend health:** `http://localhost:3000/api/health`

## Requirements

- Node.js 20 or newer and npm
- SMTP mailbox/provider credentials (Gmail App Password, Brevo SMTP, SendGrid SMTP, etc.)

## Run locally on Windows / VS Code

1. Extract the ZIP and open the `Ayush_Three_Demo_Websites` folder in VS Code.
2. Open **Terminal → New Terminal**.
3. Check Node/npm: `node -v` and `npm -v`.
4. Install packages: `npm install`.
5. Copy `.env.example` to a new file named `.env` in the project root.
6. Fill in `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, and `ENQUIRY_TO` in `.env`.
7. Start the server: `npm start` (or `npm run dev` while developing).
8. Open the three local URLs above. **Do not open the HTML files directly or use Live Server** for form testing; the forms call the backend at `/api/enquiries`.
9. Submit a test enquiry on each site and confirm that it reaches `ENQUIRY_TO`. Check `/api/health`; `emailConfigured` must be `true`.

## Gmail SMTP setup

1. Enable 2-Step Verification on the sending Google account.
2. Create an App Password in Google Account security settings (if eligible).
3. Use `smtp.gmail.com`, port `465`, `SMTP_SECURE=true`, your Gmail address as `SMTP_USER`, and the generated App Password as `SMTP_PASS`.
4. Set `ENQUIRY_TO` to the inbox that should receive leads. Never put the App Password in frontend JavaScript or commit `.env` to GitHub.

For another provider, use that provider's SMTP host, port, TLS setting, username, and password. A provider may require sender/domain verification.

## What is implemented

- Shared `POST /api/enquiries` endpoint used by all three forms.
- Server-side validation and field length limits; user-supplied values are HTML-escaped in email output.
- SMTP email notification to `ENQUIRY_TO`, with the visitor's email as `Reply-To`.
- Per-IP rate limiting, Helmet security headers, JSON request-size limit, and a honeypot field for basic bot filtering.
- Clear sending/success/error states in the forms; the form only reports success after the SMTP server accepts the message.
- One same-origin server serves all three sites and the API, avoiding CORS configuration.

## Production deployment checklist

1. Deploy this project to a Node.js host (for example Render, Railway, or a VPS) using `npm install` and `npm start`.
2. Configure the SMTP variables as the host's **environment variables**; do not upload `.env`.
3. Use a verified sender/domain with SPF, DKIM, and DMARC configured where supported by your email provider.
4. Add a custom domain and HTTPS; set `NODE_ENV=production`.
5. Test all three forms from the deployed HTTPS URLs and verify delivery, spam folder placement, and reply-to behaviour.
6. Set up provider-side delivery monitoring and backups/monitoring for the host.

## Important before publishing

- Replace the sample restaurant/coaching addresses, phone numbers, opening hours, and other demo business details with verified client information.
- Confirm that each site owner has authorized the destination inbox to receive enquiries.
- SMTP acceptance means the provider accepted the email for delivery; it does not guarantee inbox placement. Check spam and provider logs.
- This build sends email notifications; it does not provide a lead-management database or admin dashboard.
