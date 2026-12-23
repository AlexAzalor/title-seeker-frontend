import { memo, useMemo, useState, type ReactNode } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { checkIfAdmin } from "@/proxy";
import { Check, Info, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { TooltipWrapper } from "@/components/my-custom-ui/tooltip-wrapper";

export type ItemFields = {
  key: string;
  name: string;
  another_lang_name?: string;
  description?: string;
  parent_genre_key?: string;
  movie_count?: number;
};

type Props<Datum extends ItemFields> = {
  items: Datum[];
  onSelect: (item: Datum) => void;
  onOpenModal?: () => void;
  checkIconStyle: string[];
  emptyText?: string;
  onExclude?: (item: Datum) => void;
  excludedKeys?: string[];
  /**
   * Whether to show the movie count badge next to the item name.
   */
  showMovieCount?: boolean;
  /** Custom rows use the item key as the unique command value. */
  renderItem?: (item: Datum) => ReactNode;
  onSearchChange?: (value: string) => void;
  inputActions?: ReactNode;
  footer?: ReactNode;
};

const ItemsSelector = <Datum extends ItemFields>({
  items,
  onSelect,
  onOpenModal,
  checkIconStyle,
  emptyText,
  onExclude,
  excludedKeys,
  showMovieCount = true,
  renderItem,
  onSearchChange,
  inputActions,
  footer,
}: Props<Datum>) => {
  const session = useSession();
  const t = useTranslations("MenuItems");

  const isAdmin = checkIfAdmin(session.data?.user.role);

  // Keep rows stable while editing, even when the caller filters the item list.
  const [initialSelection] = useState(checkIconStyle);
  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      const aSelected = initialSelection.includes(a.key);
      const bSelected = initialSelection.includes(b.key);

      if (aSelected && !bSelected) return -1;
      if (!aSelected && bSelected) return 1;

      return 0;
    });
  }, [items, initialSelection]);

  return (
    <>
      <CommandInput
        placeholder={t("search")}
        onValueChange={onSearchChange}
        className="h-9"
      />
      {inputActions}
      <CommandList>
        <CommandEmpty>
          {emptyText ? (
            <span className="font-bold">{emptyText}</span>
          ) : (
            <>
              {t("notFound")}{" "}
              {/* after add, set value from this input to form's input */}
              {isAdmin && (
                <Button variant="link" onClick={onOpenModal}>
                  {t("addNew")}
                </Button>
              )}
            </>
          )}
        </CommandEmpty>

        <CommandGroup className="text-left">
          {/* need switch lang to search items */}
          {sortedItems.map((item) => {
            if (renderItem) {
              return (
                <CommandItem
                  key={item.key}
                  value={item.key}
                  onSelect={() => onSelect(item)}
                >
                  {renderItem(item)}
                </CommandItem>
              );
            }
            const value = item.another_lang_name
              ? item.name + " " + item.another_lang_name
              : item.name;

            return (
              <CommandItem
                key={item.key}
                value={value}
                onSelect={() => onSelect(item)}
                className={cn(
                  "w-full cursor-pointer",
                  excludedKeys?.includes(item.key) &&
                    "pointer-events-none opacity-50",
                )}
              >
                <p>
                  {item.name}{" "}
                  {showMovieCount && (
                    <span className="inline-flex items-center rounded-full border border-red-500/20 bg-red-500/10 px-2 py-0.5 text-base font-semibold text-red-700">
                      {item.movie_count ?? 0}
                    </span>
                  )}
                </p>

                {!!item.description && (
                  <TooltipWrapper content={item.description}>
                    <Info className="ml-2" />
                  </TooltipWrapper>
                )}

                <Check
                  className={cn(
                    "ml-auto",
                    checkIconStyle.find((key) => key === item.key)
                      ? "opacity-100"
                      : "opacity-0",
                  )}
                />

                {onExclude && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      onExclude(item);
                    }}
                    className={cn(
                      "rounded-sm p-2 transition-colors",
                      excludedKeys?.includes(item.key)
                        ? "pointer-events-auto bg-red-500/10 text-red-500 hover:scale-110"
                        : "text-muted-foreground/40 hover:bg-red-500/10 hover:text-red-500",
                    )}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </CommandItem>
            );
          })}
        </CommandGroup>
        {footer}
      </CommandList>
    </>
  );
};

const ItemsSelectorMemo = memo(ItemsSelector) as typeof ItemsSelector;

export { ItemsSelectorMemo as ItemsSelector };
