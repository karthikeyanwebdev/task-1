"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  addCustomer,
  deleteCustomer,
  getCustomers,
  updateCustomer,
} from "@/lib/customer-api";

import type { Customer } from "@/types/customer";

export const CUSTOMER_QUERY_KEY = ["customers"];

export function useCustomers() {
  return useQuery({
    queryKey: CUSTOMER_QUERY_KEY,
    queryFn: getCustomers,
  });
}

export function useAddCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      customer: Omit<Customer, "id">
    ) => addCustomer(customer),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CUSTOMER_QUERY_KEY,
      });
    },
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Omit<Customer, "id">>;
    }) => updateCustomer(id, updates),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CUSTOMER_QUERY_KEY,
      });
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCustomer,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CUSTOMER_QUERY_KEY,
      });
    },
  });
}