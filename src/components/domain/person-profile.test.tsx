import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PersonProfile } from "./person-profile";

describe("PersonProfile", () => {
  it("renders the public person summary", () => {
    render(
      <PersonProfile
        person={{
          firstName: "Yves",
          lastName: "TCHAMO",
          role: "Titre à valider",
          shortBio: "Biographie à valider",
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 3, name: "Yves TCHAMO" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Titre à valider")).toBeInTheDocument();
  });

  it("renders the portrait when the public profile provides one", () => {
    render(
      <PersonProfile
        person={{
          firstName: "Yves",
          lastName: "TCHAMO",
          role: "Expert-comptable et commissaire aux comptes",
          portraitSrc: "/media/cabinet/portrait-yves-tchamo.jpg",
        }}
      />,
    );

    const portrait = screen.getByRole("img", {
      name: "Portrait professionnel de Yves TCHAMO",
    });

    expect(portrait.getAttribute("src")).toContain(
      encodeURIComponent("/media/cabinet/portrait-yves-tchamo.jpg"),
    );
  });

  it("supports a different semantic heading level", () => {
    render(
      <PersonProfile
        headingAs="h2"
        person={{
          firstName: "Yves",
          lastName: "TCHAMO",
          role: "Titre à valider",
        }}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Yves TCHAMO" }),
    ).toBeInTheDocument();
  });
});
