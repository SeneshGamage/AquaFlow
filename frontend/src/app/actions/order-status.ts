"use server";

import { revalidatePath } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";
import { ORDER_STATUSES } from "@/lib/order-actions";
import { requireAnyRole } from "@/lib/session";
import type { Order, OrderStatus } from "@/lib/types";

export type OrderStatusState = { error?: string; success?: string } | undefined;

export async function updateOrderStatusAction(
  _prev: OrderStatusState,
  formData: FormData,
): Promise<OrderStatusState> {
  // Server Actions are public endpoints: always re-check who is calling.
  await requireAnyRole(["SUPPLIER", "OWNER"]);

  const orderId = Number(formData.get("orderId"));
  const status = String(formData.get("status") ?? "") as OrderStatus;
  const reason = String(formData.get("reason") ?? "").trim();

  if (!Number.isInteger(orderId) || orderId < 1) return { error: "Unknown order." };
  if (!ORDER_STATUSES.includes(status) || status === "PENDING") return { error: "Unknown status." };
  if (status === "CANCELLED" && !reason) return { error: "Please give a reason." };

  const params = new URLSearchParams({ status });
  if (reason) params.set("rejectionReason", reason);

  try {
    const order = await apiFetch<Order>(`/api/orders/${orderId}/status?${params.toString()}`, {
      method: "PATCH",
    });
    revalidatePath("/supplier/orders");
    revalidatePath("/owner/orders");
    revalidatePath("/owner/dashboard");
    revalidatePath("/buyer/orders");
    return { success: `Order #${order.id} is now ${order.status}.` };
  } catch (e) {
    if (e instanceof ApiError && e.status === 403) return { error: "You are not allowed to do that." };
    if (e instanceof ApiError && [400, 404, 409].includes(e.status)) return { error: e.message };
    return { error: "Something went wrong. Please try again." };
  }
}