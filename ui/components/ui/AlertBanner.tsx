type AlertBannerProps = {
  tone: "error" | "success";
  message: string;
};

const toneClasses = {
  error:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200",
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
} as const;

export function AlertBanner({ tone, message }: AlertBannerProps) {
  return (
    <div
      className={`rounded-2xl border px-4 py-3 text-sm ${toneClasses[tone]}`}
    >
      {message}
    </div>
  );
}
