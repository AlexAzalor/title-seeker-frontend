"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { cn } from "@/lib/utils";

const MAX_LENGTH = 256;

type Props = {
  text: string;
  maxLength?: number;
  className?: string;
};

export const MovieDescription = ({
  text,
  maxLength = MAX_LENGTH,
  className,
}: Props) => {
  const t = useTranslations("Other");

  const [isExpanded, setIsExpanded] = useState(false);
  const toggleExpand = () => setIsExpanded(!isExpanded);

  return (
    <>
      {text.length < maxLength ? (
        <p className={cn("sm:max-w-166", className)}>{text}</p>
      ) : (
        <p className={cn("sm:max-w-166", className)}>
          {isExpanded ? text : `${text.slice(0, maxLength)}...`}

          {text.length > maxLength && (
            <button
              onClick={toggleExpand}
              className="text-form-ui-blue ml-1 inline cursor-pointer font-semibold hover:underline"
            >
              {isExpanded ? t("less") : t("more")}
            </button>
          )}
        </p>
      )}
    </>
  );
};
