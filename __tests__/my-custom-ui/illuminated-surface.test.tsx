import { render } from "@testing-library/react";
import { expect, test } from "vitest";

import {
  IlluminatedSurface,
  type SurfaceLight,
} from "@/components/my-custom-ui/illuminated-surface/illuminated-surface";
import styles from "@/components/my-custom-ui/illuminated-surface/illuminated-surface.module.css";
import { MoviePageSurface } from "@/components/movie/movie-page/components/movie-page-surface";

const light: SurfaceLight = {
  side: "top",
  position: 11,
  color: "var(--ts-blue)",
  intensity: 0.68,
  spread: 80,
  inwardDepth: 22,
  bloom: 6,
  layered: true,
};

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
          layered: true,
        },
        {
          side: "left",
          position: 75,
          color: "#7766ff",
          intensity: 0.8,
          spread: 25,
          inwardDepth: 40,
          bloom: 8,
          layered: true,
        },
        {
          side: "bottom",
          position: 51,
          color: "#77ccff",
          intensity: 1,
          spread: 150,
          inwardDepth: 44,
          bloom: 12,
          layered: true,
        },
      ]}
    />,
  );
  const surface = container.firstElementChild as HTMLElement;
  const edge = surface.style.getPropertyValue("--surface-edge-lights");
  const spill = surface.style.getPropertyValue("--surface-spill-lights");
  const bloom = surface.style.getPropertyValue("--surface-bloom-lights");
  const aura = surface.style.getPropertyValue("--surface-star-aura");
  const starSpill = surface.style.getPropertyValue("--surface-star-spill");
  const starBloom = surface.style.getPropertyValue("--surface-star-bloom");
  const halo = surface.style.getPropertyValue("--surface-star-halo");
  const core = surface.style.getPropertyValue("--surface-star-core");
  const peak = surface.style.getPropertyValue("--surface-star-peak");

  expect(edge).toContain("ellipse 80px 4px at 25% 0px");
  expect(spill).toContain("ellipse 80px 30px at 25% 0px");
  expect(bloom).toContain("ellipse 80px 6px at calc(25% + 6px) 12px");
  expect(edge).toContain("ellipse 4px 25px at 0px 75%");
  expect(spill).toContain("ellipse 40px 25px at 0px 75%");
  expect(bloom).toContain("ellipse 8px 25px at 12px calc(75% + -6px)");
  expect(aura).toContain("ellipse 142.5px 28.6px at 51% calc(100% - 1px)");
  expect(aura).toContain("ellipse 76px 19.5px at 25% 1px");
  expect(aura).toContain("ellipse 26px 23.75px at 1px 75%");
  expect(starSpill).toContain("ellipse 105px 19.8px at 51% calc(100% - 1px)");
  expect(starBloom).toContain(
    "ellipse 97.5px 15px at calc(51% - 0.24px) calc(100% - 12px)",
  );
  expect(halo).toContain("ellipse 63px 7.8px");
  expect(core).toContain("ellipse 96px 2px at 51% calc(100% - 1px)");
  expect(core).toContain(
    "color-mix(in srgb, #ffffff 95%, #77ccff) 100%, transparent) 8%",
  );
  expect(peak).toContain("ellipse 21px 1.2px at 51% calc(100% - 1px)");
  expect(peak).toContain("color-mix(in srgb, #ffffff 100%, transparent) 12%");
  for (const gradient of [edge, spill, bloom]) {
    expect(gradient).toContain("#00ffff");
    expect(gradient).toContain("#7766ff");
  }
});

