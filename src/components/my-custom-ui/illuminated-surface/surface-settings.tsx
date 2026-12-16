"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { Slider } from "@/components/ui/slider";
import {
  DEFAULT_SURFACE_SETTINGS,
  SURFACE_LAYERS,
  surfaceSettingVariable,
  type SurfaceSetting,
} from "./surface-config";

export function SurfaceSettings() {
  const t = useTranslations("IlluminatedSurfaceSettings");
  const [values, setValues] = useState(DEFAULT_SURFACE_SETTINGS);

  useEffect(() => {
    for (const setting of Object.keys(
      DEFAULT_SURFACE_SETTINGS,
    ) as SurfaceSetting[]) {
      document.documentElement.style.setProperty(
        surfaceSettingVariable(setting),
        String(DEFAULT_SURFACE_SETTINGS[setting] / 100),
      );
    }

    return () => {
      for (const setting of Object.keys(
        DEFAULT_SURFACE_SETTINGS,
      ) as SurfaceSetting[]) {
        document.documentElement.style.removeProperty(
          surfaceSettingVariable(setting),
        );
      }
    };
  }, []);

  const renderSlider = (setting: SurfaceSetting) => {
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
              surfaceSettingVariable(setting),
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
        {SURFACE_LAYERS.map(renderSlider)}
      </div>
    </details>
  );
}
