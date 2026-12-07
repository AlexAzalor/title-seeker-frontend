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

  return (
    <Link
      href={`/super-search/?${linkQueryParam}=${person.key}`}
      key={person.key}
      className={cn(
        "flex items-center justify-start gap-3",
        variant === "director-row" ? styles.directorRow : "flex-col",
      )}
    >
      <div
        title={tooltip}
        className={cn(
          "rounded-full",
          variant === "director-row" ? styles.directorPortrait : "size-18",
        )}
      >
        <Image
          src={`${avatarURL}/${type}/${person.avatar_url}`}
          alt={alt}
          className={cn(
            "rounded-full object-cover",
            variant === "director-row" ? "size-full" : "size-18",
          )}
          height={72}
          width={72}
        />
      </div>
      <div
        className={cn(
          variant === "director-row"
            ? styles.directorName
            : "w-[152px] text-center lg:w-auto",
        )}
      >
        <div className={variant === "director-row" ? "" : "text-xl font-bold"}>
          {person.full_name}
        </div>
        {isCharacter && (
          <span className="text-sm">{person.character_name}</span>
        )}
      </div>
    </Link>
  );
};
