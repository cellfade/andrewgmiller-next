"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { siteData } from "@/data/site-data";
import { authConfigured, createStudioSession, deleteStudioSession, hasStudioSession } from "@/lib/cms/auth";
import { CmsValidationError, emptyContent, isSection, pathFor, readEntryContent, slugPattern, uuidPattern } from "@/lib/cms/model";
import { consumeStudioLoginAttempt } from "@/lib/cms/login-limit";
import { storeConfigured, updateEntry } from "@/lib/cms/store";

type FormResult = { error: string };

export async function login(_state: FormResult, form: FormData): Promise<FormResult> {
  if (!authConfigured() || !storeConfigured()) return { error: "Studio access is unavailable." };
  const key = form.get("key");
  if (typeof key !== "string" || key.length > 512) return { error: "That access key didn’t work." };
  const attempt = await consumeStudioLoginAttempt((await headers()).get("x-vercel-forwarded-for"));
  if (attempt === "limited") return { error: "Too many sign-in attempts. Try again in 15 minutes." };
  if (attempt === "unavailable") return { error: "Studio sign-in is temporarily unavailable." };
  if (!(await createStudioSession(key))) {
    return { error: "That access key didn’t work." };
  }
  redirect("/studio");
}

export async function logout() {
  await deleteStudioSession();
  redirect("/studio");
}

export async function saveEntry(_state: FormResult, form: FormData): Promise<FormResult> {
  if (!(await hasStudioSession())) return { error: "Your session ended. Sign in again before saving." };
  const section = form.get("section");
  const slug = form.get("slug");
  const id = form.get("id") || undefined;
  const revision = Number(form.get("revision"));
  const mode = form.get("mode");
  if (typeof section !== "string" || !isSection(section)) return { error: "Choose a section." };
  if (typeof slug !== "string" || slug.length > 80 || !slugPattern.test(slug)) {
    return { error: "Use a slug with lowercase letters, numbers and single hyphens." };
  }
  if (id !== undefined && (typeof id !== "string" || !uuidPattern.test(id) || !Number.isSafeInteger(revision) || revision < 1)) {
    return { error: "The entry changed. Open it again before saving." };
  }
  if ((mode !== "draft" && mode !== "publish" && mode !== "unpublish") || (!id && mode === "unpublish")) {
    return { error: "Choose a valid action." };
  }

  if ((section === "projects" || section === "resources") && siteData[section].some((entry) => entry.slug === slug)) {
    return { error: "This URL belongs to an existing portfolio entry. Use a new slug." };
  }

  let entryId: string;
  try {
    const content = mode === "unpublish" ? emptyContent : readEntryContent(form);
    if (mode === "publish" && (!content.description || !content.body)) {
      return { error: "Add a summary and body before publishing." };
    }
    entryId = await updateEntry({ id, section, slug, revision, mode, content });
  } catch (error) {
    if (error instanceof CmsValidationError) return { error: error.message };
    console.error("Portfolio CMS: failed to save an entry.");
    return { error: "The update was not confirmed. Reload this entry before trying again." };
  }

  if (mode !== "draft") {
    revalidatePath(pathFor(section, slug));
    revalidatePath(`/${section === "engineering" ? "design-engineering" : section}`);
    revalidatePath("/sitemap.xml");
  }
  redirect(`/studio?id=${entryId}&status=${mode}`);
}
