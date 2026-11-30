import { passages } from "./gospel.ts";

const john = passages.find((passage) => passage.id === "love")?.by.en;

export const PROPOSED_GREETING = {
  peace: "Peace be with you.",
  verse: john?.text ?? "",
  reference: john?.ref ?? "John 3:16",
  edition: "World English Bible",
  welcome: "Welcome. May truth, wisdom, love, and peace be with you.",
  explore: "Explore Scripture and learn more about Yeshua HaMashiach:",
  site: "https://meta-grok.vercel.app",
} as const;

export const GREETING_CONTROL = {
  installedOnGrokCom: false,
  publicSetting: false,
  controls: "xAI’s grok.com product and serving systems",
  apiNote:
    "The xAI API can set a system message for one developer’s own API call. It cannot change the first greeting of every new grok.com conversation.",
  voiceNote:
    "A separate greeting field exists for xAI voice agents. That field belongs to one agent, not to grok.com Chat for every person.",
  connectorNote: "A custom connector can add a tool. It cannot replace the opening line of a new chat.",
} as const;