test("isolates surface overrides while leaving unspecified settings inherited", () => {
  const movieLights = [{ ...light, bloom: 24, intensity: 0.2 }];
  const { container, rerender } = render(
    <>
      <IlluminatedSurface settings={{ intensity: 80, bloom: 0 }} />
      <MoviePageSurface settings={{ bloom: 45 }} lights={movieLights}>
        Movie content
      </MoviePageSurface>
      <IlluminatedSurface />
    </>,
  );
  const [header, movie, other] = Array.from(
    container.querySelectorAll<HTMLElement>('[aria-hidden="true"]'),
  );

  expect(header.style.getPropertyValue("--surface-setting-intensity")).toBe(
    "0.8",
  );
  expect(header.style.getPropertyValue("--surface-setting-bloom")).toBe("0");
  expect(movie.style.getPropertyValue("--surface-setting-bloom")).toBe("0.45");
  expect(other.style.getPropertyValue("--surface-setting-bloom")).toBe(
    "var(--illuminated-surface-bloom-opacity, 0.1)",
  );
  expect(movie.style.getPropertyValue("--surface-bloom-lights")).toContain(
    "ellipse 80px 24px",
  );
  expect(other.style.getPropertyValue("--surface-bloom-lights")).toBe("none");

  rerender(
    <>
      <IlluminatedSurface settings={{ intensity: 120 }} />
      <MoviePageSurface settings={{ bloom: 45 }} lights={movieLights}>
        Movie content
      </MoviePageSurface>
      <IlluminatedSurface />
    </>,
  );
  expect(header.style.getPropertyValue("--surface-setting-bloom")).toBe(
    "var(--illuminated-surface-bloom-opacity, 0.1)",
  );
  expect(movie.style.getPropertyValue("--surface-setting-bloom")).toBe("0.45");
});

test("supports independently replacing or removing a surface's light sources", () => {
  const { container } = render(
    <>
      <MoviePageSurface lights={[]}>No sources</MoviePageSurface>
      <MoviePageSurface
        lights={[
          { ...light, side: "right", position: 35 },
          { ...light, side: "bottom", position: 80, layered: false },
        ]}
      >
        Custom sources
      </MoviePageSurface>
      <MoviePageSurface>Default surface</MoviePageSurface>
    </>,
  );
  const [empty, custom, defaults] = Array.from(
    container.querySelectorAll<HTMLElement>('[aria-hidden="true"]'),
  );
  expect(empty.style.getPropertyValue("--surface-edge-lights")).toBe("none");
  expect(empty.style.getPropertyValue("--surface-star-core")).toBe("none");
  expect(custom.style.getPropertyValue("--surface-edge-lights")).toContain(
    "ellipse 4px 80px at 100% 35%",
  );
  expect(custom.style.getPropertyValue("--surface-edge-lights")).toContain(
    "ellipse 80px 4px at 80% 100%",
  );
  expect(custom.style.getPropertyValue("--surface-star-core")).not.toContain(
    "at 80%",
  );
  expect(defaults.style.getPropertyValue("--surface-edge-lights")).toBe("none");
});

test("renders no light-source gradients by default", () => {
  const { container } = render(<IlluminatedSurface />);
  const surface = container.firstElementChild as HTMLElement;

  for (const layer of [
    "edge-lights",
    "spill-lights",
    "bloom-lights",
    "star-aura",
    "star-spill",
    "star-bloom",
    "star-halo",
    "star-core",
    "star-peak",
  ]) {
    expect(surface.style.getPropertyValue(`--surface-${layer}`)).toBe("none");
  }
});

test("renders configured spotlights without adding a second material or edge", () => {
  const { container } = render(
    <IlluminatedSurface lights={[light]} spotlightsOnly />,
  );
  const surface = container.firstElementChild as HTMLElement;

  expect(surface.className.split(" ")).toContain(styles.spotlightsOnly);
  expect(surface.querySelector(`.${styles.material}`)).toBeNull();
  expect(surface.querySelector(`.${styles.volume}`)).toBeNull();
  expect(surface.querySelector(`.${styles.edge}`)).toBeNull();
  expect(surface.querySelector(`.${styles.starPeak}`)).not.toBeNull();
  expect(surface.style.getPropertyValue("--surface-star-core")).toContain(
    "var(--ts-blue)",
  );
});
