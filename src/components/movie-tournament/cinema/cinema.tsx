import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Entrance } from "./entrance/entrance";
import styles from "./cinema.module.css";

export function Cinema({ children }: { children: React.ReactNode }) {
  const t = useTranslations();
  return (
    <div className={styles.cinema}>
      <Entrance>
        <nav className={styles.navigation}>
          <Link href="/" aria-label={t("HomePage.title")}>
            <ArrowLeft aria-hidden />
            <span>{t("HomePage.title")}</span>
          </Link>
          <SidebarTrigger aria-label={t("MovieTournament.menu")} />
        </nav>
        {children}
      </Entrance>
    </div>
  );
}
