import { request } from "./client";

export type Account = {
  id: number;
  name: string;
};

export function getAccounts() {
  return request<Account[]>("/accounts");
}
