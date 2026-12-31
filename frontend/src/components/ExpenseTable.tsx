import type { Expense } from "@/api/expenses";

import styles from "./ExpenseTable.module.css";

export function ExpenseTable({ expenses }: { expenses: Expense[] }) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Date</th>
          <th>Vendor</th>
          <th>Amount</th>
          <th>Note</th>
        </tr>
      </thead>
      <tbody>
        {expenses.map(({ id, date, vendor, amount, note }) => (
          <tr key={id}>
            <td>{date}</td>
            <td>{vendor}</td>
            <td>${amount}</td>
            <td>{note}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
