import { appendFile, mkdir } from 'node:fs/promises';
import nodemailer from 'nodemailer';
import { createApp, type Dependencies } from './app.ts';

const { PORT = '4100', HOST = '127.0.0.1', SMTP_HOST, SMTP_PORT = '465', SMTP_USER, SMTP_PASS, CONTACT_TO } = process.env;

const dataDir = new URL('../data/', import.meta.url);
await mkdir(dataDir, { recursive: true });

const save: Dependencies['save'] = (message) =>
  appendFile(new URL('messages.jsonl', dataDir), JSON.stringify(message) + '\n');

let notify: Dependencies['notify'];
if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: SMTP_PORT === '465',
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10_000,
  });
  notify = async ({ name, email, message }) => {
    await transport.sendMail({
      from: { name: 'Portfolio contact form', address: SMTP_USER },
      to: CONTACT_TO || SMTP_USER,
      replyTo: { name, address: email },
      subject: `Portfolio message from ${name}`,
      text: `${message}\n\n${name}\n${email}`,
    });
  };
}

const server = createApp({ save, notify }).listen(Number(PORT), HOST, (error) => {
  if (error) throw error;
  console.log(`API on http://${HOST}:${PORT} (email ${notify ? 'on' : 'off, messages are saved to api/data'})`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
