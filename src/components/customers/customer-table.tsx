"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import {
  arrayMove,
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  GripVertical,
  MoreHorizontal,
  Pencil,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";

import type { Customer } from "@/types/customer";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import SavedFilters, {
  type SavedFilter,
} from "@/components/customers/saved-filters";

/* =========================================
   TYPES
========================================= */

type SortField =
  | "name"
  | "email"
  | "phone"
  | "company"
  | "status"
  | "lastContactDate";

type SortDirection = "asc" | "desc";

type ColumnId = SortField;

type CustomerColumn = {
  id: ColumnId;
  label: string;
};

type Filters = {
  statuses: string[];
  companies: string[];
  email: string;
  phone: string;
  dateFrom: string;
  dateTo: string;
};

type SavedFilterView = SavedFilter & {
  filters: Filters;
};

type CustomerTableProps = {
  customers: Customer[];

  onEditCustomer: (
    customer: Customer
  ) => void;

  onDeleteCustomer: (
    customer: Customer
  ) => void;
};

/* =========================================
   CONSTANTS
========================================= */

const ITEMS_PER_PAGE = 5;

const COLUMN_STORAGE_KEY =
  "crm-column-order";

const FILTER_STORAGE_KEY =
  "crm-saved-filter-views";

const DEFAULT_COLUMNS: CustomerColumn[] = [
  {
    id: "name",
    label: "Name",
  },
  {
    id: "email",
    label: "Email",
  },
  {
    id: "phone",
    label: "Phone",
  },
  {
    id: "company",
    label: "Company",
  },
  {
    id: "status",
    label: "Status",
  },
  {
    id: "lastContactDate",
    label: "Last Contact",
  },
];

const initialFilters: Filters = {
  statuses: [],
  companies: [],
  email: "",
  phone: "",
  dateFrom: "",
  dateTo: "",
};

/* =========================================
   HELPERS
========================================= */

function formatDate(date: string) {
  const [year, month, day] =
    date.split("-");

  return `${day}/${month}/${year}`;
}

/* =========================================
   SORTABLE HEADER
========================================= */

type SortableHeaderProps = {
  column: CustomerColumn;

  sortField: SortField;

  sortDirection: SortDirection;

  onSort: (
    field: SortField
  ) => void;
};

function SortableHeader({
  column,
  sortField,
  sortDirection,
  onSort,
}: SortableHeaderProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
  });

  const style = {
    transform:
      CSS.Transform.toString(
        transform
      ),

    transition,

    opacity:
      isDragging
        ? 0.5
        : 1,

    position:
      "relative" as const,

    zIndex:
      isDragging
        ? 10
        : undefined,
  };

  function getSortIcon() {
    if (
      sortField !== column.id
    ) {
      return (
        <ArrowUpDown
          size={14}
          className="text-slate-400"
        />
      );
    }

    if (
      sortDirection === "asc"
    ) {
      return (
        <ArrowUp size={14} />
      );
    }

    return (
      <ArrowDown size={14} />
    );
  }

  return (
    <TableHead
      ref={setNodeRef}
      style={style}
      className="whitespace-nowrap"
    >
      <div className="flex items-center gap-1">
        {/* DRAG HANDLE */}

        <button
          type="button"
          {...attributes}
          {...listeners}
          className="flex h-8 w-7 cursor-grab items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 active:cursor-grabbing"
          aria-label={`Drag ${column.label} column`}
        >
          <GripVertical
            size={16}
          />
        </button>

        {/* SORT BUTTON */}

        <Button
          variant="ghost"
          className="gap-1 px-2"
          onClick={() =>
            onSort(column.id)
          }
        >
          {column.label}

          {getSortIcon()}
        </Button>
      </div>
    </TableHead>
  );
}

/* =========================================
   CUSTOMER TABLE
========================================= */

