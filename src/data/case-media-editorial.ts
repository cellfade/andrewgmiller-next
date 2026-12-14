export type EditorialMedia = { alt: string; caption?: string; recording?: string };

const caregiver360 = {
  "UHNJGUOeuJ6CB7i2HNljPHIuT6g.gif": {
    alt: "CareGiver360 sign-in with email and password fields, a Remember me checkbox and a password recovery link.",
    recording: "the CareGiver360 prototype walkthrough",
  },
  "5dAho77baVDf0dKWMgCV6wO4.png": {
    alt: "Six desktop views show sign-in, note editing, a notes list, settings and a client directory.",
    caption: "CareGiver360 workspace overview",
  },
  "CwKy0WOthHcxZcLk2pewFD8JcM.png": {
    alt: "Angled desktop screens show the notes list, a note editor with colored tags and a full note alongside sign-in.",
    caption: "Notes and editing views",
  },
  "VAw7sjC5PRE3KDvxQlLUPBPzw.png": {
    alt: "A sign-in form with email, Google and Apple options sits beside a circular illustration in red, yellow, blue and green.",
    caption: "Split-screen sign-in",
  },
  "7juRjfEtzErMoAH3Y19PlZFu9qc.png": {
    alt: "Three sign-in concepts compare two illustrated layouts with a compact centered form.",
    caption: "Sign-in explorations",
  },
  "iScyBhZdqw4nMlGHIFxDko71w.png": {
    alt: "A design canvas maps prototype connections among sign-in, client records, notes and admin views, with chat screens to the right.",
    caption: "Prototype flow map",
  },
} satisfies Record<string, EditorialMedia>;

type EditorialGallery = Readonly<Partial<Record<string, EditorialMedia>>>;

export const caseMediaEditorial: Readonly<Partial<Record<string, EditorialGallery>>> = {
  "creating-an-ai-chabot-ehr-platform": caregiver360,
};
