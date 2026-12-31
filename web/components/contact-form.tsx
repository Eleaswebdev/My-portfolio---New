'use client';

import { useState, type FormEvent } from 'react';
import { person } from '@/lib/content';

type Fields = Partial<Record<'name' | 'email' | 'message', string[]>>;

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
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (res.ok) {
        form.reset();
        setState('sent');
        return;
      }
      const body = await res.json().catch(() => null);
      setFields(body?.fields ?? {});
      setError(body?.error ?? `The message could not be sent. Please email ${person.email} instead.`);
    } catch {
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
