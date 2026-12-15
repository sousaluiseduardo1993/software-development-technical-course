import { useMemo, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

type ListSorter<TItem> = (left: TItem, right: TItem) => number;

type UseListFilterControllerOptions<TItem> = {
  items?: TItem[];
  initialSearch?: string;
  initialSortBy?: string;
  buildSearchText?: (item: TItem) => string;
  sorters?: Record<string, ListSorter<TItem>>;
  defaultSorter?: string;
};

type UseListFilterControllerResult<TItem> = {
  search: string;
  setSearch: Dispatch<SetStateAction<string>>;
  sortBy: string;
  setSortBy: Dispatch<SetStateAction<string>>;
  filteredItems: TItem[];
};

export function useListFilterController<TItem>({
  items = [],
  initialSearch = "",
  initialSortBy = "",
  buildSearchText,
  sorters = {},
  defaultSorter = "",
}: UseListFilterControllerOptions<TItem> = {}): UseListFilterControllerResult<TItem> {
  const [search, setSearch] = useState(initialSearch);
  const [sortBy, setSortBy] = useState(initialSortBy || defaultSorter);

  const filteredItems = useMemo(() => {
    const term = String(search || "")
      .trim()
      .toLowerCase();

    const searchableItems = term
      ? items.filter((item) => {
          const label = String(buildSearchText?.(item) || "").toLowerCase();
          return label.includes(term);
        })
      : items;

    const sorted = [...searchableItems];
    const sorter = sorters[sortBy] || sorters[defaultSorter];
    if (typeof sorter === "function") {
      sorted.sort(sorter);
    }

    return sorted;
  }, [buildSearchText, defaultSorter, items, search, sortBy, sorters]);

  return {
    search,
    setSearch,
    sortBy,
    setSortBy,
    filteredItems,
  };
}
