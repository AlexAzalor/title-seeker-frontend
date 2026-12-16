"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Check, Copy, Edit } from "lucide-react";
import { TelegramIcon } from "@/lib/portfolio/tech-icons";
import { AuditLogDrawer } from "@/components/audit-log/audit-log-drawer";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  MovieEditMenu,
  type MovieEditData,
} from "@/components/movie/movie-page/edit/movie-edit-menu";

const actionClassName =
  "ts-border-strong text-ts-fg-secondary backdrop-blur-sm [--ts-raised-from:var(--ts-glass-from)] [--ts-raised-to:var(--ts-glass-to)] hover:ts-edge-illuminated hover:ts-glow-cyan hover:text-ts-fg [&_svg]:size-5";

export const ShareLinkButtons = ({
  movieKey,
  movieTitle,
  createdAt,
  updatedAt,
  posterUrl,
  avatarUrl,
  isAdmin,
  movieData,
}: {
  movieKey: string;
  movieTitle: string;
  createdAt?: string;
  updatedAt?: string;
  posterUrl: string;
  avatarUrl: string;
  isAdmin: boolean;
  movieData: MovieEditData;
}) => {
  const pathname = usePathname();
  const t = useTranslations("Form.movieEdit");
  const shareT = useTranslations("MovieParts.share");
  const [copied, setCopied] = useState(false);
  const url = window.location.origin + pathname;

  // Content: &text=${encodeURIComponent("Check this out!")}
  const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  return (
    <div className="fixed bottom-2 left-2 z-50 flex flex-col gap-2 md:static md:z-auto md:flex-row md:items-center">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={shareT("copy")}
        title={shareT("copy")}
        onClick={handleCopy}
        className={actionClassName}
      >
        {copied ? <Check className="text-ts-success" /> : <Copy />}
      </Button>

      <Button asChild variant="outline" size="icon" className={actionClassName}>
        <a
          aria-label={shareT("telegram")}
          title={shareT("telegram")}
          href={telegramShareUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <TelegramIcon />
        </a>
      </Button>

      <AuditLogDrawer
        entityType="movie"
        entityId={movieKey}
        movieTitle={movieTitle}
        createdAt={createdAt}
        updatedAt={updatedAt}
        posterUrl={posterUrl}
        avatarUrl={avatarUrl}
        className={buttonVariants({
          variant: "outline",
          size: "icon",
          className: actionClassName,
        })}
      />

      {isAdmin && (
        <MovieEditMenu
          movieKey={movieKey}
          movieData={movieData}
          movieTitle={movieTitle}
          posterUrl={posterUrl}
        >
          <Button
            variant="outline"
            size="icon"
            aria-label={t("menu")}
            title={t("menu")}
            className={actionClassName}
          >
            <Edit />
          </Button>
        </MovieEditMenu>
      )}
    </div>
  );
};
