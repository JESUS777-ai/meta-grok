export type ExperienceId = "chat" | "build" | "mobile" | "web" | "api" | "future";

export type Experience = {
  id: ExperienceId;
  name: string;
  required: string;
  have: string;
};

export type ProofKind = "native-install" | "all-users";

/** A claimed deployment. It does not count until proofAccepted returns true. */
export type DeploymentRecord = {
  experienceId: ExperienceId;
  kind: ProofKind;
  proof: string;
};

/** No deployment records are on file. Do not invent any. */
export const deploymentRecords: DeploymentRecord[] = [];

/**
 * A record counts only when an xAI confirmation can be re-checked.
 * A sentence, a local commit, or a URL is not that confirmation.
 * Unavailable deploy endpoints are not called from here.
 */
export function proofAccepted(_record: DeploymentRecord): boolean {
  return false;
}

export function accepted(records: DeploymentRecord[], id: ExperienceId, kind: ProofKind): boolean {
  return records.some((record) => record.experienceId === id && record.kind === kind && proofAccepted(record));
}

/** Each Grok experience stays closed until an official install is verified. */
export const experiences: Experience[] = [
  {
    id: "chat",
    name: "Grok.com Chat",
    required: "An xAI product tool or feature flag inside grok.com Chat.",
    have: "A caller-supplied tool on the public API. It does not change Chat for anyone else.",
  },
  {
    id: "build",
    name: "Grok.com Build",
    required: "A merged marketplace entry with a public commit pin and code-owner review.",
    have: "A local plugin. It was not submitted, and a listing would still not be Chat.",
  },
  {
    id: "mobile",
    name: "Grok mobile applications",
    required: "An xAI mobile release. No third-party install interface was found.",
    have: "This site can be opened in a phone browser. That is not the Grok app.",
  },
  {
    id: "web",
    name: "Grok web applications",
    required: "A change to grok.com itself.",
    have: "This separate website. Hosting it would not install it into Grok.",
  },
  {
    id: "api",
    name: "Supported Grok APIs",
    required: "A serving change that attaches the tool for every API caller. None is documented.",
    have: "Function calling for this key. Other API customers are unchanged.",
  },
  {
    id: "future",
    name: "Future Grok experiences",
    required: "A published contract. A reserved name is not an interface.",
    have: "A closed adapter. It refuses to attach until xAI grants that contract.",
  },
];

export type MatrixRow = Experience & {
  operational: boolean;
  reachesAllUsers: boolean;
};

export function matrix(records: DeploymentRecord[] = deploymentRecords): MatrixRow[] {
  return experiences.map((row) => {
    const reachesAllUsers = accepted(records, row.id, "all-users");
    const operational = accepted(records, row.id, "native-install") && reachesAllUsers;
    return { ...row, operational, reachesAllUsers };
  });
}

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

export function missionComplete(records: DeploymentRecord[] = deploymentRecords): boolean {
  const rows = matrix(records);
  return rows.length === experiences.length && rows.every((row) => row.operational);
}
