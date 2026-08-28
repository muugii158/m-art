import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { AdminShell } from "@/components/admin/shell";
import { money } from "@/lib/content";

export const dynamic = "force-dynamic";

type Order = {
  id: string;
  order_number: string;
  buyer_name: string;
  buyer_email: string;
  ship_country: string | null;
  total_usd: number;
  status: string;
  created_at: string;
};

const CHIP: Record<string, string> = {
  pending: "border-warn text-warn",
  paid: "border-warn text-warn",
  packing: "border-warn text-warn",
  shipped: "border-ok text-ok",
  delivered: "border-ok text-ok",
  cancelled: "border-line text-dim",
  refunded: "border-bad text-bad",
};

export default async function AdminOrders() {
  const user = await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("orders")
    .select(
      "id, order_number, buyer_name, buyer_email, ship_country, total_usd, status, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  const orders = (data ?? []) as Order[];

  return (
    <AdminShell user={user} active="Orders" title="Orders">
      <div className="p-7">
        {orders.length === 0 ? (
          <div className="max-w-[560px]">
            <p className="text-[13.5px] leading-relaxed text-muted">
              No orders yet. Checkout and payment arrive in the next phase —
              until then this page stays empty, and buyers reach you through the
              enquiry form on each artwork.
            </p>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-[1fr_1.4fr_1fr_1fr_1fr] gap-4 pb-3 text-[10px] uppercase tracking-[0.2em] text-dim">
              <span>Order</span>
              <span>Buyer</span>
              <span>Country</span>
              <span>Total</span>
              <span>Status</span>
            </div>
            {orders.map((order) => (
              <div
                key={order.id}
                className="grid grid-cols-[1fr_1.4fr_1fr_1fr_1fr] items-center gap-4 border-t border-line py-3.5 text-[12.5px]"
              >
                <span>{order.order_number}</span>
                <span className="text-muted">
                  {order.buyer_name}
                  <span className="block text-[11px] text-dim">
                    {order.buyer_email}
                  </span>
                </span>
                <span className="text-muted">{order.ship_country ?? "—"}</span>
                <span>{money(order.total_usd)}</span>
                <span>
                  <span
                    className={`border px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] ${CHIP[order.status] ?? "border-line text-dim"}`}
                  >
                    {order.status}
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
