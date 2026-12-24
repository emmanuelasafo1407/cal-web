import { cookies } from "next/headers";
import Link from "next/link";
import { db } from "@/lib/db";
import { resolveProductImageUrl } from "@/lib/productUtils";
import AdminTerminalTabs from "@/components/AdminTerminalTabs";
import AdminLoginForm from "@/components/AdminLoginForm";
import { Lock, ExternalLink } from "lucide-react";

export const revalidate = 0;

export default async function AdminPage() {
  const cookieStore = await cookies();
  const isAuthenticated =
    cookieStore.get("admin_session_token")?.value === "active_authenticated_state";

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#F8FAFC] text-slate-900">
        <div className="w-full max-w-md floating-card rounded-3xl p-7 sm:p-9 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2.5">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl text-[#1E1B7A] border border-indigo-100 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black text-[#1E1B7A]">Store Admin Login</h2>
            <p className="text-xs text-slate-500 max-w-xs">
              Enter your username and password to manage orders, products, and sales.
            </p>
          </div>

          <AdminLoginForm />

          <div className="pt-2 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="text-xs font-bold text-slate-500 hover:text-[#1E1B7A] transition"
            >
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [baseOrders, orderItemsFeed, allProducts, allPortfolio] = await Promise.all([
    db.order.findMany({
      orderBy: { createdAt: "desc" },
    }),
    db.orderItem.findMany({
      include: {
        product: true,
      },
    }),
    db.product.findMany({
      orderBy: { createdAt: "desc" },
    }),
    db.portfolioItem.findMany({
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const formattedOrders = baseOrders.map((order) => {
    const matchedItems = orderItemsFeed.filter((item) => item.orderId === order.id);

    return {
      id: order.id,
      customerName: order.customerName || "Customer",
      email: order.email || "No email",
      phone: order.phone || "No phone",
      paymentMethod: order.paymentMethod || "PAY_ON_DELIVERY",
      paymentReference: order.paymentReference || null,
      paymentStatus: order.paymentStatus || "PENDING",
      status: order.status || "PENDING",
      totalAmount: Number(order.totalAmount || 0),
      deliveryAddress: order.deliveryAddress || "Not specified",
      createdAt: order.createdAt.toISOString(),
      items: matchedItems.map((it) => {
        let parsedCustomData = undefined;
        if (it.customData) {
          try {
            parsedCustomData =
              typeof it.customData === "string" ? JSON.parse(it.customData) : it.customData;
          } catch {
            parsedCustomData = undefined;
          }
        }

        return {
          id: it.id,
          title: it.product?.title || parsedCustomData?.title || "Store Item",
          price: Number(it.price || 0),
          quantity: it.quantity || 1,
          category: it.product?.category || "other",
          imageUrl: resolveProductImageUrl(it.product?.imageUrls),
          customData: parsedCustomData,
        };
      }),
    };
  });

  const formattedProducts = allProducts.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description || "",
    price: Number(p.price),
    category: p.category,
    stockQuantity: p.stockQuantity,
    imageUrl: resolveProductImageUrl(p.imageUrls),
  }));

  const formattedPortfolio = allPortfolio.map((pf) => ({
    id: pf.id,
    title: pf.title,
    description: pf.description ?? "",
    category: pf.category,
    imageUrlBefore: pf.imageUrlBefore || undefined,
    imageUrlAfter: pf.imageUrlAfter || undefined,
    videoUrl: pf.videoUrl || undefined,
  }));

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-12 w-full overflow-x-hidden">
      {/* Clean White Admin Header */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-10 py-4 mb-5 shadow-2xs w-full">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1E1B7A] flex items-center justify-center text-white font-black text-xs shrink-0">
              CAL
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF6B1A]">
                Constant A. Liberty Ventures
              </p>
              <h1 className="text-xl sm:text-2xl font-black text-[#1E1B7A] leading-tight">
                Store Admin Dashboard
              </h1>
            </div>
          </div>

          <Link
            href="/"
            target="_blank"
            className="floating-chip inline-flex items-center gap-1.5 text-[#1E1B7A] hover:bg-[#1E1B7A] hover:text-white font-bold text-xs px-4 py-2.5"
          >
            <span>View Live Shop</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 w-full">
        <AdminTerminalTabs
          orders={formattedOrders}
          products={formattedProducts}
          portfolio={formattedPortfolio}
        />
      </div>
    </div>
  );
}
