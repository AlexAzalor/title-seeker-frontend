import { ArrowUpRight, Film } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { DialogClose } from "@/components/ui/dialog";
import styles from "./search.module.css";

export function SearchSuggestions() {
  const t = useTranslations();

  return (
    <>
      <h3 className={styles.heading}>{t("Search.suggestions")}</h3>
      <DialogClose asChild>
        <Link
          href="/movies"
          prefetch={false}
          className={`ts-focus-ring ${styles.card}`}
        >
          <Film />
          {t("HomePage.navigation.movies")}
          <ArrowUpRight className="ml-auto" />
        </Link>
      </DialogClose>
    </>
  );
}
