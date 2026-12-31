import styles from "./Spinner.module.css";

export function Spinner({ label }: { label: string }) {
  return (
    <div role="status" className={`flex justify-center py-12 ${styles.spinner}`}>
      <div className="size-10 animate-spin rounded-full border-4 border-gray-400 border-t-transparent" />
      <span className="sr-only">{label}</span> {/* read by screen readers only */}
    </div>
  );
}
