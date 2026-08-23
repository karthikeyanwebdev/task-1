import type { Customer } from "@/types/customer";
import { customers as seedCustomers } from "@/data/customers";

const CUSTOMER_STORAGE_KEY = "crm-customers";

const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

/* =========================================
   GET STORED CUSTOMERS
========================================= */

function getStoredCustomers(): Customer[] {
  if (typeof window === "undefined") {
    return [...seedCustomers];
  }

  try {
    const storedCustomers = localStorage.getItem(
      CUSTOMER_STORAGE_KEY
    );

    /* First time app open */
    if (!storedCustomers) {
      localStorage.setItem(
        CUSTOMER_STORAGE_KEY,
        JSON.stringify(seedCustomers)
      );

      return [...seedCustomers];
    }

    const parsedCustomers = JSON.parse(
      storedCustomers
    ) as Customer[];

    return parsedCustomers;
  } catch (error) {
    console.error(
      "Failed to load customers from localStorage:",
      error
    );

    return [...seedCustomers];
  }
}

/* =========================================
   SAVE CUSTOMERS
========================================= */

function saveCustomers(
  customers: Customer[]
) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    localStorage.setItem(
      CUSTOMER_STORAGE_KEY,
      JSON.stringify(customers)
    );
  } catch (error) {
    console.error(
      "Failed to save customers to localStorage:",
      error
    );
  }
}

/* =========================================
   GET CUSTOMERS
========================================= */

export async function getCustomers(): Promise<Customer[]> {
  await delay(500);

  return getStoredCustomers();
}

/* =========================================
   ADD CUSTOMER
========================================= */

export async function addCustomer(
  customer: Omit<Customer, "id">
): Promise<Customer> {
  await delay(400);

  const currentCustomers =
    getStoredCustomers();

  const newCustomer: Customer = {
    id: crypto.randomUUID(),
    ...customer,
  };

  const updatedCustomers = [
    newCustomer,
    ...currentCustomers,
  ];

  saveCustomers(updatedCustomers);

  return newCustomer;
}

/* =========================================
   UPDATE CUSTOMER
========================================= */

export async function updateCustomer(
  id: string,
  updates: Partial<Omit<Customer, "id">>
): Promise<Customer> {
  await delay(400);

  const currentCustomers =
    getStoredCustomers();

  const index = currentCustomers.findIndex(
    (customer) => customer.id === id
  );

  if (index === -1) {
    throw new Error("Customer not found");
  }

  const updatedCustomer: Customer = {
    ...currentCustomers[index],
    ...updates,
  };

  const updatedCustomers = [
    ...currentCustomers,
  ];

  updatedCustomers[index] =
    updatedCustomer;

  saveCustomers(updatedCustomers);

  return updatedCustomer;
}

/* =========================================
   DELETE CUSTOMER
========================================= */

export async function deleteCustomer(
  id: string
): Promise<void> {
  await delay(400);

  const currentCustomers =
    getStoredCustomers();

  const customerExists =
    currentCustomers.some(
      (customer) => customer.id === id
    );

  if (!customerExists) {
    throw new Error("Customer not found");
  }

  const updatedCustomers =
    currentCustomers.filter(
      (customer) => customer.id !== id
    );

  saveCustomers(updatedCustomers);
}