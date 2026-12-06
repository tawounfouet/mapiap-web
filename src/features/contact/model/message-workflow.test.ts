import { describe, expect, it } from "vitest";

import {
  canTransitionContact,
  isContactPriority,
  isContactStatus,
  normalizedMessagePage,
  normalizedMessageSearch,
} from "./message-workflow";

describe("administration MAPIAP - workflow des messages", () => {
  it("prend en charge tous les statuts existants", () => {
    for (const status of [
      "new",
      "to_review",
      "in_progress",
      "resolved",
      "archived",
    ]) {
      expect(isContactStatus(status)).toBe(true);
    }
    expect(isContactStatus("deleted")).toBe(false);
  });

  it("interdit les changements d'etat invalides et rend archive terminal", () => {
    expect(canTransitionContact("new", "to_review")).toBe(true);
    expect(canTransitionContact("to_review", "in_progress")).toBe(true);
    expect(canTransitionContact("in_progress", "resolved")).toBe(true);
    expect(canTransitionContact("resolved", "in_progress")).toBe(true);
    expect(canTransitionContact("resolved", "archived")).toBe(true);
    expect(canTransitionContact("new", "resolved")).toBe(false);
    expect(canTransitionContact("archived", "in_progress")).toBe(false);
  });

  it("valide la priorite et borne la pagination", () => {
    expect(isContactPriority("high")).toBe(true);
    expect(isContactPriority("urgent")).toBe(false);
    expect(normalizedMessagePage("2")).toBe(2);
    expect(normalizedMessagePage("-1")).toBe(1);
    expect(normalizedMessagePage("NaN")).toBe(1);
    expect(normalizedMessagePage("10000000000")).toBe(1);
  });

  it("limite la recherche au texte attendu", () => {
    expect(normalizedMessageSearch("  Audit fiscal  ")).toBe("Audit fiscal");
    expect(normalizedMessageSearch(123)).toBe("");
    expect(normalizedMessageSearch("x".repeat(200))).toHaveLength(120);
  });
});
