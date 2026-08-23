import type { Customer } from "@/types/customer";
import { customers as seedCustomers } from "@/data/customers";

let customerStore: Customer[] = [...seedCustomers];

const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function getCustomers(): Promise<Customer[]> {
  await delay(500);
  return [...customerStore];
}

export async function addCustomer(
  customer: Omit<Customer, "id">
): Promise<Customer> {
  await delay(400);

  const newCustomer: Customer = {
    id: crypto.randomUUID(),
    ...customer,
  };

  customerStore = [newCustomer, ...customerStore];

  return newCustomer;
}

export async function updateCustomer(
  id: string,
  updates: Partial<Omit<Customer, "id">>
): Promise<Customer> {
  await delay(400);

  const index = customerStore.findIndex(
    (customer) => customer.id === id
  );

  if (index === -1) {
    throw new Error("Customer not found");
  }

  customerStore[index] = {
    ...customerStore[index],
    ...updates,
  };

  return customerStore[index];
}

export async function deleteCustomer(
  id: string
): Promise<void> {
  await delay(400);

  customerStore = customerStore.filter(
    (customer) => customer.id !== id
  );
}