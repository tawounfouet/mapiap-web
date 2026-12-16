import { describe, expect, it } from "vitest";

import {
  adminPriorityLabel,
  adminMessageStatusLabel,
  formatAdminDate,
  initialsFromDisplayName,
  isAdminMessageStatus,
  notificationStatusLabel,
} from "./admin-message";

describe("admin message presentation", () => {
  it("maps the persisted workflow statuses to French labels", () => {
    expect(adminMessageStatusLabel("new")).toBe("Nouveau");
    expect(adminMessageStatusLabel("to_review")).toBe("À examiner");
    expect(adminMessageStatusLabel("in_progress")).toBe("En cours");
    expect(adminMessageStatusLabel("resolved")).toBe("Traité");
    expect(adminMessageStatusLabel("archived")).toBe("Archivé");
  });

  it("keeps an unknown status visible instead of masking it", () => {
    expect(adminMessageStatusLabel("custom_status")).toBe("custom_status");
    expect(isAdminMessageStatus("custom_status")).toBe(false);
  });

  it("maps notification statuses and handles missing values", () => {
    expect(notificationStatusLabel("delivered")).toBe("Distribué");
    expect(notificationStatusLabel(null)).toBe("En attente");
  });

  it("maps the persisted priority values", () => {
    expect(adminPriorityLabel("low")).toBe("Basse");
    expect(adminPriorityLabel("normal")).toBe("Normale");
    expect(adminPriorityLabel("high")).toBe("Haute");
  });

  it("creates compact account initials", () => {
    expect(initialsFromDisplayName("Yves TCHAMO")).toBe("YT");
    expect(initialsFromDisplayName("Thomas")).toBe("T");
    expect(initialsFromDisplayName("  ")).toBe("MA");
  });

  it("does not render an invalid date", () => {
    expect(formatAdminDate("not-a-date")).toBe("Date indisponible");
  });
});
