import Image from "next/image";
import Link from "next/link";
import { DialogClose } from "@/components/ui/dialog";
import { type SearchResult, SearchType } from "@/orval_api/model";
import styles from "./search.module.css";

type Props = {
  posterURL: string;
  items: SearchResult[];
  title: string;
  onChoose: (item: SearchResult) => void;
};

const filters = {
  [SearchType.actors]: "actor",
  [SearchType.directors]: "director",
  [SearchType.characters]: "character",
};

/**
 * Titles open directly. People and characters open the matching movie filter.
 * @example getSearchTypeUrl("actors", "john") // "/super-search?page=1&actor=john"
 */
function getSearchTypeUrl(type: SearchType, key: string) {
  if (
    type === SearchType.actors ||
    type === SearchType.directors ||
    type === SearchType.characters
  ) {
    const params = new URLSearchParams({ page: "1", [filters[type]]: key });
    return `/super-search?${params}`;
  }
  return `/${type}/${encodeURIComponent(key)}`;
}

export function SearchItemList({ posterURL, items, title, onChoose }: Props) {
  return (
    <>
      <h3 className={styles.heading}>{title}</h3>
      {items.map((item) => {
        const movie = item.type === SearchType.movies;
        const folder = movie ? "posters" : item.type;
        const image = item.type !== SearchType.characters && item.image;
        // Some movie names include the translated title in parentheses.
        const alternate = movie && item.name.match(/^(.+?)\s+(\(.+\))$/);

        return (
          <DialogClose key={`${item.type}-${item.key}`} asChild>
            <Link
              prefetch={false}
              href={getSearchTypeUrl(item.type, item.key)}
              className={`ts-focus-ring ${styles.card}`}
              onClick={() => onChoose(item)}
            >
              {image && (
                <Image
                  src={`${posterURL}/${folder}/${image}`}
                  alt=""
                  height={movie ? 144 : 108}
                  width={108}
                  className={movie ? styles.poster : styles.portrait}
                />
              )}
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <p className="text-[1.18em] leading-tight font-bold">
                  {alternate ? alternate[1] : item.name}
                </p>
                {alternate && <p>{alternate[2]}</p>}
                {item.extra_info && (
                  <p className="text-ts-fg-secondary mt-1 text-[0.95em] whitespace-pre-line">
                    {item.extra_info}
                  </p>
                )}
              </div>
            </Link>
          </DialogClose>
        );
      })}
    </>
  );
}
