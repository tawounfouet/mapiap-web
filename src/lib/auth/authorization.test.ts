import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getManagedAuth: vi.fn(),
  neon: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/server", () => ({
  getManagedAuth: mocks.getManagedAuth,
}));
vi.mock("@neondatabase/serverless", () => ({ neon: mocks.neon }));

import { getAdminAccess } from "@/lib/auth/authorization";

interface RoleRecord {
  status: string;
  role: string | null;
}

describe("B02 - autorisation serveur", () => {
  let records: RoleRecord[];
  let actualBranch: string;
  let databaseUnavailable: boolean;
  let query: ReturnType<typeof vi.fn>;

  function session(
    user: { id?: string; emailVerified?: boolean; name?: string } | null,
  ) {
    mocks.getManagedAuth.mockReturnValue({
      getSession: vi.fn().mockResolvedValue({
        data: user ? { user } : null,
        error: null,
      }),
    });
  }

  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv(
      "MAPIAP_AUTHZ_DATABASE_URL",
      "postgresql://test:pass@localhost/mapiap",
    );
    vi.stubEnv("MAPIAP_AUTHZ_NEON_BRANCH_ID", "br-test-development");

    records = [{ status: "active", role: "admin" }];
    actualBranch = "br-test-development";
    databaseUnavailable = false;

    query = vi.fn(
      async (strings: TemplateStringsArray, ...values: unknown[]) => {
        if (databaseUnavailable) {
          throw new Error("database down");
        }
        const statement = strings.join("$");
        if (statement.includes("current_setting('neon.branch_id'")) {
          return [{ branch_id: actualBranch }];
        }
        if (statement.includes("FROM public.app_users")) {
          expect(values).toEqual(["neon-subject-123"]);
          return records;
        }
        throw new Error("unexpected SQL");
      },
    );
    mocks.neon.mockReturnValue(query);
    session({ id: "neon-subject-123", emailVerified: true, name: "QA MAPIAP" });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("refuse l'accès lorsque Neon Auth n'est pas configuré", async () => {
    mocks.getManagedAuth.mockReturnValue(null);
    expect(await getAdminAccess()).toEqual({ status: "unavailable" });
    expect(mocks.neon).not.toHaveBeenCalled();
  });

  it("distingue l'absence de session d'une panne du fournisseur", async () => {
    session(null);
    expect(await getAdminAccess()).toEqual({ status: "unauthenticated" });

    mocks.getManagedAuth.mockReturnValue({
      getSession: vi.fn().mockResolvedValue({
        data: null,
        error: { code: "NETWORK_TIMEOUT" },
      }),
    });
    expect(await getAdminAccess()).toEqual({ status: "unavailable" });
  });

  it("refuse un email non vérifié, même si un rôle existe", async () => {
    session({ id: "neon-subject-123", emailVerified: false });
    expect(await getAdminAccess()).toEqual({ status: "forbidden" });
    expect(mocks.neon).not.toHaveBeenCalled();
  });

  it("ne donne aucun droit à un sujet absent ou sans rôle", async () => {
    records = [];
    expect(await getAdminAccess()).toEqual({ status: "forbidden" });

    records = [{ status: "active", role: null }];
    expect(await getAdminAccess()).toEqual({ status: "forbidden" });
  });

  it("révoque les droits à la requête suivante si le compte est suspendu", async () => {
    expect((await getAdminAccess()).status).toBe("authorized");
    records = [{ status: "suspended", role: "admin" }];
    expect(await getAdminAccess()).toEqual({ status: "forbidden" });
  });

  it("réserve la publication et les contacts aux administrateurs", async () => {
    records = [{ status: "active", role: "editor" }];
    expect((await getAdminAccess("articles.write")).status).toBe("authorized");
    expect(await getAdminAccess("articles.publish")).toEqual({
      status: "forbidden",
    });

    records = [{ status: "active", role: "reader" }];
    expect((await getAdminAccess("articles.read")).status).toBe("authorized");
    expect(await getAdminAccess("contacts.read")).toEqual({
      status: "forbidden",
    });
  });

  it("refuse toute connexion PostgreSQL pointant vers une autre branche", async () => {
    actualBranch = "br-unexpected-production";
    expect(await getAdminAccess()).toEqual({ status: "unavailable" });
    expect(query).toHaveBeenCalledTimes(1);
  });

  it("échoue fermé lorsque le lien SQL ou les variables sont indisponibles", async () => {
    databaseUnavailable = true;
    expect(await getAdminAccess()).toEqual({ status: "unavailable" });

    databaseUnavailable = false;
    vi.stubEnv("MAPIAP_AUTHZ_DATABASE_URL", "");
    expect(await getAdminAccess()).toEqual({ status: "unavailable" });
  });

  it("ne lit les rôles qu'avec le subject issu de la session vérifiée", async () => {
    const result = await getAdminAccess("users.manage");
    expect(result).toEqual({
      status: "authorized",
      subject: "neon-subject-123",
      displayName: "QA MAPIAP",
      roles: ["admin"],
    });
    expect(query).toHaveBeenCalledTimes(2);
  });
});
