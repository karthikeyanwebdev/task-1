"use client";

import { useState } from "react";

import {
  Plus,
  Users,
  LayoutDashboard,
  Settings,
  Bell,
  Menu,
} from "lucide-react";

import { toast } from "sonner";

import type { Customer } from "@/types/customer";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import CustomerTable from "@/components/customers/customer-table";

import CustomerForm, {
  type CustomerFormValues,
} from "@/components/customers/customer-form";

import {
  useAddCustomer,
  useCustomers,
  useUpdateCustomer,
  useDeleteCustomer,
} from "@/hooks/use-customers";

/* =========================================
   SIDEBAR CONTENT
========================================= */

function SidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  return (
    <>
      {/* LOGO */}

      <div className="flex h-16 items-center border-b px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Users size={18} />
          </div>

          <div>
            <p className="font-semibold leading-tight">
              CRM
            </p>

            <p className="text-xs text-slate-500">
              Customer Manager
            </p>
          </div>
        </div>
      </div>

      {/* NAVIGATION */}

      <nav className="space-y-1 p-4">
        <button
          type="button"
          onClick={onNavigate}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <LayoutDashboard size={18} />

          Dashboard
        </button>

        <button
          type="button"
          onClick={onNavigate}
          className="flex w-full items-center gap-3 rounded-lg bg-slate-100 px-3 py-2.5 text-sm font-medium text-slate-900"
        >
          <Users size={18} />

          Customers
        </button>

        <button
          type="button"
          onClick={onNavigate}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <Settings size={18} />

          Settings
        </button>
      </nav>
    </>
  );
}

/* =========================================
   PAGE
========================================= */

