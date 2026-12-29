import Link from "next/link";
import { OrdersTable } from "@/components/orders-table";
import { PageBanner } from "@/components/page-banner";
import { StatusTabs } from "@/components/status-tabs";
import { countByStatus, newestFirst, parseStatusFilter } from "@/lib/order-actions";
import { getMyOrders } from "@/lib/orders";
import { requireRole } from "@/lib/session";

export default async function SupplierOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  await requireRole("SUPPLIER");

  const filter = parseStatusFilter((await searchParams).status);
  // The API returns this supplier's own orders plus every order still waiting for a supplier.
  const all = (await getMyOrders()).sort(newestFirst);
  const counts = countByStatus(all);
  const orders = filter === "ALL" ? all : all.filter((o) => o.status === filter);
  const waiting = counts.PENDING ?? 0;

  return (
    <>
      <PageBanner eyebrow="Supplier · Orders" title="Orders waiting on your fish" image="banner_b.jpg" />
      <main className="mx-auto max-w-6xl p-4">
        {waiting > 0 && filter !== "PENDING" && (
          <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            {waiting} order{waiting === 1 ? " is" : "s are"} waiting for confirmation.{" "}
            <Link href="/supplier/orders?status=PENDING" className="font-semibold underline">
              Show them
            </Link>
          </p>
        )}
        <StatusTabs basePath="/supplier/orders" counts={counts} active={filter} />
        <OrdersTable orders={orders} role="SUPPLIER" emptyText="No orders in this view." />
      </main>
    </>
  );
}