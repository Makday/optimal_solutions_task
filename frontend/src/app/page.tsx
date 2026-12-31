import { Suspense } from "react";

import { ExpensesPage } from "@/components/ExpensesPage";

export default function Home() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <ExpensesPage />
    </Suspense>
  );
}
