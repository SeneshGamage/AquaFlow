"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { updateOrderStatusAction, type OrderStatusState } from "@/app/actions/order-status";
import type { OrderAction } from "@/lib/order-actions";

const TONE = {
  primary: "bg-brand text-white hover:bg-ocean-800",
  danger: "border border-red-200 text-red-700 hover:bg-red-50",
} as const;

/** The buttons for one order. Actions that need a reason open a small dialog first. */
export function OrderActions({ orderId, actions }: { orderId: number; actions: OrderAction[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reasonFor, setReasonFor] = useState<OrderAction | null>(null);
  const [state, formAction, pending] = useActionState<OrderStatusState, FormData>(
    updateOrderStatusAction,
    undefined,
  );

  useEffect(() => {
    if (state?.success) dialogRef.current?.close();
  }, [state]);

  if (actions.length === 0) return <span className="text-xs text-ocean-400">—</span>;

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap justify-end gap-2">
        {actions.map((a) =>
          a.needsReason ? (
            <button
              key={a.label}
              type="button"
              disabled={pending}
              onClick={() => {
                setReasonFor(a);
                dialogRef.current?.showModal();
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-60 ${TONE[a.tone]}`}
            >
              {a.label}
            </button>
          ) : (
            <form key={a.label} action={formAction}>
              <input type="hidden" name="orderId" value={orderId} />
              <input type="hidden" name="status" value={a.status} />
              <button
                disabled={pending}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-60 ${TONE[a.tone]}`}
              >
                {pending ? "…" : a.label}
              </button>
            </form>
          ),
        )}
      </div>

      {state?.error && (
        <p role="alert" className="max-w-56 text-right text-xs text-red-700">
          {state.error}
        </p>
      )}

      <dialog
        ref={dialogRef}
        className="m-auto w-full max-w-md rounded-2xl p-0 text-left shadow-2xl backdrop:bg-black/50"
      >
        <form action={formAction} className="space-y-4 p-6">
          <input type="hidden" name="orderId" value={orderId} />
          <input type="hidden" name="status" value={reasonFor?.status ?? "CANCELLED"} />
          <h2 className="text-lg font-bold text-ocean-900">
            {reasonFor?.label} · order #{orderId}
          </h2>
          <label className="block text-sm font-medium text-ocean-800">
            Reason (the buyer will see this)
            <textarea
              name="reason"
              rows={3}
              required
              className="mt-1 w-full rounded-lg border border-ocean-200 px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-accent/40"
            />
          </label>
          {state?.error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {state.error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="rounded-lg border border-ocean-200 px-4 py-2 text-sm"
            >
              Back
            </button>
            <button
              disabled={pending}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {pending ? "Saving…" : "Confirm"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}