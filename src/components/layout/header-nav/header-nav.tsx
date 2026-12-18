"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { CrystalFacets } from "@/components/my-custom-ui/crystal-facets/crystal-facets";
import styles from "./header-nav.module.css";

type Props = {
  items: { key: string; label: string }[];
};

export const HeaderNav = ({ items }: Props) => {
  const pathname = usePathname();
  const activeIndex = items.findIndex(
    ({ key }) => pathname === `/${key}` || pathname.startsWith(`/${key}/`),
  );

  return (
    <nav
      aria-label="main-navigation"
      className={`${styles.rail} hidden xl:block`}
    >
      <div className={styles.track}>
        <ul className="grid auto-cols-fr grid-flow-col">
          {items.map(({ key, label }, index) => (
            <li key={key}>
              <Link
                href={`/${key}`}
                aria-current={index === activeIndex ? "page" : undefined}
                className={styles.segment}
              >
                <span>{label}</span>
              </Link>
            </li>
          ))}
        </ul>
        {activeIndex >= 0 && (
          <div
            aria-hidden="true"
            className={styles.insert}
            style={{
              width: `${100 / items.length}%`,
              transform: `translateX(${100 * activeIndex}%)`,
            }}
          >
            <div className={styles.crystal}>
              <CrystalFacets />
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
