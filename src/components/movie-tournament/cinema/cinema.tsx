"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Entrance } from "./entrance/entrance";
import { ExitSign } from "./exit-sign/exit-sign";
import styles from "./cinema.module.css";

const EXIT_MS = 1750;

export function Cinema({ children }: { children: React.ReactNode }) {
  const t = useTranslations("MovieTournament");
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => router.push("/"), EXIT_MS);
    return () => clearTimeout(timer);
  }, [leaving, router]);

  return (
    <div className={styles.cinema}>
      <Entrance exitDuration={leaving ? EXIT_MS : undefined}>
        <nav className={styles.navigation}>
          <ExitSign onExit={() => setLeaving(true)} />
          <SidebarTrigger aria-label={t("menu")} />
        </nav>
        {children}
      </Entrance>
    </div>
  );
}
