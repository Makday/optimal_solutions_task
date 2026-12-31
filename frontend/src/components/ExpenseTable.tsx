import type { Expense } from "@/api/expenses";

import styles from "./ExpenseTable.module.css";

type Props = { expenses: Expense[]; onDelete: (expense: Expense) => void };

export function ExpenseTable({ expenses, onDelete }: Props) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Date</th>
          <th>Vendor</th>
          <th>Amount</th>
          <th>Note</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {expenses.map((expense) => (
          <tr key={expense.id}>
            <td>{expense.date}</td>
            <td>{expense.vendor}</td>
            <td>${expense.amount}</td>
            <td>{expense.note}</td>
            <td>
              <button
                type="button"
                className="text-red-700 underline"
                aria-label={`Delete ${expense.vendor}, ${expense.date}`}
                onClick={() => onDelete(expense)}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
