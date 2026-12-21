"use server";

import { headers } from "next/headers";

import { allowContact, contactConfiguration, deliverContact } from "@/lib/contact/delivery";
import type { ContactState } from "@/lib/contact/model";
import { submitContact } from "@/lib/contact/submit";

export async function sendContact(_state: ContactState, form: FormData): Promise<ContactState> {
  const cfg = contactConfiguration();
  return submitContact(form, cfg ? {
    authorize: async (email) => allowContact(cfg, email, (await headers()).get("x-vercel-forwarded-for")),
    deliver: (input) => deliverContact(cfg, input),
    reportFailure: () => console.error("Portfolio contact: could not confirm message acceptance."),
  } : null);
}
