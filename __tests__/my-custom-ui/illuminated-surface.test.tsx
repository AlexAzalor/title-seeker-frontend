import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import { IlluminatedSurface } from "@/components/my-custom-ui/illuminated-surface/illuminated-surface";

test("keeps the border, spill, and bloom aligned with each configured light", () => {
  const { container } = render(
    <IlluminatedSurface
      lights={[
        {
          side: "top",
          position: 25,
          color: "#00ffff",
          intensity: 0.5,
          spread: 80,
          inwardDepth: 30,
          bloom: 6,
        },
        {
          side: "left",
          position: 75,
          color: "#7766ff",
          intensity: 0.8,
          spread: 25,
          inwardDepth: 40,
          bloom: 8,
        },
      ]}
    />,
  );
  const surface = container.firstElementChild as HTMLElement;
  const edge = surface.style.getPropertyValue("--surface-edge-lights");
  const spill = surface.style.getPropertyValue("--surface-spill-lights");
  const bloom = surface.style.getPropertyValue("--surface-bloom-lights");

  expect(edge).toContain("ellipse 80px 4px at 25% 0px");
  expect(spill).toContain("ellipse 80px 30px at 25% 0px");
  expect(bloom).toContain("ellipse 80px 6px at calc(25% + 6px) 12px");
  expect(edge).toContain("ellipse 4px 25px at 0px 75%");
  expect(spill).toContain("ellipse 40px 25px at 0px 75%");
  expect(bloom).toContain("ellipse 8px 25px at 12px calc(75% + -6px)");
  for (const gradient of [edge, spill, bloom]) {
    expect(gradient).toContain("#00ffff");
    expect(gradient).toContain("#7766ff");
  }
});
