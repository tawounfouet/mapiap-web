import { describe, expect, it } from "vitest";

import { adminReturnPath, adminSignInPath } from "./return-path";

const requestPath = "/admin/messages/735b1d66-4d6e-4702-8413-07fb44231273";

describe("admin return paths", () => {
  it("preserves the message requested before sign-in", () => {
    const login = new URL(adminSignInPath(requestPath), "https://example.test");
    expect(login.pathname).toBe("/admin/connexion");
    expect(login.searchParams.get("next")).toBe(requestPath);
    expect(adminReturnPath(requestPath)).toBe(requestPath);
  });

  it.each([
    "https://example.test/admin",
    "//example.test/admin",
    "/admin/messages/../connexion",
    requestPath + "\n",
    requestPath + "?next=//example.test",
    [requestPath],
  ])(
    "falls back to the dashboard for unrecognized destinations",
    (destination) => {
      expect(adminReturnPath(destination)).toBe("/admin");
    },
  );
});
