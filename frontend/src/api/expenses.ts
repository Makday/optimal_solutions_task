import { request } from "./client";

export type Expense = {
  id: number;
  account_id: number;
  date: string;
  vendor: string;
  amount: string;
  note: string | null;
};

export type ExpenseInput = Omit<Expense, "id" | "account_id">;

export function getExpenses(accountId: number, signal?: AbortSignal) {
  return request<Expense[]>("/expenses", { accountId, signal });
}

export function createExpense(accountId: number, body: ExpenseInput) {
  return request<Expense>("/expenses", { method: "POST", accountId, body });
}

export function deleteExpense(accountId: number, id: number) {
  return request<void>(`/expenses/${id}`, { method: "DELETE", accountId });
}
