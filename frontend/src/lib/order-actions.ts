import type { Order, OrderStatus, Role } from "@/lib/types";

export const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export interface OrderAction {
  status: OrderStatus;
  label: string;
  /** cancelling needs a written reason (the buyer sees it) */
  needsReason?: boolean;
  tone: "primary" | "danger";
}

const confirm: OrderAction = { status: "CONFIRMED", label: "Confirm", tone: "primary" };
const reject: OrderAction = { status: "CANCELLED", label: "Reject", needsReason: true, tone: "danger" };
const cancel: OrderAction = { status: "CANCELLED", label: "Cancel order", needsReason: true, tone: "danger" };
const pack: OrderAction = { status: "PACKED", label: "Mark packed", tone: "primary" };
const ship: OrderAction = { status: "SHIPPED", label: "Mark shipped", tone: "primary" };
const deliver: OrderAction = { status: "DELIVERED", label: "Mark delivered", tone: "primary" };

/**
 * Which buttons to show. This only mirrors the rules enforced in the backend's OrderService:
 * the backend is the real gatekeeper, the UI just avoids offering things that would be refused.
 */
export function actionsFor(role: Role, status: OrderStatus): OrderAction[] {
  if (role === "SUPPLIER") {
    if (status === "PENDING") return [confirm, reject];
    if (status === "CONFIRMED") return [pack, cancel];
    return [];
  }
  if (role === "OWNER") {
    switch (status) {
      case "PENDING":
        return [reject];
      case "CONFIRMED":
        return [pack, cancel];
      case "PACKED":
        return [ship];
      case "SHIPPED":
        return [deliver];
      default:
        return [];
    }
  }
  return [];
}

/** `?status=` can be missing, unknown or repeated (an array): fall back to "ALL". */
export function parseStatusFilter(raw: string | string[] | undefined): OrderStatus | "ALL" {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return ORDER_STATUSES.includes(value as OrderStatus) ? (value as OrderStatus) : "ALL";
}

// Count how many orders are in each status. This is used to show the counts in the tabs.
export function countByStatus(orders: Order[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const o of orders) counts[o.status] = (counts[o.status] ?? 0) + 1;
  return counts;
}

// Sort orders by creation date, newest first. This is used to show the most recent orders at the top of the list.
export const newestFirst = (a: Order, b: Order) => b.createdAt.localeCompare(a.createdAt);