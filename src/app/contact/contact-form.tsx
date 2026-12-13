"use client";

import { Send } from "lucide-react";
import { useActionState, useState } from "react";

import { contactEmailHref, emptyContactInput, initialContactState, type ContactInput } from "@/lib/contact/model";

import { sendContact } from "./actions";

const field = "mt-2 min-h-11 w-full rounded-[8px] border border-input bg-background px-3 py-2.5 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-[var(--port-error)]";

export function ContactForm() {
  const [state, submit, pending] = useActionState(sendContact, initialContactState);
  const [values, setValues] = useState(emptyContactInput);
  const set = (key: keyof ContactInput, value: string) => setValues((current) => ({ ...current, [key]: value }));

  return (
    <section className="rounded-[2px] border border-border bg-card p-5 md:p-6" aria-labelledby="contact-form-title">
      <h2 id="contact-form-title" className="port-section-title">Send a message</h2>
      {state.status === "accepted" ? (
        <p className="mt-4 rounded-md bg-[var(--port-success-bg)] p-3 text-sm leading-6 text-[var(--port-success)]" role="status">{state.message}</p>
      ) : (
        <form action={submit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="contact-name" className="text-[13px] font-medium">Name</label>
            <input id="contact-name" name="name" className={field} autoComplete="name" required minLength={2} maxLength={100}
              value={values.name} onChange={(event) => set("name", event.target.value)}
              aria-invalid={Boolean(state.issues?.name)} aria-describedby={state.issues?.name ? "contact-name-error" : undefined} />
            {state.issues?.name && <p className="mt-1 text-xs text-[var(--port-error)]" id="contact-name-error">{state.issues.name}</p>}
          </div>
          <div>
            <label htmlFor="contact-email" className="text-[13px] font-medium">Email</label>
            <input id="contact-email" name="email" className={field} type="email" autoComplete="email" required maxLength={254}
              value={values.email} onChange={(event) => set("email", event.target.value)}
              aria-invalid={Boolean(state.issues?.email)} aria-describedby={state.issues?.email ? "contact-email-error" : undefined} />
            {state.issues?.email && <p className="mt-1 text-xs text-[var(--port-error)]" id="contact-email-error">{state.issues.email}</p>}
          </div>
          <div>
            <label htmlFor="contact-message" className="text-[13px] font-medium">Message</label>
            <textarea id="contact-message" name="message" className={`${field} min-h-28 resize-y`} required minLength={10} maxLength={3000}
              value={values.message} onChange={(event) => set("message", event.target.value)}
              aria-invalid={Boolean(state.issues?.message)} aria-describedby={state.issues?.message ? "contact-message-error" : undefined} />
            {state.issues?.message && <p className="mt-1 text-xs text-[var(--port-error)]" id="contact-message-error">{state.issues.message}</p>}
          </div>
          <div hidden>
            <label htmlFor="contact-website">Leave this field empty</label>
            <input id="contact-website" name="website" type="text" autoComplete="off" tabIndex={-1} />
          </div>
          <p className="text-xs leading-5 text-muted-foreground">I’ll use your email to reply. Please don’t include sensitive information.</p>
          {state.message && (
            <p className="text-sm leading-5 text-[var(--port-error)]" role="alert">
              {state.message}
              {(state.status === "unavailable" || state.status === "limited") && (
                <> <a href={contactEmailHref} className="font-medium underline underline-offset-2">Open email</a></>
              )}
            </p>
          )}
          <button type="submit" disabled={pending}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:bg-[var(--primary-hover)] active:bg-[var(--primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60">
            <Send aria-hidden="true" className="size-4" />
            {pending ? "Sending…" : "Send message"}
          </button>
        </form>
      )}
    </section>
  );
}
