import express, { type ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';

export const messageSchema = z.object({
  // Single-line: these end up in email headers.
  name: z.string().trim().min(2, 'Please enter your name.').max(80).regex(/^[^\r\n]*$/),
  email: z.email('Please enter a valid email address.').max(200),
  message: z
    .string()
    .trim()
    .min(10, 'Please write at least 10 characters.')
    .max(5000, 'Please keep it under 5,000 characters.'),
});

export type Message = z.infer<typeof messageSchema>;

export interface Dependencies {
  save: (message: Message & { receivedAt: string }) => Promise<void>;
  /** Absent when SMTP is not configured. */
  notify?: (message: Message) => Promise<void>;
}

export function createApp({ save, notify }: Dependencies) {
  const app = express();

  // Requests arrive through the Next.js server or a reverse proxy on the same
  // machine or private network; trust only those hops for the client's address.
  app.set('trust proxy', ['loopback', 'uniquelocal']);
  app.use(helmet());
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ status: 'ok', uptimeSeconds: Math.round(process.uptime()) });
  });

  const contactLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many messages. Please try again in 15 minutes.' },
  });

  app.post('/api/contact', contactLimit, async (req, res) => {
    // Hidden field that people never see. Bots fill it in: accept and drop.
    if (req.body?.company) {
      res.status(202).json({ ok: true, emailed: true });
      return;
    }

    const parsed = messageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Please check the form.',
        fields: z.flattenError(parsed.error).fieldErrors,
      });
      return;
    }

    await save({ ...parsed.data, receivedAt: new Date().toISOString() });
    // When this is false the browser sends the email itself, through Web3Forms.
    let emailed = false;
    if (notify) {
      try {
        await notify(parsed.data);
        emailed = true;
      } catch (error) {
        console.error('Email notification failed:', error);
      }
    }
    res.status(202).json({ ok: true, emailed });
  });

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    if (status === 500) console.error(error);
    res.status(status).json({ error: status === 500 ? 'Something went wrong.' : 'Invalid request.' });
  };
  app.use(onError);

  return app;
}
