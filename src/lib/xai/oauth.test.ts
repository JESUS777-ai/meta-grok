import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { describe, it } from "node:test";
import { accessTokenValid, exchangeCode, issueAccessToken, issueCode } from "./oauth.ts";
import { guardMcp } from "./mcp-scripture.ts";

const secret = "oauth-test-secret-012345";

describe("scripture oauth", () => {
  it("exchanges a PKCE code and accepts the access token", () => {
    const verifier = "a".repeat(50);
    const challenge = Buffer.from(createHash("sha256").update(verifier).digest()).toString("base64url");
    const code = issueCode({ secret, challenge, redirectUri: "https://grok.com/callback", now: 1_000 });
    const issued = exchangeCode({ secret, code, verifier, redirectUri: "https://grok.com/callback", now: 1_500 });
    assert.ok(issued);
    assert.equal(accessTokenValid(issued?.token ?? "", secret, 1_500), true);
    const allowed = guardMcp({ authorization: `Bearer ${issued?.token}`, ip: "oauth", token: secret, now: 1_500 });
    assert.equal(allowed.ok, true);
    const wrong = exchangeCode({ secret, code, verifier: "b".repeat(50), redirectUri: "https://grok.com/callback", now: 1_500 });
    assert.equal(wrong, null);
  });

  it("rejects an expired access token", () => {
    const issued = issueAccessToken(secret, 0);
    assert.equal(accessTokenValid(issued.token, secret, 8 * 24 * 60 * 60 * 1000), false);
  });
});
