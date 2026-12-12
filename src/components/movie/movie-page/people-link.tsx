import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn, formatDate } from "@/lib/utils";
import type { MovieActorOut, MoviePersonOut } from "@/orval_api/model";
import styles from "./people-link.module.css";

type Props = {
  person: MovieActorOut | MoviePersonOut;
  linkQueryParam: string;
  type: "actors" | "directors";
  avatarURL: string;
  variant?: "director-row";
};

export const PersonLink = ({
  linkQueryParam,
  person,
  type,
  avatarURL,
  variant,
}: Props) => {
  const t = useTranslations("Form.personFields");

  const age = person.age + ` ${t("age")}`;
  const bornData = `${t("born")}: ` + formatDate(person.born);
  const dead = person.died ? `${t("died")}: ${formatDate(person.died)}` : "";

  const tooltip = `${age}\n${bornData}\n${person.born_location}\n${dead}`;
  const alt = `${type === "actors" ? "Actor" : "Director"} Avatar`;

  const isCharacter = type === "actors" && "character_name" in person;
  const isDirectorRow = variant === "director-row";

  return (
    <Link
      href={`/super-search/?${linkQueryParam}=${person.key}`}
      className={cn(
        isDirectorRow
          ? cn("flex items-center justify-start gap-3", styles.directorRow)
          : "ts-actor-crystal-card",
      )}
    >
      {/* Avatar */}
      <div
        title={tooltip}
        className={cn(
          isDirectorRow
            ? cn("rounded-full", styles.directorPortrait)
            : "ts-actor-crystal-avatar",
        )}
      >
        <Image
          src={`${avatarURL}/${type}/${person.avatar_url}`}
          alt={alt}
          className={cn(
            isDirectorRow
              ? "size-full rounded-full object-cover"
              : "ts-actor-crystal-avatar-image",
          )}
          height={72}
          width={72}
        />
      </div>

      {/* Crystal nameplate */}
      <div
        className={cn(
          isDirectorRow ? styles.directorName : "ts-surface-crystal-actor",
        )}
      >
        <div className={cn(!isDirectorRow && "ts-actor-crystal-name")}>
          {person.full_name}
        </div>

        {isCharacter && (
          <span
            className={cn(isDirectorRow ? "text-sm" : "ts-actor-crystal-role")}
          >
            {person.character_name}
          </span>
        )}
      </div>
    </Link>
  );
};
