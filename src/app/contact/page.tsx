import type { Metadata } from "next";
import { connection } from "next/server";

import { ContactPage } from "@/components/site-pages";
import { siteData } from "@/data/site-data";
import { canonical } from "@/lib/seo";
import { contactConfiguration } from "@/lib/contact/delivery";
import { contactEmail, contactEmailHref } from "@/lib/contact/model";

import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: siteData.pages["/contact"].title,
  description: siteData.pages["/contact"].description,
  alternates: {
    canonical: canonical("/contact"),
  },
};

export default async function ContactRoute() {
  await connection();
  return (
    <ContactPage>
      {contactConfiguration() ? (
        <ContactForm />
      ) : (
        <section className="rounded-[2px] border border-border bg-card p-5 md:p-6" aria-labelledby="contact-email-title">
          <h2 id="contact-email-title" className="port-section-title">Email me directly</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Email is the best way to reach me from this site.</p>
          <a href={contactEmailHref}
            className="mt-3 inline-flex min-h-11 items-center break-all text-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            {contactEmail}
          </a>
        </section>
      )}
    </ContactPage>
  );
}
