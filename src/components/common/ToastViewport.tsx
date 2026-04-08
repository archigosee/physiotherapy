import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { useToast } from "../../hooks/useToast";

const toneStyles = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  error: "border-rose-200 bg-rose-50 text-rose-800",
  info: "border-blue-200 bg-blue-50 text-blue-800",
} as const;

const toneIcon = {
  success: CircleCheck,
  error: CircleAlert,
  info: Info,
} as const;

export default function ToastViewport() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-50 mx-auto flex max-w-md flex-col gap-2 px-3">
      {toasts.map((toast) => {
        const Icon = toneIcon[toast.tone];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-lg border p-3 text-sm shadow-sm ${toneStyles[toast.tone]}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Icon className="mt-0.5 size-4 shrink-0" />
                <p>{toast.message}</p>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="rounded p-0.5 hover:bg-black/10"
                aria-label="Dismiss"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
