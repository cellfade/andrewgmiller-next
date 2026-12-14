// Shared by the homepage and Stack. Artwork is from the published Framer site.
export const toolGroups = [
  { id: "design", title: "Design and imagery" },
  { id: "build", title: "Prototyping and development" },
  { id: "motion", title: "Motion" },
  { id: "collaborate", title: "Research and collaboration" },
] as const;

type ToolGroup = (typeof toolGroups)[number]["id"];

export type PortfolioTool = {
  name: string;
  detail: string;
  group: ToolGroup;
  href: `https://${string}`;
  icon: `/source-assets/${string}`;
  fillTile?: true;
};

export const tools = {
  figma: { name: "Figma", detail: "Interface design", group: "design", href: "https://www.figma.com/", icon: "/source-assets/UJQFHax3WT0PCXi9y6uveeW7hVw.png" },
  paper: { name: "Paper", detail: "Design explorations", group: "design", href: "https://paper.design/", icon: "/source-assets/HGgzagmXuNih9AAvuCH8iNDio.png" },
  adobe: { name: "Adobe Creative Suite", detail: "Image and video editing", group: "design", href: "https://www.adobe.com/", icon: "/source-assets/mgVauIVylA8vE4iiteEsyHHWcTw.jpeg" },
  sketch: { name: "Sketch", detail: "Interface design", group: "design", href: "https://www.sketch.com/", icon: "/source-assets/za3ZEo15KK7aSToAocyAOpSfo.png" },
  flora: { name: "FLORA", detail: "Generative design", group: "design", href: "https://www.florafauna.ai/", icon: "/source-assets/9YBxcLrl9OtB45jW68DLYa6mjE.jpg" },
  midjourney: { name: "Midjourney", detail: "Image generation", group: "design", href: "https://www.midjourney.com/", icon: "/source-assets/UKJOmZ78cvGao6bRdYXNYkYBJN0.png" },
  cursor: { name: "Cursor", detail: "AI coding editor", group: "build", href: "https://cursor.com/", icon: "/source-assets/ZvJfB470RgfNF6cMDo5IRCJhbE.png" },
  v0: { name: "Vercel v0", detail: "Code prototypes", group: "build", href: "https://v0.app/ref/I6KY1O", icon: "/source-assets/2fSH7Y6aXwmYTCy28Z6Znbz90.jpg" },
  framer: { name: "Framer", detail: "Website builder", group: "build", href: "https://framer.link/cellmetax", icon: "/source-assets/wFZF9x8nSj7YG2xaeKC3ydRaSuM.jpg", fillTile: true },
  webflow: { name: "Webflow", detail: "Website builder", group: "build", href: "https://webflow.com/", icon: "/source-assets/WQ2cbRb2vrgoJrqIfo7besvU.png" },
  replit: { name: "Replit", detail: "Browser-based development", group: "build", href: "https://replit.com/", icon: "/source-assets/nlSoXswpqwH4tzKZagvLdpLfhY.png" },
  vscode: { name: "Visual Studio Code", detail: "Code editor", group: "build", href: "https://code.visualstudio.com/", icon: "/source-assets/8q5xmZQTAnyVEAWbMzhoW6h6g8E.jpeg" },
  windsurf: { name: "Windsurf", detail: "AI coding editor", group: "build", href: "https://windsurf.com/", icon: "/source-assets/49VuAN6RWSkzG09vylCZtXfaM4.png" },
  lottie: { name: "Lottie", detail: "Animation playback", group: "motion", href: "https://lottie.airbnb.tech/", icon: "/source-assets/bi9Q2xrsWtV50HiT95UZ2WkzM.png" },
  rive: { name: "Rive", detail: "Interactive animation", group: "motion", href: "https://rive.app/", icon: "/source-assets/cga3JBBvDXYV2bA2mNeyYIIDuuY.jpg" },
  chatgpt: { name: "ChatGPT", detail: "Research and coding", group: "collaborate", href: "https://chatgpt.com/", icon: "/source-assets/8mXbOuK4TBvcr0yHTMS2fQCPU4.png" },
  claude: { name: "Claude", detail: "Writing and coding", group: "collaborate", href: "https://claude.ai/", icon: "/source-assets/gDW4IHpsvnAq6XtaffQOlp0TNk.png" },
  linear: { name: "Linear", detail: "Project tracking", group: "collaborate", href: "https://linear.app/", icon: "/source-assets/0S1nOS3JUWJHTYBVRpb8oL5hRLw.png" },
  notion: { name: "Notion", detail: "Documentation", group: "collaborate", href: "https://www.notion.com/", icon: "/source-assets/Fhc3HuvRIyI2Tzmq367tisrHykY.png" },
  jira: { name: "Jira", detail: "Issue tracking", group: "collaborate", href: "https://www.atlassian.com/software/jira", icon: "/source-assets/i5Cq1BZXPSFYvhTUjQnqYAF00.jpeg" },
  slack: { name: "Slack", detail: "Team communication", group: "collaborate", href: "https://slack.com/", icon: "/source-assets/sAgByLi66m4benOGRF0d0IVAeI.webp" },
} satisfies Record<string, PortfolioTool>;

// Keep the familiar home order and point to the same records as the directory.
const featuredIds = ["figma", "claude", "chatgpt", "cursor", "v0", "framer", "paper", "linear", "adobe"] as const;
export const featuredTools: readonly PortfolioTool[] = featuredIds.map((id) => tools[id]);
export const allTools: readonly PortfolioTool[] = Object.values(tools);
