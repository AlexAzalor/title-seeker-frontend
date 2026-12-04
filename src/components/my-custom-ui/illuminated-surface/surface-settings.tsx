"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { Slider } from "@/components/ui/slider";

const LAYERS = ["aura", "spill", "bloom", "halo", "core", "peak"] as const;
type Layer = (typeof LAYERS)[number];
type Setting = Layer | "intensity";

const INITIAL_VALUES: Record<Setting, number> = {
  intensity: 150,
  aura: 100,
  spill: 100,
  bloom: 10,
  halo: 100,
  core: 100,
  peak: 100,
};

function cssVariable(setting: Setting) {
  return setting === "intensity"
    ? "--illuminated-surface-brightness"
    : `--illuminated-surface-${setting}-opacity`;
}

export function SurfaceSettings() {
  const t = useTranslations("IlluminatedSurfaceSettings");
  const [values, setValues] = useState(INITIAL_VALUES);

  useEffect(() => {
    for (const setting of Object.keys(INITIAL_VALUES) as Setting[]) {
      document.documentElement.style.setProperty(
        cssVariable(setting),
        String(INITIAL_VALUES[setting] / 100),
      );
    }

    return () => {
      for (const setting of Object.keys(INITIAL_VALUES) as Setting[]) {
        document.documentElement.style.removeProperty(cssVariable(setting));
      }
    };
  }, []);

  const renderSlider = (setting: Setting) => {
    const label = t(setting);
    const max = setting === "intensity" ? 200 : 100;

    return (
      <div className="space-y-1.5" key={setting}>
        <div className="flex items-center justify-between gap-3 text-xs">
          <span>{label}</span>
          <span className="text-ts-fg-muted">{values[setting]}%</span>
        </div>
        <Slider
          aria-label={label}
          min={0}
          max={max}
          step={1}
          value={[values[setting]]}
          onValueChange={([value]) => {
            setValues((current) => ({ ...current, [setting]: value }));
            document.documentElement.style.setProperty(
              cssVariable(setting),
              String(value / 100),
            );
          }}
        />
      </div>
    );
  };

  return (
    <details className="border-ts-border bg-ts-surface/90 text-ts-fg mx-3 mb-4 rounded-lg border p-3 sm:mx-6">
      <summary className="cursor-pointer text-sm font-medium">
        {t("title")}
      </summary>
      <div className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
        {renderSlider("intensity")}
        {LAYERS.map(renderSlider)}
      </div>
    </details>
  );
}
