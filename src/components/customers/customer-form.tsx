"use client";

import { useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import type { Customer } from "@/types/customer";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const customerSchema = z.object({
  name: z
    .string()
    .min(2, "Name must contain at least 2 characters"),

  email: z
    .string()
    .email("Please enter a valid email address"),

  phone: z
    .string()
    .min(8, "Please enter a valid phone number"),

  company: z
    .string()
    .min(2, "Company name is required"),

  status: z.enum([
    "active",
    "inactive",
    "prospect",
    "lead",
    "archive",
  ]),

  lastContactDate: z
    .string()
    .min(1, "Last contact date is required"),

  notes: z.string(),
});

export type CustomerFormValues = z.infer<
  typeof customerSchema
>;

type CustomerFormProps = {
  open: boolean;

  onOpenChange: (open: boolean) => void;

  onSubmitCustomer: (
    customer: CustomerFormValues
  ) => void | Promise<void>;

  customer?: Customer | null;

  isSubmitting?: boolean;
};

const emptyValues: CustomerFormValues = {
  name: "",
  email: "",
  phone: "",
  company: "",
  status: "active",
  lastContactDate: "",
  notes: "",
};

export default function CustomerForm({
  open,
  onOpenChange,
  onSubmitCustomer,
  customer = null,
  isSubmitting = false,
}: CustomerFormProps) {
  const isEditMode = Boolean(customer);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: emptyValues,
  });

  const status = watch("status");

  useEffect(() => {
    if (!open) {
      return;
    }

    if (customer) {
      reset({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        company: customer.company,
        status: customer.status,
        lastContactDate:
          customer.lastContactDate,
        notes: customer.notes,
      });
    } else {
      reset(emptyValues);
    }
  }, [customer, open, reset]);

  async function submitForm(
    data: CustomerFormValues
  ) {
    await onSubmitCustomer(data);
  }

  function handleDialogChange(
    value: boolean
  ) {
    if (isSubmitting) {
      return;
    }

    onOpenChange(value);

    if (!value) {
      reset(emptyValues);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleDialogChange}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>
            {isEditMode
              ? "Edit Customer"
              : "Add Customer"}
          </DialogTitle>

          <DialogDescription>
            {isEditMode
              ? "Update the customer's information."
              : "Add a new customer to your CRM. Fields marked with * are required."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(submitForm)}
          className="space-y-5"
        >
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Name *
            </Label>

            <Input
              id="name"
              placeholder="Enter customer name"
              {...register("name")}
            />

            {errors.name && (
              <p className="text-sm text-red-500">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">
              Email *
            </Label>

            <Input
              id="email"
              type="email"
              placeholder="customer@example.com"
              {...register("email")}
            />

            {errors.email && (
              <p className="text-sm text-red-500">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Phone + Company */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phone">
                Phone *
              </Label>

              <Input
                id="phone"
                placeholder="+91 98765 43210"
                {...register("phone")}
              />

              {errors.phone && (
                <p className="text-sm text-red-500">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="company">
                Company *
              </Label>

              <Input
                id="company"
                placeholder="Company name"
                {...register("company")}
              />

              {errors.company && (
                <p className="text-sm text-red-500">
                  {errors.company.message}
                </p>
              )}
            </div>
          </div>

          {/* Status + Date */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>
                Status *
              </Label>

              <Select
                value={status}
                onValueChange={(value) =>
                  setValue(
                    "status",
                    value as CustomerFormValues["status"],
                    {
                      shouldValidate: true,
                      shouldDirty: true,
                    }
                  )
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="active">
                    Active
                  </SelectItem>

                  <SelectItem value="inactive">
                    Inactive
                  </SelectItem>

                  <SelectItem value="prospect">
                    Prospect
                  </SelectItem>

                  <SelectItem value="lead">
                    Lead
                  </SelectItem>

                  <SelectItem value="archive">
                    Archive
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastContactDate">
                Last Contact *
              </Label>

              <Input
                id="lastContactDate"
                type="date"
                {...register(
                  "lastContactDate"
                )}
              />

              {errors.lastContactDate && (
                <p className="text-sm text-red-500">
                  {
                    errors.lastContactDate
                      .message
                  }
                </p>
              )}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">
              Notes
            </Label>

            <Textarea
              id="notes"
              placeholder="Add notes about this customer..."
              rows={4}
              {...register("notes")}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() =>
                handleDialogChange(false)
              }
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? isEditMode
                  ? "Saving..."
                  : "Adding..."
                : isEditMode
                  ? "Save Changes"
                  : "Add Customer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}