import { CircleHelp, Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";

import styles from "./footer/footer.module.css";

const heading = "text-xl/8 font-bold text-blue-700 dark:text-blue-400";
const link =
  "inline-flex max-w-full items-center gap-3 transition-colors hover:text-blue-700 dark:hover:text-blue-300";

export const Footer = () => {
  const t = useTranslations("HomePage.footer");
  const helpCenter = useTranslations("MenuItems.helpCenter");

  return (
    <footer
      className={`${styles.surface} relative isolate overflow-hidden bg-slate-50 text-indigo-400/10 max-xl:before:-translate-x-1/2 max-xl:before:-translate-y-6 max-xl:after:translate-x-1/2 max-xl:after:translate-y-4 dark:bg-[#11192e] dark:text-indigo-400/15`}
    >
      <div className="mx-auto max-w-6xl px-5 py-8 text-lg/6 text-slate-800 sm:px-8 xl:px-4 dark:text-slate-200">
        <div className="grid gap-y-6 sm:grid-cols-2 lg:grid-cols-[37fr_36fr_27fr] lg:divide-x lg:divide-slate-400/35">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1 lg:py-2 lg:pr-8">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                Title Seeker
              </p>
              <span className="rounded-full border border-slate-400/80 px-3.5 py-0.5 text-sm">
                {t("version", {
                  version: process.env.NEXT_PUBLIC_APP_VERSION ?? "",
                })}
              </span>
            </div>
            <p>{t("shortText")}</p>
          </div>

          <div className="space-y-3 lg:px-8 lg:py-2 xl:pl-14">
            <h2 className={heading}>{t("contact")}</h2>
            <a href="mailto:yablunovsky.a@gmail.com" className={link}>
              <Mail aria-hidden="true" strokeWidth={1.5} className="shrink-0" />
              <span className="wrap-anywhere">yablunovsky.a@gmail.com</span>
            </a>
          </div>

          <div className="space-y-3 sm:pl-8 lg:py-2 xl:pl-15">
            <h2 className={heading}>{t("support")}</h2>
            <Link href="/help-center" className={link}>
              <CircleHelp
                aria-hidden="true"
                strokeWidth={1.5}
                className="shrink-0"
              />
              <span>{helpCenter("label")}</span>
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-slate-400/75 pt-4 text-center text-base text-slate-600 sm:flex-row dark:text-slate-300">
          <p>{t("copyright", { year: new Date().getFullYear() })}</p>
          <Link href="/privacy-policy" className={link}>
            {t("privacyPolicy")}
          </Link>
        </div>
      </div>
    </footer>
  );
};
