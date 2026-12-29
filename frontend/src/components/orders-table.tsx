import { OrderStatusBadge } from "@/components/badges";
import { OrderActions } from "@/components/order-actions";
import { formatDateTime, formatPrice } from "@/lib/format";
import { actionsFor } from "@/lib/order-actions";
import type { Order, Role } from "@/lib/types";

interface OrdersTableProps {
  orders: Order[];
  role: Role;
  showBuyer?: boolean;
  showSupplier?: boolean;
  emptyText?: string;
}

/** Orders for the supplier and owner screens, with the status buttons for the viewer's role. */
export function OrdersTable({
  orders,
  role,
  showBuyer = true,
  showSupplier = false,
  emptyText = "No orders here.",
}: OrdersTableProps) {
  if (orders.length === 0) {
    return <p className="rounded-2xl bg-white p-8 text-center text-ocean-600 shadow-sm">{emptyText}</p>;
  }

  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-ocean-100 bg-ocean-50 text-ocean-700">
          <tr>
            <th className="p-3 font-semibold">Order</th>
            {showBuyer && <th className="p-3 font-semibold">Buyer</th>}
            <th className="p-3 font-semibold">Fish</th>
            <th className="p-3 font-semibold">Qty</th>
            <th className="p-3 font-semibold">Total</th>
            {showSupplier && <th className="p-3 font-semibold">Supplier</th>}
            <th className="p-3 font-semibold">Status</th>
            <th className="p-3 font-semibold">Placed</th>
            <th className="p-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b border-ocean-50 align-top last:border-0">
              <td className="p-3 font-medium text-ocean-900">#{o.id}</td>
              {showBuyer && <td className="p-3">{o.buyerName}</td>}
              <td className="p-3">
                {o.fishName}
                {o.notes && <div className="text-xs text-ocean-500">Note: {o.notes}</div>}
              </td>
              <td className="p-3">{o.quantity}</td>
              <td className="p-3">{formatPrice(o.totalPrice)}</td>
              {showSupplier && <td className="p-3">{o.supplierName ?? "—"}</td>}
              <td className="p-3">
                <OrderStatusBadge status={o.status} />
                {o.rejectionReason && (
                  <div className="mt-1 max-w-48 text-xs text-red-700">Reason: {o.rejectionReason}</div>
                )}
              </td>
              <td className="p-3 text-ocean-600">{formatDateTime(o.createdAt)}</td>
              <td className="p-3">
                <OrderActions orderId={o.id} actions={actionsFor(role, o.status)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}