export default function CustomerTable({
  customers,
  onEditCustomer,
  onDeleteCustomer,
}: CustomerTableProps) {
  /* =======================================
     SEARCH
  ======================================= */

  const [
    searchTerm,
    setSearchTerm,
  ] = useState("");

  /* =======================================
     SORT
  ======================================= */

  const [
    sortField,
    setSortField,
  ] =
    useState<SortField>("name");

  const [
    sortDirection,
    setSortDirection,
  ] =
    useState<SortDirection>("asc");

  /* =======================================
     PAGINATION
  ======================================= */

  const [
    currentPage,
    setCurrentPage,
  ] = useState(1);

  /* =======================================
     FILTERS
  ======================================= */

  const [
    filters,
    setFilters,
  ] =
    useState<Filters>(
      initialFilters
    );

  /* =======================================
     COLUMN ORDER
  ======================================= */

  const [
    columns,
    setColumns,
  ] =
    useState<CustomerColumn[]>(
      DEFAULT_COLUMNS
    );

  const [
    columnsLoaded,
    setColumnsLoaded,
  ] = useState(false);

  /* =======================================
     SAVED FILTER VIEWS
  ======================================= */

  const [
    savedFilters,
    setSavedFilters,
  ] = useState<
    SavedFilterView[]
  >([]);

  const [
    activeFilterId,
    setActiveFilterId,
  ] =
    useState<
      string | null
    >(null);

  const [
    savedFiltersLoaded,
    setSavedFiltersLoaded,
  ] =
    useState(false);

  /* =======================================
     DND SENSORS
  ======================================= */

  const sensors =
    useSensors(
      useSensor(
        PointerSensor,
        {
          activationConstraint:
            {
              distance: 5,
            },
        }
      ),

      useSensor(
        KeyboardSensor,
        {
          coordinateGetter:
            sortableKeyboardCoordinates,
        }
      )
    );

  /* =======================================
     LOAD SAVED FILTER VIEWS
  ======================================= */

  useEffect(() => {
    try {
      const storedViews =
        localStorage.getItem(
          FILTER_STORAGE_KEY
        );

      if (storedViews) {
        const parsedViews =
          JSON.parse(
            storedViews
          ) as SavedFilterView[];

        setSavedFilters(
          parsedViews
        );
      }
    } catch (error) {
      console.error(
        "Failed to load saved views:",
        error
      );
    } finally {
      setSavedFiltersLoaded(
        true
      );
    }
  }, []);

  /* =======================================
     SAVE FILTER VIEWS
  ======================================= */

  useEffect(() => {
    if (
      !savedFiltersLoaded
    ) {
      return;
    }

    try {
      localStorage.setItem(
        FILTER_STORAGE_KEY,
        JSON.stringify(
          savedFilters
        )
      );
    } catch (error) {
      console.error(
        "Failed to save views:",
        error
      );
    }
  }, [
    savedFilters,
    savedFiltersLoaded,
  ]);

  /* =======================================
     LOAD COLUMN ORDER
  ======================================= */

  useEffect(() => {
    try {
      const storedColumns =
        localStorage.getItem(
          COLUMN_STORAGE_KEY
        );

      if (
        !storedColumns
      ) {
        return;
      }

      const storedIds =
        JSON.parse(
          storedColumns
        ) as ColumnId[];

      const validIds =
        DEFAULT_COLUMNS.map(
          (column) =>
            column.id
        );

      const isValid =
        storedIds.length ===
          validIds.length &&
        storedIds.every(
          (id) =>
            validIds.includes(
              id
            )
        );

      if (!isValid) {
        return;
      }

      const restoredColumns =
        storedIds
          .map((id) =>
            DEFAULT_COLUMNS.find(
              (column) =>
                column.id ===
                id
            )
          )
          .filter(
            (
              column
            ): column is CustomerColumn =>
              Boolean(
                column
              )
          );

      setColumns(
        restoredColumns
      );
    } catch (error) {
      console.error(
        "Failed to load column order:",
        error
      );
    } finally {
      setColumnsLoaded(true);
    }
  }, []);

  /* =======================================
     SAVE COLUMN ORDER
  ======================================= */

  useEffect(() => {
    if (!columnsLoaded) {
      return;
    }

    try {
      const columnIds =
        columns.map(
          (column) =>
            column.id
        );

      localStorage.setItem(
        COLUMN_STORAGE_KEY,
        JSON.stringify(
          columnIds
        )
      );
    } catch (error) {
      console.error(
        "Failed to save column order:",
        error
      );
    }
  }, [
    columns,
    columnsLoaded,
  ]);

  /* =======================================
     AVAILABLE STATUS
  ======================================= */

  const availableStatuses =
    useMemo(() => {
      return Array.from(
        new Set(
          customers.map(
            (customer) =>
              customer.status
          )
        )
      );
    }, [customers]);

  /* =======================================
     AVAILABLE COMPANIES
  ======================================= */

  const availableCompanies =
    useMemo(() => {
      return Array.from(
        new Set(
          customers.map(
            (customer) =>
              customer.company
          )
        )
      ).sort();
    }, [customers]);

  /* =======================================
     ACTIVE FILTER COUNT
  ======================================= */

  const activeFilterCount =
    useMemo(() => {
      let count = 0;

      if (
        filters.statuses
          .length > 0
      ) {
        count++;
      }

      if (
        filters.companies
          .length > 0
      ) {
        count++;
      }

      if (
        filters.email.trim()
      ) {
        count++;
      }

      if (
        filters.phone.trim()
      ) {
        count++;
      }

      if (
        filters.dateFrom
      ) {
        count++;
      }

      if (
        filters.dateTo
      ) {
        count++;
      }

      return count;
    }, [filters]);

  /* =======================================
     FILTER CUSTOMERS
  ======================================= */

  const filteredCustomers =
    useMemo(() => {
      const search =
        searchTerm
          .toLowerCase()
          .trim();

      return customers.filter(
        (customer) => {
          const matchesSearch =
            !search ||
            customer.name
              .toLowerCase()
              .includes(
                search
              ) ||
            customer.email
              .toLowerCase()
              .includes(
                search
              ) ||
            customer.phone
              .toLowerCase()
              .includes(
                search
              ) ||
            customer.company
              .toLowerCase()
              .includes(
                search
              ) ||
            customer.status
              .toLowerCase()
              .includes(
                search
              );

          const matchesStatus =
            filters.statuses
              .length ===
              0 ||
            filters.statuses.includes(
              customer.status
            );

          const matchesCompany =
            filters.companies
              .length ===
              0 ||
            filters.companies.includes(
              customer.company
            );

          const matchesEmail =
            !filters.email.trim() ||
            customer.email
              .toLowerCase()
              .includes(
                filters.email
                  .toLowerCase()
                  .trim()
              );

          const matchesPhone =
            !filters.phone.trim() ||
            customer.phone
              .toLowerCase()
              .includes(
                filters.phone
                  .toLowerCase()
                  .trim()
              );

          const matchesDateFrom =
            !filters.dateFrom ||
            customer.lastContactDate >=
              filters.dateFrom;

          const matchesDateTo =
            !filters.dateTo ||
            customer.lastContactDate <=
              filters.dateTo;

          return (
            matchesSearch &&
            matchesStatus &&
            matchesCompany &&
            matchesEmail &&
            matchesPhone &&
            matchesDateFrom &&
            matchesDateTo
          );
        }
      );
    }, [
      customers,
      searchTerm,
      filters,
    ]);

  /* =======================================
     SORT CUSTOMERS
  ======================================= */

  const sortedCustomers =
    useMemo(() => {
      return [
        ...filteredCustomers,
      ].sort((a, b) => {
        const aValue =
          a[
            sortField
          ].toLowerCase();

        const bValue =
          b[
            sortField
          ].toLowerCase();

        if (
          aValue < bValue
        ) {
          return sortDirection ===
            "asc"
            ? -1
            : 1;
        }

        if (
          aValue > bValue
        ) {
          return sortDirection ===
            "asc"
            ? 1
            : -1;
        }

        return 0;
      });
    }, [
      filteredCustomers,
      sortField,
      sortDirection,
    ]);

  /* =======================================
     PAGINATION
  ======================================= */

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        sortedCustomers.length /
          ITEMS_PER_PAGE
      )
    );

  const safeCurrentPage =
    Math.min(
      currentPage,
      totalPages
    );

  const paginatedCustomers =
    useMemo(() => {
      const startIndex =
        (safeCurrentPage -
          1) *
        ITEMS_PER_PAGE;

      return sortedCustomers.slice(
        startIndex,
        startIndex +
          ITEMS_PER_PAGE
      );
    }, [
      sortedCustomers,
      safeCurrentPage,
    ]);

  /* =======================================
     SEARCH
  ======================================= */

  function handleSearch(
    value: string
  ) {
    setSearchTerm(value);
    setCurrentPage(1);
  }

  /* =======================================
     SORT
  ======================================= */

  function handleSort(
    field: SortField
  ) {
    setCurrentPage(1);

    if (
      sortField === field
    ) {
      setSortDirection(
        (current) =>
          current ===
          "asc"
            ? "desc"
            : "asc"
      );

      return;
    }

    setSortField(field);

    setSortDirection(
      "asc"
    );
  }

  /* =======================================
     DRAG END
  ======================================= */

  function handleDragEnd(
    event: DragEndEvent
  ) {
    const {
      active,
      over,
    } = event;

    if (
      !over ||
      active.id === over.id
    ) {
      return;
    }

    setColumns(
      (currentColumns) => {
        const oldIndex =
          currentColumns.findIndex(
            (column) =>
              column.id ===
              active.id
          );

        const newIndex =
          currentColumns.findIndex(
            (column) =>
              column.id ===
              over.id
          );

        if (
          oldIndex === -1 ||
          newIndex === -1
        ) {
          return currentColumns;
        }

        return arrayMove(
          currentColumns,
          oldIndex,
          newIndex
        );
      }
    );
  }

  /* =======================================
     STATUS FILTER
  ======================================= */

  function toggleStatus(
    status: string
  ) {
    setFilters(
      (current) => {
        const exists =
          current.statuses.includes(
            status
          );

        return {
          ...current,

          statuses:
            exists
              ? current.statuses.filter(
                  (item) =>
                    item !==
                    status
                )
              : [
                  ...current.statuses,
                  status,
                ],
        };
      }
    );

    setCurrentPage(1);
    setActiveFilterId(
      null
    );
  }

  /* =======================================
     COMPANY FILTER
  ======================================= */

  function toggleCompany(
    company: string
  ) {
    setFilters(
      (current) => {
        const exists =
          current.companies.includes(
            company
          );

        return {
          ...current,

          companies:
            exists
              ? current.companies.filter(
                  (item) =>
                    item !==
                    company
                )
              : [
                  ...current.companies,
                  company,
                ],
        };
      }
    );

    setCurrentPage(1);
    setActiveFilterId(
      null
    );
  }

  /* =======================================
     CLEAR FILTERS
  ======================================= */

  function clearFilters() {
    setFilters(
      initialFilters
    );

    setActiveFilterId(
      null
    );

    setCurrentPage(1);
  }

  /* =======================================
     SAVE FILTER VIEW
  ======================================= */

  function handleSaveFilter() {
    if (
      activeFilterCount === 0
    ) {
      alert(
        "Apply at least one filter before saving a view."
      );

      return;
    }

    const viewName =
      window.prompt(
        "Enter a name for this filter view:"
      );

    if (
      !viewName?.trim()
    ) {
      return;
    }

    const newSavedFilter: SavedFilterView =
      {
        id:
          crypto.randomUUID(),

        name:
          viewName.trim(),

        filters: {
          statuses: [
            ...filters.statuses,
          ],

          companies: [
            ...filters.companies,
          ],

          email:
            filters.email,

          phone:
            filters.phone,

          dateFrom:
            filters.dateFrom,

          dateTo:
            filters.dateTo,
        },
      };

    setSavedFilters(
      (current) => [
        ...current,
        newSavedFilter,
      ]
    );

    setActiveFilterId(
      newSavedFilter.id
    );
  }

  /* =======================================
     SELECT SAVED VIEW
  ======================================= */

  function handleSelectSavedFilter(
    filter: SavedFilter
  ) {
    const selectedView =
      savedFilters.find(
        (view) =>
          view.id ===
          filter.id
      );

    if (!selectedView) {
      return;
    }

    setFilters({
      statuses: [
        ...selectedView
          .filters
          .statuses,
      ],

      companies: [
        ...selectedView
          .filters
          .companies,
      ],

      email:
        selectedView
          .filters.email,

      phone:
        selectedView
          .filters.phone,

      dateFrom:
        selectedView
          .filters.dateFrom,

      dateTo:
        selectedView
          .filters.dateTo,
    });

    setActiveFilterId(
      selectedView.id
    );

    setCurrentPage(1);
  }

  /* =======================================
     DELETE SAVED VIEW
  ======================================= */

  function handleDeleteSavedFilter(
    filterId: string
  ) {
    setSavedFilters(
      (current) =>
        current.filter(
          (filter) =>
            filter.id !==
            filterId
        )
    );

    if (
      activeFilterId ===
      filterId
    ) {
      setActiveFilterId(
        null
      );
    }
  }

  /* =======================================
     RENDER CUSTOMER CELL
  ======================================= */

  function renderCustomerCell(
    customer: Customer,
    column: CustomerColumn
  ) {
    switch (column.id) {
      case "name":
        return (
          <TableCell
            key={column.id}
            className="font-medium"
          >
            {customer.name}
          </TableCell>
        );

      case "email":
        return (
          <TableCell
            key={column.id}
            className="text-slate-600"
          >
            {customer.email}
          </TableCell>
        );

      case "phone":
        return (
          <TableCell
            key={column.id}
            className="text-slate-600"
          >
            {customer.phone}
          </TableCell>
        );

      case "company":
        return (
          <TableCell
            key={column.id}
          >
            {customer.company}
          </TableCell>
        );

      case "status":
        return (
          <TableCell
            key={column.id}
          >
            <Badge
              variant={
                customer.status ===
                "active"
                  ? "default"
                  : "secondary"
              }
            >
              {customer.status}
            </Badge>
          </TableCell>
        );

      case "lastContactDate":
        return (
          <TableCell
            key={column.id}
            className="text-slate-600"
          >
            {formatDate(
              customer.lastContactDate
            )}
          </TableCell>
        );

      default:
        return null;
    }
  }

  /* =========================================
     UI
  ========================================= */

  return (
    <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
      {/* SAVED FILTERS */}

      <div className="border-b bg-slate-50/50 p-4">
        <SavedFilters
          savedFilters={
            savedFilters
          }
          activeFilterId={
            activeFilterId
          }
          onSelectFilter={
            handleSelectSavedFilter
          }
          onSaveFilter={
            handleSaveFilter
          }
          onDeleteFilter={
            handleDeleteSavedFilter
          }
        />
      </div>

      {/* SEARCH + FILTER */}

      <div className="flex flex-col justify-between gap-3 border-b p-4 md:flex-row md:items-center">
        <div className="relative w-full md:max-w-sm">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <Input
            value={searchTerm}
            onChange={(event) =>
              handleSearch(
                event.target.value
              )
            }
            placeholder="Search customers..."
            className="pl-9"
          />
        </div>

        <Sheet>
          <SheetTrigger
            render={
              <Button variant="outline" />
            }
          >
            <SlidersHorizontal
              size={17}
            />

            Filters

            {activeFilterCount >
              0 && (
              <Badge className="ml-1">
                {
                  activeFilterCount
                }
              </Badge>
            )}
          </SheetTrigger>

          <SheetContent className="overflow-y-auto sm:max-w-md">
            <SheetHeader>
              <SheetTitle>
                Advanced Filters
              </SheetTitle>
            </SheetHeader>

            <div className="space-y-7 px-4 pb-6">
              {/* STATUS */}

              <div className="space-y-3">
                <Label>
                  Status
                </Label>

                <div className="grid grid-cols-2 gap-3">
                  {availableStatuses.map(
                    (status) => (
                      <label
                        key={
                          status
                        }
                        className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={filters.statuses.includes(
                            status
                          )}
                          onChange={() =>
                            toggleStatus(
                              status
                            )
                          }
                          className="h-4 w-4"
                        />

                        <span className="capitalize">
                          {
                            status
                          }
                        </span>
                      </label>
                    )
                  )}
                </div>
              </div>

              {/* COMPANY */}

              <div className="space-y-3">
                <Label>
                  Company
                </Label>

                <div className="max-h-48 space-y-2 overflow-y-auto rounded-lg border p-3">
                  {availableCompanies.map(
                    (company) => (
                      <label
                        key={
                          company
                        }
                        className="flex cursor-pointer items-center gap-2 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={filters.companies.includes(
                            company
                          )}
                          onChange={() =>
                            toggleCompany(
                              company
                            )
                          }
                          className="h-4 w-4"
                        />

                        {
                          company
                        }
                      </label>
                    )
                  )}
                </div>
              </div>

              {/* EMAIL */}

              <div className="space-y-2">
                <Label htmlFor="email-filter">
                  Email
                </Label>

                <Input
                  id="email-filter"
                  placeholder="Search by email..."
                  value={
                    filters.email
                  }
                  onChange={(
                    event
                  ) => {
                    setFilters(
                      (
                        current
                      ) => ({
                        ...current,

                        email:
                          event
                            .target
                            .value,
                      })
                    );

                    setCurrentPage(
                      1
                    );

                    setActiveFilterId(
                      null
                    );
                  }}
                />
              </div>

              {/* PHONE */}

              <div className="space-y-2">
                <Label htmlFor="phone-filter">
                  Phone
                </Label>

                <Input
                  id="phone-filter"
                  placeholder="Search by phone..."
                  value={
                    filters.phone
                  }
                  onChange={(
                    event
                  ) => {
                    setFilters(
                      (
                        current
                      ) => ({
                        ...current,

                        phone:
                          event
                            .target
                            .value,
                      })
                    );

                    setCurrentPage(
                      1
                    );

                    setActiveFilterId(
                      null
                    );
                  }}
                />
              </div>

              {/* DATE */}

              <div className="space-y-3">
                <Label>
                  Last Contact Date
                </Label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label
                      htmlFor="date-from"
                      className="text-xs text-slate-500"
                    >
                      From
                    </Label>

                    <Input
                      id="date-from"
                      type="date"
                      value={
                        filters.dateFrom
                      }
                      onChange={(
                        event
                      ) => {
                        setFilters(
                          (
                            current
                          ) => ({
                            ...current,

                            dateFrom:
                              event
                                .target
                                .value,
                          })
                        );

                        setCurrentPage(
                          1
                        );

                        setActiveFilterId(
                          null
                        );
                      }}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="date-to"
                      className="text-xs text-slate-500"
                    >
                      To
                    </Label>

                    <Input
                      id="date-to"
                      type="date"
                      value={
                        filters.dateTo
                      }
                      onChange={(
                        event
                      ) => {
                        setFilters(
                          (
                            current
                          ) => ({
                            ...current,

                            dateTo:
                              event
                                .target
                                .value,
                          })
                        );

                        setCurrentPage(
                          1
                        );

                        setActiveFilterId(
                          null
                        );
                      }}
                    />
                  </div>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full"
                disabled={
                  activeFilterCount ===
                  0
                }
                onClick={
                  clearFilters
                }
              >
                <X size={16} />
                Clear Filters
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* TABLE */}

      <div className="overflow-x-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={
            closestCenter
          }
          onDragEnd={
            handleDragEnd
          }
        >
          <Table>
            <SortableContext
              items={columns.map(
                (column) =>
                  column.id
              )}
              strategy={
                horizontalListSortingStrategy
              }
            >
              <TableHeader>
                <TableRow>
                  {columns.map(
                    (column) => (
                      <SortableHeader
                        key={
                          column.id
                        }
                        column={
                          column
                        }
                        sortField={
                          sortField
                        }
                        sortDirection={
                          sortDirection
                        }
                        onSort={
                          handleSort
                        }
                      />
                    )
                  )}

                  <TableHead className="w-[70px]">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
            </SortableContext>

            <TableBody>
              {paginatedCustomers.length >
              0 ? (
                paginatedCustomers.map(
                  (
                    customer
                  ) => (
                    <TableRow
                      key={
                        customer.id
                      }
                    >
                      {columns.map(
                        (
                          column
                        ) =>
                          renderCustomerCell(
                            customer,
                            column
                          )
                      )}

                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Actions for ${customer.name}`}
                              />
                            }
                          >
                            <MoreHorizontal
                              size={
                                17
                              }
                            />
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() =>
                                onEditCustomer(
                                  customer
                                )
                              }
                            >
                              <Pencil
                                size={
                                  15
                                }
                              />

                              Edit
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() =>
                                onDeleteCustomer(
                                  customer
                                )
                              }
                            >
                              <Trash2
                                size={
                                  15
                                }
                              />

                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                )
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={
                      columns.length +
                      1
                    }
                    className="h-32 text-center text-slate-500"
                  >
                    No customers found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>

      {/* PAGINATION */}

      <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Showing{" "}
          {sortedCustomers.length ===
          0
            ? 0
            : (safeCurrentPage -
                  1) *
                ITEMS_PER_PAGE +
              1}
          -
          {Math.min(
            safeCurrentPage *
              ITEMS_PER_PAGE,
            sortedCustomers.length
          )}{" "}
          of{" "}
          {
            sortedCustomers.length
          }{" "}
          customers
        </p>

        <div className="flex items-center gap-2">
          <span className="mr-2 text-sm text-slate-500">
            Page{" "}
            {safeCurrentPage}{" "}
            of {totalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            disabled={
              safeCurrentPage ===
              1
            }
            onClick={() =>
              setCurrentPage(
                (page) =>
                  Math.max(
                    1,
                    page - 1
                  )
              )
            }
          >
            Previous
          </Button>

          <Button
            variant="outline"
            size="sm"
            disabled={
              safeCurrentPage ===
                totalPages ||
              sortedCustomers.length ===
                0
            }
            onClick={() =>
              setCurrentPage(
                (page) =>
                  Math.min(
                    totalPages,
                    page + 1
                  )
              )
            }
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}