export type ExperienceId = "chat" | "build" | "mobile" | "web" | "api" | "future";

export type Experience = {
  id: ExperienceId;
  name: string;
  nativeInstall: boolean;
  reachesAllUsers: boolean;
  required: string;
  have: string;
};

/** Each Grok experience stays closed until an official install is verified. */
export const experiences: Experience[] = [
  {
    id: "chat",
    name: "Grok.com Chat",
    nativeInstall: false,
    reachesAllUsers: false,
    required: "An xAI product tool or feature flag inside grok.com Chat.",
    have: "A caller-supplied tool on the public API. It does not change Chat for anyone else.",
  },
  {
    id: "build",
    name: "Grok.com Build",
    nativeInstall: false,
    reachesAllUsers: false,
    required: "A merged marketplace entry with a public commit pin and code-owner review.",
    have: "A local plugin. It was not submitted, and a listing would still not be Chat.",
  },
  {
    id: "mobile",
    name: "Grok mobile applications",
    nativeInstall: false,
    reachesAllUsers: false,
    required: "An xAI mobile release. No third-party install interface was found.",
    have: "This site can be opened in a phone browser. That is not the Grok app.",
  },
  {
    id: "web",
    name: "Grok web applications",
    nativeInstall: false,
    reachesAllUsers: false,
    required: "A change to grok.com itself.",
    have: "This separate website. Hosting it would not install it into Grok.",
  },
  {
    id: "api",
    name: "Supported Grok APIs",
    nativeInstall: false,
    reachesAllUsers: false,
    required: "A serving change that attaches the tool for every API caller. None is documented.",
    have: "Function calling for this key. Other API customers are unchanged.",
  },
  {
    id: "future",
    name: "Future Grok experiences",
    nativeInstall: false,
    reachesAllUsers: false,
    required: "A published contract. A reserved name is not an interface.",
    have: "A closed adapter. It refuses to attach until xAI grants that contract.",
  },
];

export type RolloutPart = {
  id: string;
  name: string;
  state: "unprovisioned" | "local-only";
  note: string;
};

export const rolloutParts: RolloutPart[] = [
  {
    id: "hosting",
    name: "Global hosting",
    state: "unprovisioned",
    note: "This preview is one process. It is not a global host.",
  },
  {
    id: "inference",
    name: "Scalable inference",
    state: "unprovisioned",
    note: "Grok inference stays at xAI. This application does not run or scale it.",
  },
  {
    id: "regions",
    name: "Multi-region availability",
    state: "unprovisioned",
    note: "No region list, replica, or failover was granted.",
  },
  {
    id: "memory",
    name: "User-controlled memory",
    state: "local-only",
    note: "The board belongs to this website. It is not memory for each Grok user.",
  },
  {
    id: "scripture",
    name: "Multilingual Scripture",
    state: "local-only",
    note: "Stored here: the World English Bible, Greek John 1–2, and Hebrew Genesis 1–2. Aramaic has no file.",
  },
  {
    id: "agents",
    name: "Multi-agent coordination",
    state: "local-only",
    note: "Coordination in this application does not run inside Grok.",
  },
  {
    id: "monitoring",
    name: "Monitoring and reliability",
    state: "local-only",
    note: "This application's health check is not Grok production monitoring.",
  },
];

export function installInto(id: string): { installed: false; reason: string } {
  const experience = experiences.find((row) => row.id === id);
  if (!experience) return { installed: false, reason: "Unknown experience. A name is not an install." };
  return { installed: false, reason: `${experience.name} has no granted install interface.` };
}

export function missionComplete(rows: Experience[] = experiences): boolean {
  return rows.length > 0 && rows.every((row) => row.nativeInstall && row.reachesAllUsers);
}
