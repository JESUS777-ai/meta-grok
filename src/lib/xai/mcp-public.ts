export const MCP_REGISTRATION = {
  path: "/api/mcp",
  public: false,
  addedAtGrokConnectors: false,
  reachesAllUsers: false,
  individualConnector: true,
  testedFromGrok: false,
  externalUrl: null,
  reason:
    "A custom connector is added by one person at grok.com/connectors and needs a public https URL plus this server's bearer token. This preview is not public, and the connector was not added. It would still not be a native install for every Grok user.",
} as const;

export const CONNECTOR_STEPS = [
  "This is for one person's Grok connector, not for every Grok user.",
  "A public https address has not been verified. Do not point Grok at this preview.",
  "The host must set MCP_BEARER to a long random token. The token is not printed on this site.",
  "In grok.com/connectors, choose New Connector, then Custom.",
  "Server URL: https://<the public host>/api/mcp. Header: Authorization: Bearer <the token>.",
  "The only tool is quote_scripture. It returns stored World English Bible text, the reference, and the source name. It does not read or write the shared board.",
] as const;
