export const contactEmail = "hello@andrewgmiller.com";
export const contactEmailHref = `mailto:${contactEmail}`;

export type ContactInput = { name: string; email: string; message: string };
export type ContactState = {
  status: "idle" | "invalid" | "limited" | "unavailable" | "accepted";
  message: string;
  issues?: Partial<Record<keyof ContactInput, string>>;
};
export const initialContactState: ContactState = { status: "idle", message: "" };
export const emptyContactInput: ContactInput = { name: "", email: "", message: "" };

export function validateContact(form: FormData) {
  const get = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const input = { name: get("name"), email: get("email"), message: get("message") };
  const issues: Partial<Record<keyof ContactInput, string>> = {};
  const honeypot = form.get("website");
  if (honeypot !== null && honeypot !== "") return { kind: "filtered" as const };
  if (input.name.length < 2 || input.name.length > 100 || /[\r\n\u0000-\u001f]/.test(input.name)) {
    issues.name = "Enter a name between 2 and 100 characters.";
  }
  if (input.email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(input.email)) {
    issues.email = "Enter an email address I can reply to.";
  }
  if (input.message.length < 10 || input.message.length > 3000 || /\u0000/.test(input.message)) {
    issues.message = "Enter a message between 10 and 3,000 characters.";
  }
  if (Object.keys(issues).length) return { kind: "invalid" as const, issues };
  return { kind: "valid" as const, input };
}
