import { SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogTrigger } from "@/components/ui/dialog";
import { ElectricRim } from "./electric-rim";
import styles from "./search-button.module.css";

export function SearchButton({ label }: { label: string }) {
  return (
    <DialogTrigger asChild>
      <Button variant="ghost" aria-label={label} className={styles.button}>
        <ElectricRim />
        <SearchIcon
          aria-hidden="true"
          className={styles.icon}
          strokeWidth={2.4}
        />
        <span className={styles.label}>{label}</span>
      </Button>
    </DialogTrigger>
  );
}
