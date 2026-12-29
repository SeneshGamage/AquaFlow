import { OrdersTable } from "@/components/orders-table";
import { PageBanner } from "@/components/page-banner";
import { StatusTabs } from "@/components/status-tabs";
import { countByStatus, newestFirst, parseStatusFilter } from "@/lib/order-actions";
import { getAllOrders } from "@/lib/orders";
import { requireRole } from "@/lib/session";

export default async function OwnerOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  await requireRole("OWNER");

  const filter = parseStatusFilter((await searchParams).status);
  const all = (await getAllOrders()).sort(newestFirst);
  const counts = countByStatus(all);
  const orders = filter === "ALL" ? all : all.filter((o) => o.status === filter);

  return (
    <>
      <PageBanner eyebrow="Owner · Orders" title="From first order to final delivery" image="banner_a.jpg" />
      <main className="mx-auto max-w-6xl p-4">
        <StatusTabs basePath="/owner/orders" counts={counts} active={filter} />
        <OrdersTable orders={orders} role="OWNER" showSupplier emptyText="No orders in this view." />
      </main>
    </>
  );
}