export default function Home() {
  /* =========================================
     MOBILE SIDEBAR
  ========================================= */

  const [
    isMobileMenuOpen,
    setIsMobileMenuOpen,
  ] = useState(false);

  /* =========================================
     FORM STATE
  ========================================= */

  const [
    isCustomerFormOpen,
    setIsCustomerFormOpen,
  ] = useState(false);

  /* =========================================
     SELECTED CUSTOMER FOR EDIT
  ========================================= */

  const [
    selectedCustomer,
    setSelectedCustomer,
  ] = useState<Customer | null>(null);

  /* =========================================
     CUSTOMER WAITING FOR DELETE
  ========================================= */

  const [
    customerToDelete,
    setCustomerToDelete,
  ] = useState<Customer | null>(null);

  /* =========================================
     GET CUSTOMERS
  ========================================= */

  const {
    data: customers = [],
    isLoading,
    isError,
    refetch,
  } = useCustomers();

  /* =========================================
     MUTATIONS
  ========================================= */

  const addCustomerMutation =
    useAddCustomer();

  const updateCustomerMutation =
    useUpdateCustomer();

  const deleteCustomerMutation =
    useDeleteCustomer();

  const isFormSubmitting =
    addCustomerMutation.isPending ||
    updateCustomerMutation.isPending;

  /* =========================================
     OPEN ADD
  ========================================= */

  function openAddCustomer() {
    setSelectedCustomer(null);
    setIsCustomerFormOpen(true);
  }

  /* =========================================
     OPEN EDIT
  ========================================= */

  function openEditCustomer(
    customer: Customer
  ) {
    setSelectedCustomer(customer);
    setIsCustomerFormOpen(true);
  }

  /* =========================================
     FORM OPEN CHANGE
  ========================================= */

  function handleFormOpenChange(
    open: boolean
  ) {
    setIsCustomerFormOpen(open);

    if (!open) {
      setSelectedCustomer(null);
    }
  }

  /* =========================================
     ADD / UPDATE
  ========================================= */

  async function handleSubmitCustomer(
    values: CustomerFormValues
  ) {
    try {
      if (selectedCustomer) {
        await updateCustomerMutation.mutateAsync({
          id: selectedCustomer.id,
          updates: values,
        });

        toast.success(
          "Customer updated successfully",
          {
            description: `${values.name}'s details have been updated.`,
          }
        );
      } else {
        await addCustomerMutation.mutateAsync(
          values
        );

        toast.success(
          "Customer added successfully",
          {
            description: `${values.name} has been added to the CRM.`,
          }
        );
      }

      setIsCustomerFormOpen(false);
      setSelectedCustomer(null);
    } catch (error) {
      console.error(error);

      toast.error(
        selectedCustomer
          ? "Failed to update customer"
          : "Failed to add customer"
      );
    }
  }

  /* =========================================
     DELETE
  ========================================= */

  async function handleConfirmDelete() {
    if (!customerToDelete) {
      return;
    }

    try {
      await deleteCustomerMutation.mutateAsync(
        customerToDelete.id
      );

      toast.success(
        "Customer deleted successfully",
        {
          description: `${customerToDelete.name} has been removed from the CRM.`,
        }
      );

      setCustomerToDelete(null);
    } catch (error) {
      console.error(error);

      toast.error(
        "Failed to delete customer"
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-900">
      {/* =====================================
          DESKTOP SIDEBAR
      ====================================== */}

      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 border-r bg-white lg:block">
        <SidebarContent />
      </aside>

      {/* =====================================
          MOBILE SIDEBAR
      ====================================== */}

      <Sheet
        open={isMobileMenuOpen}
        onOpenChange={setIsMobileMenuOpen}
      >
        <SheetContent
          side="left"
          className="w-[280px] p-0 sm:max-w-[280px] lg:hidden"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>
              Navigation Menu
            </SheetTitle>
          </SheetHeader>

          <SidebarContent
            onNavigate={() =>
              setIsMobileMenuOpen(false)
            }
          />
        </SheetContent>
      </Sheet>

      {/* =====================================
          MAIN
      ====================================== */}

      <div className="min-w-0 lg:ml-64">
        {/* ===================================
            HEADER
        ==================================== */}

        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-white/95 px-4 backdrop-blur md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {/* MOBILE MENU */}

            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 lg:hidden"
              onClick={() =>
                setIsMobileMenuOpen(true)
              }
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </Button>

            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold sm:text-base">
                Customer Management
              </h2>

              <p className="hidden text-xs text-slate-500 sm:block lg:hidden">
                CRM Dashboard
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-3">
            {/* NOTIFICATION */}

            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
            >
              <Bell size={18} />
            </Button>

            {/* PROFILE */}

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white sm:text-sm">
              KG
            </div>
          </div>
        </header>

        {/* ===================================
            PAGE CONTENT
        ==================================== */}

        <main className="w-full p-4 md:p-6 lg:p-8">
          {/* PAGE HEADING */}

          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                Customers
              </h1>

              <p className="mt-1 max-w-xl text-sm text-slate-500">
                Manage and track your customer
                relationships.
              </p>
            </div>

            <Button
              onClick={openAddCustomer}
              className="w-full shrink-0 sm:w-auto"
            >
              <Plus size={17} />

              Add Customer
            </Button>
          </div>

          {/* =================================
              LOADING
          ================================== */}

          {isLoading ? (
            <div className="overflow-hidden rounded-xl border bg-white p-4 shadow-sm">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:justify-between">
                <Skeleton className="h-10 w-full sm:max-w-sm" />

                <Skeleton className="h-10 w-full sm:w-28" />
              </div>

              <Skeleton className="h-72 w-full" />
            </div>
          ) : isError ? (
            /* ===============================
               ERROR STATE
            ================================ */

            <div className="rounded-xl border bg-white px-4 py-12 text-center shadow-sm sm:p-12">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                <Users
                  size={20}
                  className="text-slate-500"
                />
              </div>

              <p className="mt-4 font-semibold">
                Failed to load customers
              </p>

              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                We couldn&apos;t retrieve the customer
                data. Please try again.
              </p>

              <Button
                variant="outline"
                className="mt-5"
                onClick={() => refetch()}
              >
                Retry
              </Button>
            </div>
          ) : (
            /* ===============================
               CUSTOMER TABLE
            ================================ */

            <div className="min-w-0">
              <CustomerTable
                customers={customers}
                onEditCustomer={
                  openEditCustomer
                }
                onDeleteCustomer={
                  setCustomerToDelete
                }
              />
            </div>
          )}
        </main>
      </div>

      {/* =====================================
          ADD / EDIT FORM
      ====================================== */}

      <CustomerForm
        open={isCustomerFormOpen}
        onOpenChange={
          handleFormOpenChange
        }
        onSubmitCustomer={
          handleSubmitCustomer
        }
        customer={selectedCustomer}
        isSubmitting={
          isFormSubmitting
        }
      />

      {/* =====================================
          DELETE CONFIRMATION
      ====================================== */}

      <Dialog
        open={Boolean(customerToDelete)}
        onOpenChange={(open) => {
          if (
            !open &&
            !deleteCustomerMutation.isPending
          ) {
            setCustomerToDelete(null);
          }
        }}
      >
        <DialogContent className="w-[calc(100%-2rem)] sm:max-w-[430px]">
          <DialogHeader>
            <DialogTitle>
              Delete Customer
            </DialogTitle>

            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-slate-900">
                {customerToDelete?.name}
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              disabled={
                deleteCustomerMutation.isPending
              }
              onClick={() =>
                setCustomerToDelete(null)
              }
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              disabled={
                deleteCustomerMutation.isPending
              }
              onClick={
                handleConfirmDelete
              }
            >
              {deleteCustomerMutation.isPending
                ? "Deleting..."
                : "Delete Customer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}