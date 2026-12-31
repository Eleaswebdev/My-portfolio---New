'use client';

import { useState, type FormEvent } from 'react';
import { person, web3formsKey } from '@/lib/content';

type Fields = Partial<Record<'name' | 'email' | 'message', string[]>>;

type Reply = { emailed?: boolean; error?: string; fields?: Fields };

/** Emails the message from the browser; Web3Forms' free plan does not accept server requests. */
async function emailFromBrowser(form: FormData) {
  const data = new FormData();
  data.set('access_key', web3formsKey);
  data.set('subject', `Portfolio message from ${form.get('name')}`);
  data.set('from_name', 'Portfolio contact form');
  for (const field of ['name', 'email', 'message']) data.set(field, form.get(field)!);
  // Form data, not JSON: Web3Forms does not answer the CORS preflight that JSON needs.
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    body: data,
    signal: AbortSignal.timeout(15_000),
  });
  const body = await res.json();
  if (!res.ok || !body.success) throw new Error(body.message ?? `Web3Forms returned ${res.status}`);
}

export function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Fields>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setState('sending');
    setFields({});
    try {
      const data = new FormData(form);
      // The API keeps a copy and emails it when SMTP is set up. If it is down,
      // the email still goes out from here.
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)),
        signal: AbortSignal.timeout(15_000),
      }).catch(() => null);
      const reply: Reply | null = (await res?.json().catch(() => null)) ?? null;
      if (res && res.status >= 400 && res.status < 500 && reply?.error) {
        setFields(reply.fields ?? {});
        setError(reply.error);
        setState('error');
        return;
      }
      if (!reply?.emailed && !data.get('company')) await emailFromBrowser(data);
      form.reset();
      setState('sent');
      return;
    } catch (cause) {
      console.error('Contact form:', cause);
      setError(`The message could not be sent. Please email ${person.email} instead.`);
    }
    setState('error');
  }

  const describe = (name: keyof Fields) =>
    fields[name] ? { 'aria-invalid': true, 'aria-describedby': `${name}-error` } : {};
  const problem = (name: keyof Fields) =>
    fields[name] && (
      <span className="field-error" id={`${name}-error`}>
        {fields[name][0]}
      </span>
    );

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="name">Your name</label>
        <input id="name" name="name" autoComplete="name" required minLength={2} maxLength={80} {...describe('name')} />
        {problem('name')}
      </div>
      <div className="field">
        <label htmlFor="email">Your email</label>
        <input id="email" name="email" type="email" autoComplete="email" required maxLength={200} {...describe('email')} />
        {problem('email')}
      </div>
      <div className="field">
        <label htmlFor="message">What are you trying to build or fix?</label>
        <textarea id="message" name="message" rows={5} required minLength={10} maxLength={5000} {...describe('message')} />
        {problem('message')}
      </div>
      <div className="trap" aria-hidden="true">
        <label htmlFor="company">Leave this empty</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="button" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Sending…' : 'Send message'}
      </button>
      <p className="form-note" role="status">
        {state === 'sent' && 'Message sent. Thank you, I will reply by email.'}
        {state === 'error' && error}
      </p>
    </form>
  );
}
