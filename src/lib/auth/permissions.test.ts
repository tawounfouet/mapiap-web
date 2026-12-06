import { describe, expect, it } from "vitest";

import {
  evaluateMembership,
  hasAdminPermission,
  isAdminRole,
} from "@/lib/auth/permissions";

describe("RBAC MAPIAP", () => {
  it("refuse toute identité sans rôle explicite", () => {
    expect(evaluateMembership("active", [])).toEqual([]);
    expect(evaluateMembership(null, ["admin"])).toEqual([]);
    expect(evaluateMembership("suspended", ["admin"])).toEqual([]);
    expect(evaluateMembership("invited", ["admin"])).toEqual([]);
  });

  it("ignore les rôles inconnus, sans promotion automatique", () => {
    expect(isAdminRole("owner")).toBe(false);
    expect(evaluateMembership("active", ["owner", "editor", "editor"])).toEqual(
      ["editor"],
    );
  });

  it("réserve la publication et les contacts aux administrateurs", () => {
    expect(hasAdminPermission(["admin"], "articles.publish")).toBe(true);
    expect(hasAdminPermission(["editor"], "articles.publish")).toBe(false);
    expect(hasAdminPermission(["reader"], "contacts.read")).toBe(false);
    expect(hasAdminPermission(["editor"], "contacts.read")).toBe(false);
    expect(hasAdminPermission(["admin"], "contacts.manage")).toBe(true);
  });

  it("autorise l'édition non publiée aux éditeurs", () => {
    expect(hasAdminPermission(["editor"], "articles.write")).toBe(true);
    expect(hasAdminPermission(["editor"], "users.manage")).toBe(false);
    expect(hasAdminPermission(["reader"], "articles.write")).toBe(false);
  });
});
