import { validateContact, type ContactInput, type ContactState } from "./model.ts";

type ContactSubmission = {
  authorize: (email: string) => Promise<boolean>;
  deliver: (input: ContactInput) => Promise<void>;
  reportFailure: () => void;
};

const fallback: ContactState = {
  status: "unavailable",
  message: "I couldn’t confirm that your message was accepted. Please email me directly instead.",
};

export async function submitContact(form: FormData, delivery: ContactSubmission | null): Promise<ContactState> {
  if (!delivery) return fallback;
  const result = validateContact(form);
  if (result.kind === "filtered") return fallback;
  if (result.kind === "invalid") {
    return { status: "invalid", message: "Check the highlighted fields and try again.", issues: result.issues };
  }

  try {
    if (!(await delivery.authorize(result.input.email))) {
      return {
        status: "limited",
        message: "The form has reached its send limit. Please wait a few minutes or email me directly.",
      };
    }
    await delivery.deliver(result.input);
    return { status: "accepted", message: "Thanks. Your message was accepted for delivery." };
  } catch {
    delivery.reportFailure();
    return fallback;
  }
}
