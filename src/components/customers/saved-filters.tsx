"use client";

import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export type SavedFilter = {
  id: string;
  name: string;
};

type SavedFiltersProps = {
  savedFilters: SavedFilter[];
  activeFilterId: string | null;

  onSelectFilter: (
    filter: SavedFilter
  ) => void;

  onSaveFilter: () => void;

  onDeleteFilter: (
    filterId: string
  ) => void;
};

export default function SavedFilters({
  savedFilters,
  activeFilterId,
  onSelectFilter,
  onSaveFilter,
  onDeleteFilter,
}: SavedFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* TITLE */}

      <span className="text-sm font-medium text-slate-600">
        Saved Views:
      </span>

      {/* SAVED FILTER BUTTONS */}

      {savedFilters.map((filter) => {
        const isActive =
          activeFilterId === filter.id;

        return (
          <Badge
            key={filter.id}
            variant={
              isActive
                ? "default"
                : "secondary"
            }
            className="flex items-center gap-1 px-2 py-1"
          >
            {/* SELECT FILTER */}

            <button
              type="button"
              onClick={() =>
                onSelectFilter(filter)
              }
              className="cursor-pointer"
            >
              {filter.name}
            </button>

            {/* DELETE FILTER */}

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();

                onDeleteFilter(
                  filter.id
                );
              }}
              className="ml-1 cursor-pointer opacity-60 transition hover:opacity-100"
              aria-label={`Delete ${filter.name}`}
            >
              <X size={13} />
            </button>
          </Badge>
        );
      })}

      {/* SAVE CURRENT FILTER */}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onSaveFilter}
      >
        <Plus size={14} />

        Save View
      </Button>
    </div>
  );
}