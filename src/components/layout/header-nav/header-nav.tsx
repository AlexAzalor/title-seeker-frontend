"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  items: { key: string; label: string }[];
};

export const HeaderNav = ({ items }: Props) => {
  const pathname = usePathname();

  return (
    <nav aria-label="main-navigation" className="hidden items-center 2xl:flex">
      <ul className="flex items-center gap-6">
        {items.map(({ key, label }) => {
          const href = `/${key}`;
          const isActive = pathname === href || pathname.startsWith(`${href}/`);

          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className="ts-nav-link text-sm font-medium"
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
