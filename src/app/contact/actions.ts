"use server";

import { headers } from "next/headers";

import { allowContact, contactConfiguration, deliverContact } from "@/lib/contact/delivery";
import { validateContact, type ContactState } from "@/lib/contact/model";

const fallback: ContactState = {
  status: "unavailable",
  message: "I couldn’t confirm that your message was accepted. Please email me directly instead.",
};

export async function sendContact(_state: ContactState, form: FormData): Promise<ContactState> {
  const cfg = contactConfiguration();
  if (!cfg) return fallback;
  const result = validateContact(form);
  if (result.kind === "filtered") return fallback;
  if (result.kind === "invalid") {
    return { status: "invalid", message: "Check the highlighted fields and try again.", issues: result.issues };
  }

  try {
    const requestHeaders = await headers();
    if (!(await allowContact(cfg, result.input.email, requestHeaders.get("x-vercel-forwarded-for")))) {
      return {
        status: "limited",
        message: "The form has reached its send limit. Please wait a few minutes or email me directly.",
      };
    }
    await deliverContact(cfg, result.input);
    return { status: "accepted", message: "Thanks. Your message was accepted for delivery." };
  } catch {
    console.error("Portfolio contact: could not confirm message acceptance.");
    return fallback;
  }
}
