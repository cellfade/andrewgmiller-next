import type { CaseVisual } from "./case-study-media";

const ringCentralScreens: Readonly<Record<string, CaseVisual>> = {
  "/source-assets/WcrR2NRj8USF52fwQCOOwd2cJpQ.png": {
    title: "Scheduling and filtering",
    alt: "IVR Orchestrator slide with a table of phone menus. Admins can schedule media changes, tag IVRs and filter the table for bulk updates.",
    width: 1920,
    height: 1080,
  },
  "/source-assets/em44Y7m7C7Jmk5CI64PMgaaTaI.jpg": {
    title: "The design pivot",
    alt: "Design pivot slide showing a media library and scheduling views. The proposed workflow combines several clips into one file for bulk scheduling.",
    width: 960,
    height: 540,
  },
  "/source-assets/UvDsy9oFvj6JmtXulBK0Tx2QH0k.jpg": {
    title: "Delivered workflow",
    alt: "Delivered solution slide showing the IVR Orchestrator interface on a laptop alongside the project's delivery results.",
    width: 960,
    height: 540,
  },
};

export function inspectableCaseVisual(slug: string, src: string): CaseVisual | undefined {
  return slug === "ivr-orchestrator-ivr-o" ? ringCentralScreens[src] : undefined;
}
