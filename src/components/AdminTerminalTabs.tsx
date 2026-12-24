"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Package,
  Search,
  MessageCircle,
  PhoneCall,
  Plus,
  Minus,
  Edit,
  Trash2,
  Eye,
  X,
  Download,
  BarChart3,
  Users,
  CheckCircle2,
  Grid,
  Image as ImageIcon,
  LogOut,
  DollarSign,
  ShoppingBag,
  ExternalLink,
  Clock,
  AlertTriangle,
} from "lucide-react";
import CldUploader from "@/components/CldUploader";
import { getCategoryMeta } from "@/lib/productUtils";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface CustomItemData {
  title?: string;
  category?: string;
  teamName?: string;
  season?: string;
  kitType?: string;
  size?: string;
  customized?: string;
  printedName?: string;
  printedNumber?: string;
  [key: string]: unknown;
}

interface OrderItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  category?: string;
  imageUrl?: string;
  customData?: CustomItemData;
}

interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  paymentMethod: string;
  paymentReference?: string | null;
  paymentStatus: string;
  status: string;
  totalAmount: number;
  deliveryAddress: string;
  createdAt: string;
  items: OrderItem[];
}

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  stockQuantity: number;
  imageUrl: string;
}

interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrlBefore?: string;
  imageUrlAfter?: string;
  videoUrl?: string;
}

interface AdminTerminalTabsProps {
  orders: Order[];
  products?: Product[];
  portfolio?: PortfolioItem[];
}

type MainTab = "ANALYTICS" | "ORDERS" | "CATALOG" | "SHOWROOM" | "CRM";

export default function AdminTerminalTabs({
  orders = [],
  products = [],
  portfolio = [],
}: AdminTerminalTabsProps) {
  const router = useRouter();

  // Default to Overview & Charts so admin sees business performance right away
  const [activeMainTab, setActiveMainTab] = useState<MainTab>("ANALYTICS");
  const [orderFilter, setOrderFilter] = useState<
    "ALL" | "PAID" | "DELIVERY" | "PENDING" | "COMPLETED"
  >("ALL");
  const [productFilter, setProductFilter] = useState<"ALL" | "LOW" | "OUT">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");

  // Local State
  const [localOrders, setLocalOrders] = useState<Order[]>(orders);
  const [localProducts, setLocalProducts] = useState<Product[]>(products);
  const [localPortfolio, setLocalPortfolio] = useState<PortfolioItem[]>(portfolio);

  // Modals
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddPortfolioOpen, setIsAddPortfolioOpen] = useState(false);
  const [viewingPortfolio, setViewingPortfolio] = useState<PortfolioItem | null>(null);
  const [editingPortfolio, setEditingPortfolio] = useState<PortfolioItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Upload states
  const [newProductImgUrl, setNewProductImgUrl] = useState("");
  const [editProductImgUrl, setEditProductImgUrl] = useState("");
  const [selectedShowroomCategory, setSelectedShowroomCategory] = useState("graphics");
  const [pfImgBefore, setPfImgBefore] = useState("");
  const [pfImgAfter, setPfImgAfter] = useState("");
  const [pfVideoUrl, setPfVideoUrl] = useState("");
  const [editPfImgBefore, setEditPfImgBefore] = useState("");
  const [editPfImgAfter, setEditPfImgAfter] = useState("");
  const [editPfVideoUrl, setEditPfVideoUrl] = useState("");

  // Filter Orders
  const filteredOrders = localOrders.filter((order) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      order.customerName.toLowerCase().includes(query) ||
      order.phone.includes(query) ||
      order.email.toLowerCase().includes(query) ||
      order.id.toLowerCase().includes(query) ||
      (order.paymentReference && order.paymentReference.toLowerCase().includes(query));

    if (!matchesSearch) return false;
    if (orderFilter === "ALL") return true;
    if (orderFilter === "PAID") return order.paymentStatus === "PAID";
    if (orderFilter === "DELIVERY") return order.paymentMethod === "PAY_ON_DELIVERY";
    if (orderFilter === "PENDING") return order.status === "PENDING";
    if (orderFilter === "COMPLETED") return order.status === "COMPLETED";
    return true;
  });

  // Filter Products
  const lowStockProducts = localProducts.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= 3);
  const outOfStockProducts = localProducts.filter((p) => p.stockQuantity <= 0);

  const filteredProducts = localProducts.filter((p) => {
    const q = productSearch.toLowerCase().trim();
    const matchesQuery =
      !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    if (!matchesQuery) return false;
    if (productFilter === "LOW") return p.stockQuantity > 0 && p.stockQuantity <= 3;
    if (productFilter === "OUT") return p.stockQuantity <= 0;
    return true;
  });

  // Metrics & Charts Math
  const totalGrossRevenue = localOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const paidOnlineOrders = localOrders.filter((o) => o.paymentStatus === "PAID");
  const paidOnlineRevenue = paidOnlineOrders.reduce(
    (sum, o) => sum + Number(o.totalAmount || 0),
    0
  );
  const deliveryOrders = localOrders.filter((o) => o.paymentMethod === "PAY_ON_DELIVERY");
  const deliveryPendingRevenue = deliveryOrders
    .filter((o) => o.paymentStatus !== "PAID")
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const completedOrdersCount = localOrders.filter((o) => o.status === "COMPLETED").length;
  const pendingOrdersCount = localOrders.filter((o) => o.status === "PENDING").length;
  const uniqueCustomersCount = new Set(localOrders.map((o) => o.phone)).size;

  // 1. Revenue Over Time Chart
  const revenueTrendMap: Record<string, { date: string; revenue: number; orders: number }> = {};
  const sortedOrdersForChart = [...localOrders].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  sortedOrdersForChart.forEach((o) => {
    const d = new Date(o.createdAt);
    const dateLabel = isNaN(d.getTime())
      ? "Recent"
      : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    if (!revenueTrendMap[dateLabel]) {
      revenueTrendMap[dateLabel] = { date: dateLabel, revenue: 0, orders: 0 };
    }
    revenueTrendMap[dateLabel].revenue += Number(o.totalAmount || 0);
    revenueTrendMap[dateLabel].orders += 1;
  });
  const revenueChartData = Object.values(revenueTrendMap);
  const finalRevenueChartData =
    revenueChartData.length > 0
      ? revenueChartData
      : [
          { date: "Mon", revenue: 0, orders: 0 },
          { date: "Tue", revenue: 0, orders: 0 },
        ];

  // 2. Order & Payment Breakdown Donut
  const pendingDeliveryCount = deliveryOrders.filter((o) => o.paymentStatus !== "PAID").length;
  const orderStatusChartData = [
    { name: "Paid Online", value: paidOnlineOrders.length, color: "#059669" },
    { name: "Pay on Delivery", value: pendingDeliveryCount, color: "#F59E0B" },
    { name: "Completed", value: completedOrdersCount, color: "#1E1B7A" },
  ].filter((item) => item.value > 0);

  const finalOrderStatusData =
    orderStatusChartData.length > 0
      ? orderStatusChartData
      : [{ name: "No Orders Yet", value: 1, color: "#CBD5E1" }];

  // 3. Stock Levels Chart (Top 8 lowest or active products)
  const productStockData = [...localProducts]
    .sort((a, b) => a.stockQuantity - b.stockQuantity)
    .slice(0, 8)
    .map((p) => ({
      name: p.title.length > 13 ? p.title.slice(0, 13) + "..." : p.title,
      stock: p.stockQuantity,
    }));

  // 4. Sales by Category Bar Chart
  const categoryRevenueMap: Record<string, number> = {};
  localOrders.forEach((order) => {
    order.items.forEach((item) => {
      const meta = getCategoryMeta(item.category || "other");
      const label = meta.label.split(" ")[0];
      categoryRevenueMap[label] =
        (categoryRevenueMap[label] || 0) + Number(item.price) * item.quantity;
    });
  });
  const categoryChartData =
    Object.keys(categoryRevenueMap).length > 0
      ? Object.entries(categoryRevenueMap).map(([name, revenue]) => ({ name, revenue }))
      : [
          { name: "Paid Online", revenue: paidOnlineRevenue },
          { name: "On Delivery", revenue: deliveryPendingRevenue },
        ];

  // Customer Directory filtered
  const customerPhones = Array.from(new Set(localOrders.map((o) => o.phone))).filter((phone) => {
    const q = customerSearch.toLowerCase().trim();
    if (!q) return true;
    const customerOrder = localOrders.find((o) => o.phone === phone);
    return (
      phone.toLowerCase().includes(q) ||
      (customerOrder?.customerName.toLowerCase().includes(q) ?? false) ||
      (customerOrder?.email.toLowerCase().includes(q) ?? false)
    );
  });

  // CSV Export
  const exportToCSV = () => {
    const headers = [
      "Order ID,Customer Name,Phone,Email,Payment Method,Payment Reference,Payment Status,Order Status,Total (GHS),Delivery Address,Date",
    ];
    const rows = localOrders.map(
      (o) =>
        `"${o.id.slice(0, 8)}","${o.customerName}","${o.phone}","${o.email}","${o.paymentMethod}","${
          o.paymentReference || "N/A"
        }","${o.paymentStatus}","${o.status}",${o.totalAmount},"${o.deliveryAddress.replace(
          /"/g,
          '""'
        )}","${new Date(o.createdAt).toLocaleDateString()}"`
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `CAL_VENTURES_ORDERS_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleLogout = () => {
    document.cookie = "admin_session_token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
    window.location.reload();
  };

  // ORDER HANDLERS
  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setLocalOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
      } else {
        alert("Could not update order status.");
      }
    } catch {
      alert("Error updating order status.");
    }
  };

  const handleUpdatePaymentStatus = async (orderId: string, newPaymentStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: newPaymentStatus }),
      });
      if (res.ok) {
        setLocalOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, paymentStatus: newPaymentStatus } : o))
        );
      } else {
        alert("Could not update payment status.");
      }
    } catch {
      alert("Error updating payment status.");
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm("Delete this order record permanently?")) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
      if (res.ok) {
        setLocalOrders((prev) => prev.filter((o) => o.id !== orderId));
      } else {
        alert("Failed to delete order.");
      }
    } catch {
      alert("Error deleting order.");
    }
  };

  // PRODUCT HANDLERS
  const handleQuickStockChange = async (product: Product, delta: number) => {
    const nextStock = Math.max(0, product.stockQuantity + delta);
    setLocalProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, stockQuantity: nextStock } : p))
    );
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockQuantity: nextStock }),
      });
      if (!res.ok) {
        // Revert on error
        setLocalProducts((prev) =>
          prev.map((p) =>
            p.id === product.id ? { ...p, stockQuantity: product.stockQuantity } : p
          )
        );
        alert("Failed to update stock.");
      }
    } catch {
      alert("Error updating stock.");
    }
  };

  const handleCreateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    const payload = {
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      price: Number(formData.get("price")),
      stockQuantity: Number(formData.get("stockQuantity")),
      category: String(formData.get("category")),
      imageUrl: newProductImgUrl || "/shop-day.jpeg",
    };

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.error || "Failed to save product.");
        return;
      }

      const data = await res.json();
      const created = data.product || { ...payload, id: `prod-${Date.now()}` };
      setLocalProducts((prev) => [
        {
          id: created.id,
          title: created.title,
          description: created.description || "",
          price: Number(created.price),
          category: created.category,
          stockQuantity: created.stockQuantity,
          imageUrl: newProductImgUrl || "/shop-day.jpeg",
        },
        ...prev,
      ]);
      setIsAddProductOpen(false);
      setNewProductImgUrl("");
      router.refresh();
    } catch (err) {
      console.error("CREATE_PRODUCT_ERROR:", err);
      alert("Error saving product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingProduct) return;
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    const payload = {
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      price: Number(formData.get("price")),
      stockQuantity: Number(formData.get("stockQuantity")),
      category: String(formData.get("category")),
      imageUrl: editProductImgUrl || editingProduct.imageUrl,
    };

    try {
      const res = await fetch(`/api/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        alert("Failed to update product.");
        return;
      }

      setLocalProducts((prev) =>
        prev.map((p) => (p.id === editingProduct.id ? { ...p, ...payload } : p))
      );
      setEditingProduct(null);
      setEditProductImgUrl("");
      router.refresh();
    } catch (err) {
      console.error("UPDATE_PRODUCT_ERROR:", err);
      alert("Error updating product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Delete this product from your store?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLocalProducts((prev) => prev.filter((p) => p.id !== id));
        router.refresh();
      } else {
        alert("Failed to delete product.");
      }
    } catch {
      alert("Error deleting product.");
    }
  };

  // SHOWROOM HANDLERS
  const handleCreatePortfolio = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    const payload = {
      title: String(formData.get("title") || "").trim(),
      category: selectedShowroomCategory,
      description: String(formData.get("description") || "").trim(),
      imageUrlBefore: pfImgBefore || undefined,
      imageUrlAfter: pfImgAfter || undefined,
      videoUrl: pfVideoUrl || undefined,
    };

    try {
      const res = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        alert("Failed to add showroom item.");
        return;
      }

      const data = await res.json();
      setLocalPortfolio((prev) => [data.item || { ...payload, id: `pf-${Date.now()}` }, ...prev]);
      setIsAddPortfolioOpen(false);
      setPfImgBefore("");
      setPfImgAfter("");
      setPfVideoUrl("");
      router.refresh();
    } catch (err) {
      console.error("CREATE_PORTFOLIO_ERROR:", err);
      alert("Error adding showroom item.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePortfolio = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPortfolio) return;
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    const payload = {
      title: String(formData.get("title") || "").trim(),
      category: String(formData.get("category") || editingPortfolio.category),
      description: String(formData.get("description") || "").trim(),
      imageUrlBefore: editPfImgBefore || editingPortfolio.imageUrlBefore || undefined,
      imageUrlAfter: editPfImgAfter || editingPortfolio.imageUrlAfter || undefined,
      videoUrl: editPfVideoUrl || editingPortfolio.videoUrl || undefined,
    };

    try {
      const res = await fetch(`/api/portfolio/${editingPortfolio.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        alert("Failed to update showroom item.");
        return;
      }

      setLocalPortfolio((prev) =>
        prev.map((item) => (item.id === editingPortfolio.id ? { ...item, ...payload } : item))
      );
      setEditingPortfolio(null);
      router.refresh();
    } catch (err) {
      console.error("UPDATE_PORTFOLIO_ERROR:", err);
      alert("Error updating showroom item.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    if (!confirm("Delete this showroom item permanently?")) return;
    try {
      const res = await fetch(`/api/portfolio/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLocalPortfolio((prev) => prev.filter((item) => item.id !== id));
        router.refresh();
      } else {
        alert("Failed to delete item.");
      }
    } catch {
      alert("Error deleting item.");
    }
  };

  const navTabs = [
    { id: "ANALYTICS" as const, label: "Overview & Charts", icon: BarChart3 },
    { id: "ORDERS" as const, label: "Orders", icon: Package, count: localOrders.length },
    { id: "CATALOG" as const, label: "Products", icon: Grid, count: localProducts.length },
    { id: "SHOWROOM" as const, label: "Showroom", icon: ImageIcon, count: localPortfolio.length },
    { id: "CRM" as const, label: "Customers", icon: Users, count: uniqueCustomersCount },
  ];

  return (
    <div className="space-y-5 w-full min-w-0">
      {/* MOBILE HORIZONTAL NAVIGATION */}
      <div className="lg:hidden w-full overflow-x-auto pb-2 scrollbar-none">
        <div className="flex items-center gap-2 w-max">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeMainTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveMainTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition shrink-0 ${
                  isActive
                    ? "bg-[#1E1B7A] text-white shadow-sm"
                    : "floating-chip text-slate-700"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-lg ${
                      isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
          <button
            onClick={handleLogout}
            className="floating-chip flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-red-600 whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" /> Log Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full min-w-0">
        {/* DESKTOP LEFT SIDEBAR */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-6">
          <div className="floating-card rounded-3xl p-5 flex flex-col justify-between min-h-[72vh]">
            <div className="space-y-4">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 px-3">
                Store Menu
              </p>
              <nav className="space-y-1.5">
                {navTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeMainTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveMainTab(tab.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition ${
                        isActive
                          ? "bg-[#1E1B7A] text-white shadow-sm"
                          : "text-slate-600 hover:text-[#1E1B7A] hover:bg-slate-100"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{tab.label}</span>
                      </div>
                      {tab.count !== undefined && (
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                            isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2.5">
              {outOfStockProducts.length + lowStockProducts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveMainTab("CATALOG");
                    setProductFilter("LOW");
                  }}
                  className="w-full text-left bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-2xl p-3 text-xs transition"
                >
                  <p className="font-extrabold text-amber-800 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Stock Attention Needed
                  </p>
                  <p className="text-[11px] text-amber-700 mt-0.5">
                    {outOfStockProducts.length} out of stock &bull; {lowStockProducts.length} running low
                  </p>
                </button>
              )}

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold text-xs p-3 rounded-2xl transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* RIGHT MAIN WORKSPACE */}
        <main className="col-span-1 lg:col-span-9 space-y-6 min-w-0 w-full">
          {/* TAB 1: OVERVIEW & CHARTS */}
          {activeMainTab === "ANALYTICS" && (
            <div className="space-y-6 animate-fade-in">
              {/* Top Action Header Card */}
              <div className="floating-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#1E1B7A]">
                    Store Overview &amp; Sales Charts
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Track orders, revenue, stock levels, and payment collections.
                  </p>
                </div>
                <button
                  onClick={exportToCSV}
                  className="bg-[#1E1B7A] hover:bg-[#FF6B1A] text-white font-bold text-xs px-4 py-2.5 rounded-full flex items-center gap-2 transition shadow-xs shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Orders CSV</span>
                </button>
              </div>

              {/* 6 Crisp Floating KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
                <div className="floating-card rounded-2xl p-4 sm:p-5 space-y-2 border-t-4 border-t-[#1E1B7A]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">Total Sales</span>
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 text-[#1E1B7A] flex items-center justify-center">
                      <DollarSign className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-xl sm:text-2xl font-mono font-black text-[#1E1B7A]">
                    GH₵ {totalGrossRevenue.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {localOrders.length} total order(s)
                  </p>
                </div>

                <div className="floating-card rounded-2xl p-4 sm:p-5 space-y-2 border-t-4 border-t-emerald-600">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">Paid Online</span>
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-xl sm:text-2xl font-mono font-black text-emerald-600">
                    GH₵ {paidOnlineRevenue.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {paidOnlineOrders.length} paid via MoMo / Card
                  </p>
                </div>

                <div className="floating-card rounded-2xl p-4 sm:p-5 space-y-2 border-t-4 border-t-amber-500">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">Pay on Delivery</span>
                    <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-xl sm:text-2xl font-mono font-black text-amber-600">
                    GH₵ {deliveryPendingRevenue.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {pendingDeliveryCount} awaiting cash/MoMo on arrival
                  </p>
                </div>

                <div className="floating-card rounded-2xl p-4 sm:p-5 space-y-2 border-t-4 border-t-sky-600">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">Orders Completed</span>
                    <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-xl sm:text-2xl font-mono font-black text-[#1E1B7A]">
                    {completedOrdersCount}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {pendingOrdersCount} pending fulfillment
                  </p>
                </div>

                <div className="floating-card rounded-2xl p-4 sm:p-5 space-y-2 border-t-4 border-t-[#FF6B1A]">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">Stock Alerts</span>
                    <div className="w-8 h-8 rounded-xl bg-orange-50 text-[#FF6B1A] flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-xl sm:text-2xl font-mono font-black text-[#FF6B1A]">
                    {lowStockProducts.length + outOfStockProducts.length}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {outOfStockProducts.length} sold out &bull; {lowStockProducts.length} low stock
                  </p>
                </div>

                <div className="floating-card rounded-2xl p-4 sm:p-5 space-y-2 border-t-4 border-t-violet-600">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">Customers</span>
                    <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-xl sm:text-2xl font-mono font-black text-[#1E1B7A]">
                    {uniqueCustomersCount}
                  </p>
                  <p className="text-[11px] text-slate-500">Unique buyer phone numbers</p>
                </div>
              </div>

              {/* CHARTS ROW 1: Revenue Area Chart & Order Status Donut */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 floating-card rounded-3xl p-5 sm:p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-sm sm:text-base font-black text-[#1E1B7A]">
                        Revenue Over Time
                      </h3>
                      <p className="text-xs text-slate-500">Daily order sales in GH₵</p>
                    </div>
                    <span className="text-[11px] bg-indigo-50 text-[#1E1B7A] px-3 py-1 rounded-full font-bold">
                      GH₵ Sales
                    </span>
                  </div>

                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={finalRevenueChartData}
                        margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="indigoFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#1E1B7A" stopOpacity={0.22} />
                            <stop offset="95%" stopColor="#1E1B7A" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis
                          dataKey="date"
                          stroke="#64748B"
                          fontSize={11}
                          tickLine={false}
                        />
                        <YAxis
                          stroke="#64748B"
                          fontSize={11}
                          tickLine={false}
                          tickFormatter={(val) => `GH₵${val}`}
                        />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-white border border-slate-200 p-3 rounded-xl shadow-lg text-xs space-y-1">
                                  <p className="font-bold text-slate-600">{label}</p>
                                  <p className="text-[#1E1B7A] font-mono font-black text-sm">
                                    GH₵ {Number(payload[0].value || 0).toFixed(2)}
                                  </p>
                                  {payload[0].payload?.orders !== undefined && (
                                    <p className="text-[11px] text-slate-500">
                                      {payload[0].payload.orders} order(s)
                                    </p>
                                  )}
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#1E1B7A"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#indigoFill)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-4 floating-card rounded-3xl p-5 sm:p-6 space-y-4 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-[#1E1B7A]">
                      Payment &amp; Order Mix
                    </h3>
                    <p className="text-xs text-slate-500">Orders by current status</p>
                  </div>

                  <div className="h-48 w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={finalOrderStatusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={70}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {finalOrderStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="bg-white border border-slate-200 p-2.5 rounded-xl shadow-md text-xs">
                                  <span className="font-bold text-slate-700">{d.name}: </span>
                                  <span className="font-mono font-black text-[#1E1B7A]">
                                    {d.value}
                                  </span>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    {finalOrderStatusData.map((item) => (
                      <div key={item.name} className="flex justify-between items-center text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-slate-600 font-semibold">{item.name}</span>
                        </div>
                        <span className="font-mono font-bold text-[#1E1B7A]">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* CHARTS ROW 2: Inventory Stock Levels & Category Sales */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 floating-card rounded-3xl p-5 sm:p-6 space-y-4">
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-[#1E1B7A]">
                      Lowest Stock Products
                    </h3>
                    <p className="text-xs text-slate-500">
                      Red bars show items with 3 or fewer units left
                    </p>
                  </div>

                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={productStockData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 25 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis
                          dataKey="name"
                          stroke="#64748B"
                          fontSize={10}
                          tickLine={false}
                          interval={0}
                          angle={-15}
                          textAnchor="end"
                        />
                        <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="bg-white border border-slate-200 p-2.5 rounded-xl shadow-md text-xs space-y-0.5">
                                  <p className="font-bold text-[#1E1B7A]">{d.name}</p>
                                  <p
                                    className={`font-mono font-bold ${
                                      d.stock <= 3 ? "text-red-600" : "text-emerald-600"
                                    }`}
                                  >
                                    {d.stock} unit(s) left
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="stock" radius={[6, 6, 0, 0]}>
                          {productStockData.map((entry, index) => (
                            <Cell
                              key={`stock-cell-${index}`}
                              fill={entry.stock <= 3 ? "#EF4444" : "#FF6B1A"}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-5 floating-card rounded-3xl p-5 sm:p-6 space-y-4">
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-[#1E1B7A]">
                      Revenue by Category
                    </h3>
                    <p className="text-xs text-slate-500">Sales earned across item types</p>
                  </div>

                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={categoryChartData}
                        margin={{ top: 10, right: 10, left: -10, bottom: 10 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                        <YAxis
                          stroke="#64748B"
                          fontSize={11}
                          tickLine={false}
                          tickFormatter={(val) => `GH₵${val}`}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const d = payload[0].payload;
                              return (
                                <div className="bg-white border border-slate-200 p-2.5 rounded-xl shadow-md text-xs">
                                  <p className="font-bold text-[#1E1B7A]">{d.name}</p>
                                  <p className="font-mono font-black text-[#FF6B1A]">
                                    GH₵ {Number(d.revenue).toFixed(2)}
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="revenue" radius={[6, 6, 0, 0]} fill="#059669" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Quick Recent Orders + Low Stock Action Row */}
              <div className="floating-card rounded-3xl p-5 sm:p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-[#1E1B7A]">Recent Orders</h3>
                    <p className="text-xs text-slate-500">Latest customer purchases</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveMainTab("ORDERS")}
                    className="text-xs font-bold text-[#FF6B1A] hover:underline"
                  >
                    Manage All Orders
                  </button>
                </div>

                {localOrders.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4">No orders have been placed yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {localOrders.slice(0, 5).map((o) => (
                      <div
                        key={o.id}
                        className="flex flex-col sm:flex-row justify-between sm:items-center p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl gap-2"
                      >
                        <div>
                          <p className="text-xs font-black text-[#1E1B7A] uppercase">
                            {o.customerName}{" "}
                            <span className="font-mono text-slate-400 font-normal">
                              #{o.id.slice(0, 6)}
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono">
                            {o.phone} &bull; {new Date(o.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                              o.paymentStatus === "PAID"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {o.paymentStatus === "PAID" ? "Paid" : "Payment Pending"}
                          </span>
                          <span className="text-xs font-mono font-black text-[#1E1B7A]">
                            GH₵ {Number(o.totalAmount).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: ORDERS */}
          {activeMainTab === "ORDERS" && (
            <div className="floating-card rounded-3xl p-4 sm:p-7 space-y-6 animate-fade-in w-full min-w-0 overflow-hidden">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: "ALL" as const, label: `All (${localOrders.length})` },
                    { id: "PENDING" as const, label: "Pending" },
                    { id: "PAID" as const, label: `Paid Online (${paidOnlineOrders.length})` },
                    {
                      id: "DELIVERY" as const,
                      label: `Pay on Delivery (${deliveryOrders.length})`,
                    },
                    { id: "COMPLETED" as const, label: "Completed" },
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setOrderFilter(filter.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                        orderFilter === filter.id
                          ? "bg-[#1E1B7A] text-white shadow-xs"
                          : "floating-chip text-slate-700 hover:text-[#1E1B7A]"
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-60">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, phone, ref..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-8 py-2 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1E1B7A]"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-slate-200 rounded-3xl space-y-2">
                  <Package className="w-10 h-10 text-slate-400 mx-auto" />
                  <p className="text-xs font-bold text-slate-500">
                    No orders match your search or filter.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((ord) => {
                    const isPaid = ord.paymentStatus === "PAID";
                    const isDelivery = ord.paymentMethod === "PAY_ON_DELIVERY";

                    return (
                      <div
                        key={ord.id}
                        className="bg-slate-50/70 border border-slate-200 rounded-3xl p-5 space-y-4"
                      >
                        <div className="flex flex-wrap justify-between items-start gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-mono text-slate-500 uppercase">
                                Order #{ord.id.slice(0, 8)}
                              </span>

                              <span
                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                  isPaid
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {isPaid
                                  ? "Paid Online"
                                  : isDelivery
                                  ? "Pay on Delivery (Unpaid)"
                                  : "Payment Pending"}
                              </span>

                              <span
                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                                  ord.status === "COMPLETED"
                                    ? "bg-indigo-100 text-[#1E1B7A]"
                                    : ord.status === "CANCELLED"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-slate-200 text-slate-700"
                                }`}
                              >
                                {ord.status}
                              </span>
                            </div>

                            <h3 className="text-base font-black text-[#1E1B7A]">
                              {ord.customerName}
                            </h3>

                            <p className="text-xs font-mono text-[#FF6B1A] font-bold">
                              {ord.phone} &bull; {ord.email}
                            </p>

                            <p className="text-xs text-slate-600">
                              <strong className="text-slate-800">Delivery Address:</strong>{" "}
                              {ord.deliveryAddress}
                            </p>

                            {ord.paymentReference && (
                              <p className="text-[11px] font-mono text-emerald-700">
                                Payment Ref: {ord.paymentReference}
                              </p>
                            )}

                            <p className="text-[10px] text-slate-400 font-mono">
                              {new Date(ord.createdAt).toLocaleString()}
                            </p>
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] font-bold uppercase text-slate-400 block">
                              Total
                            </span>
                            <span className="text-xl font-mono font-black text-[#1E1B7A]">
                              GH₵ {Number(ord.totalAmount).toFixed(2)}
                            </span>
                          </div>
                        </div>

                        {/* Items in Order */}
                        <div className="border-t border-slate-200 pt-3 space-y-2">
                          {ord.items.map((item) => (
                            <div
                              key={item.id}
                              className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-wrap justify-between items-center gap-3 text-xs"
                            >
                              <div className="flex items-center gap-3">
                                {item.imageUrl && (
                                  <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                                    <Image
                                      src={item.imageUrl}
                                      alt={item.title}
                                      fill
                                      unoptimized
                                      className="object-cover"
                                    />
                                  </div>
                                )}
                                <div>
                                  <p className="font-bold text-[#1E1B7A]">{item.title}</p>
                                  {item.customData && (
                                    <div className="text-[10px] text-slate-500 font-mono mt-0.5 flex flex-wrap gap-1">
                                      {Object.entries(item.customData).map(([k, v]) => (
                                        <span
                                          key={k}
                                          className="bg-slate-100 px-1.5 py-0.5 rounded"
                                        >
                                          <strong className="capitalize">{k}:</strong> {String(v)}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <span className="font-mono font-bold text-[#1E1B7A]">
                                GH₵ {Number(item.price).toFixed(2)} × {item.quantity}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Controls */}
                        <div className="border-t border-slate-200 pt-3 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={ord.status}
                              onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                              className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-[#1E1B7A] font-bold focus:outline-none"
                            >
                              <option value="PENDING">Order: Pending</option>
                              <option value="PROCESSING">Order: Processing</option>
                              <option value="COMPLETED">Order: Completed</option>
                              <option value="CANCELLED">Order: Cancelled</option>
                            </select>

                            <select
                              value={ord.paymentStatus}
                              onChange={(e) => handleUpdatePaymentStatus(ord.id, e.target.value)}
                              className={`border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none ${
                                ord.paymentStatus === "PAID"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-amber-50 text-amber-800 border-amber-200"
                              }`}
                            >
                              <option value="PENDING">Payment: Unpaid</option>
                              <option value="PAID">Payment: Paid</option>
                            </select>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={`tel:${ord.phone}`}
                              className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-[#1E1B7A] border border-slate-300 font-bold text-xs px-3.5 py-2 rounded-full transition"
                            >
                              <PhoneCall className="w-3.5 h-3.5 text-[#FF6B1A]" />
                              <span>Call</span>
                            </a>

                            <a
                              href={`https://wa.me/233${ord.phone.replace(
                                /^0/,
                                ""
                              )}?text=Hello%20${encodeURIComponent(
                                ord.customerName
                              )},%20your%20Constant%20A.%20Liberty%20order%20%23${ord.id.slice(
                                0,
                                8
                              )}%20is%20${ord.status.toLowerCase()}.`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-full transition"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </a>

                            <button
                              onClick={() => handleDeleteOrder(ord.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-full transition"
                              title="Delete order"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PRODUCTS */}
          {activeMainTab === "CATALOG" && (
            <div className="floating-card rounded-3xl p-4 sm:p-7 space-y-5 animate-fade-in w-full min-w-0 overflow-hidden">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#1E1B7A]">
                    Products &amp; Stock Control
                  </h2>
                  <p className="text-xs text-slate-500">
                    Add items, adjust prices, or quickly update stock with + and -.
                  </p>
                </div>
                <button
                  onClick={() => setIsAddProductOpen(true)}
                  className="bg-[#FF6B1A] hover:bg-[#e85d10] text-white font-bold text-xs px-5 py-3 rounded-xl flex items-center gap-2 transition shadow-xs shrink-0"
                >
                  <Plus className="w-4 h-4" /> Add Product
                </button>
              </div>

              {/* Filter + Search */}
              <div className="flex flex-col sm:flex-row justify-between gap-3 w-full min-w-0">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "ALL" as const, label: `All (${localProducts.length})` },
                    { id: "LOW" as const, label: `Low Stock (${lowStockProducts.length})` },
                    { id: "OUT" as const, label: `Out of Stock (${outOfStockProducts.length})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setProductFilter(f.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                        productFilter === f.id
                          ? "bg-[#1E1B7A] text-white shadow-xs"
                          : "floating-chip text-slate-700 hover:text-[#1E1B7A]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-60">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search products..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-base sm:text-xs text-slate-900 focus:outline-none focus:border-[#1E1B7A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 w-full min-w-0">
                {filteredProducts.map((p) => {
                  const isOutOfStock = p.stockQuantity <= 0;
                  const meta = getCategoryMeta(p.category);
                  return (
                    <div
                      key={p.id}
                      className="bg-slate-50/70 border border-slate-200 rounded-2xl p-3 sm:p-4 flex gap-3 items-center w-full min-w-0 overflow-hidden"
                    >
                      <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0">
                        <Image
                          src={p.imageUrl}
                          alt={p.title}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg border max-w-full truncate ${meta.badgeBg} ${meta.badgeText}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotColor}`} />
                          <span className="truncate">{meta.label}</span>
                        </span>
                        <h4 className="text-xs sm:text-sm font-black text-[#1E1B7A] line-clamp-2 break-words leading-snug">
                          {p.title}
                        </h4>
                        <p className="text-xs font-mono font-black text-[#FF6B1A]">
                          GH₵ {p.price.toFixed(2)}
                        </p>

                        {/* Quick Stock Adjuster */}
                        <div className="flex items-center pt-0.5">
                          <div className="inline-flex items-center bg-white border border-slate-200 rounded-lg overflow-hidden">
                            <button
                              type="button"
                              onClick={() => handleQuickStockChange(p, -1)}
                              disabled={p.stockQuantity <= 0}
                              className="p-1.5 hover:bg-slate-100 text-slate-600 disabled:opacity-30"
                              title="Decrease stock by 1"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span
                              className={`px-2 text-[11px] font-mono font-bold whitespace-nowrap ${
                                isOutOfStock
                                  ? "text-red-600"
                                  : p.stockQuantity <= 3
                                  ? "text-amber-600"
                                  : "text-emerald-700"
                              }`}
                            >
                              {p.stockQuantity} left
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickStockChange(p, 1)}
                              className="p-1.5 hover:bg-slate-100 text-slate-600"
                              title="Increase stock by 1"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5 shrink-0">
                        <button
                          onClick={() => {
                            setEditingProduct(p);
                            setEditProductImgUrl(p.imageUrl);
                          }}
                          className="floating-chip p-2 text-slate-600 hover:bg-[#1E1B7A] hover:text-white"
                          title="Edit product"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-2 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 rounded-xl transition"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: SHOWROOM */}
          {activeMainTab === "SHOWROOM" && (
            <div className="floating-card rounded-3xl p-4 sm:p-7 space-y-6 animate-fade-in w-full min-w-0 overflow-hidden">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-5">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#1E1B7A]">
                    Showroom &amp; Past Works
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage flyers, laptop skin wraps, and video projects shown on your site.
                  </p>
                </div>
                <button
                  onClick={() => setIsAddPortfolioOpen(true)}
                  className="bg-[#FF6B1A] hover:bg-[#e85d10] text-white font-bold text-xs px-5 py-3 rounded-xl flex items-center gap-2 transition shadow-xs shrink-0"
                >
                  <Plus className="w-4 h-4" /> Add Showroom Item
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 w-full min-w-0">
                {localPortfolio.map((pf) => (
                  <div
                    key={pf.id}
                    className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 w-full min-w-0 overflow-hidden"
                  >
                    {pf.imageUrlAfter && (
                      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-200">
                        <Image
                          src={pf.imageUrlAfter}
                          alt={pf.title}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    )}
                    {pf.videoUrl && !pf.imageUrlAfter && (
                      <video
                        src={pf.videoUrl}
                        className="w-full aspect-video rounded-xl bg-slate-900 object-cover"
                      />
                    )}

                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold uppercase text-violet-700 bg-violet-50 border border-violet-200 px-2.5 py-0.5 rounded-full">
                        {pf.category}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setViewingPortfolio(pf)}
                          className="p-1.5 text-slate-500 hover:text-[#1E1B7A]"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setEditingPortfolio(pf);
                            setEditPfImgAfter(pf.imageUrlAfter || "");
                            setEditPfImgBefore(pf.imageUrlBefore || "");
                            setEditPfVideoUrl(pf.videoUrl || "");
                          }}
                          className="p-1.5 text-slate-500 hover:text-[#1E1B7A]"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeletePortfolio(pf.id)}
                          className="p-1.5 text-red-500 hover:text-red-700"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h4 className="text-sm font-black text-[#1E1B7A] truncate">{pf.title}</h4>
                    {pf.description && (
                      <p className="text-xs text-slate-500 line-clamp-2">{pf.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: CUSTOMERS */}
          {activeMainTab === "CRM" && (
            <div className="floating-card rounded-3xl p-4 sm:p-7 space-y-6 animate-fade-in w-full min-w-0 overflow-hidden">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#1E1B7A]">
                    Customer Directory
                  </h2>
                  <p className="text-xs text-slate-500">
                    Call or message anyone who has ordered from your store.
                  </p>
                </div>

                <div className="relative w-full sm:w-60">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search customers..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-base sm:text-xs text-slate-900 focus:outline-none focus:border-[#1E1B7A]"
                  />
                </div>
              </div>

              {customerPhones.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">No customers found.</p>
              ) : (
                <div className="space-y-3">
                  {customerPhones.map((phone) => {
                    const customerOrders = localOrders.filter((o) => o.phone === phone);
                    const latestOrder = customerOrders[0];
                    const totalSpent = customerOrders.reduce((s, o) => s + o.totalAmount, 0);

                    return (
                      <div
                        key={phone}
                        className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-wrap justify-between items-center gap-3 text-xs"
                      >
                        <div>
                          <h4 className="font-black text-sm text-[#1E1B7A]">
                            {latestOrder?.customerName}
                          </h4>
                          <p className="text-slate-600 font-mono mt-0.5">
                            {phone} &bull; {latestOrder?.email}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1">
                            Orders: <strong className="text-[#1E1B7A]">{customerOrders.length}</strong>{" "}
                            &bull; Total Spent:{" "}
                            <strong className="text-[#FF6B1A]">
                              GH₵ {totalSpent.toFixed(2)}
                            </strong>
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={`tel:${phone}`}
                            className="bg-white hover:bg-slate-100 text-[#1E1B7A] border border-slate-300 font-bold px-3.5 py-2 rounded-full transition flex items-center gap-1.5"
                          >
                            <PhoneCall className="w-3.5 h-3.5 text-[#FF6B1A]" /> Call
                          </a>

                          <a
                            href={`https://wa.me/233${phone.replace(/^0/, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-full transition flex items-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* MODAL: ADD PRODUCT */}
      {isAddProductOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl my-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-[#1E1B7A]">Add New Product</h3>
              <button
                onClick={() => setIsAddProductOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700">Product Name</label>
                <input
                  name="title"
                  required
                  type="text"
                  placeholder="e.g. Samsung Charger, Real Madrid Jersey"
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-[#1E1B7A]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Description</label>
                <textarea
                  name="description"
                  rows={2}
                  placeholder="Short product details..."
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-[#1E1B7A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700">Price (GH₵)</label>
                  <input
                    name="price"
                    required
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-[#1E1B7A]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700">Stock Count</label>
                  <input
                    name="stockQuantity"
                    required
                    type="number"
                    min="0"
                    placeholder="0"
                    className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-[#1E1B7A]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Category</label>
                <select
                  name="category"
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-[#1E1B7A] focus:outline-none"
                >
                  <option value="hardware">Phones &amp; Gadgets</option>
                  <option value="electronics">Accessories &amp; Chargers</option>
                  <option value="apparel">Custom Jerseys</option>
                  <option value="acoustics">Sound Systems</option>
                  <option value="lighting">LED Lighting</option>
                  <option value="fabrics">Fabrics &amp; Wear</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">
                  Product Photo
                </label>
                <CldUploader
                  acceptType="image"
                  label="Choose Product Photo"
                  onUploadSuccess={(url) => setNewProductImgUrl(url)}
                />
                {newProductImgUrl && (
                  <div className="relative mt-2 h-20 w-20 rounded-xl overflow-hidden border border-slate-200">
                    <Image
                      src={newProductImgUrl}
                      alt="Preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                )}
              </div>

              <button
                disabled={isSubmitting}
                type="submit"
                className="w-full bg-[#1E1B7A] hover:bg-[#FF6B1A] text-white font-bold text-xs py-3.5 rounded-full transition disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Add Product"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT PRODUCT */}
      {editingProduct && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl my-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-[#1E1B7A]">Edit Product</h3>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateProduct} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700">Product Name</label>
                <input
                  name="title"
                  required
                  type="text"
                  defaultValue={editingProduct.title}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Description</label>
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={editingProduct.description || ""}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700">Price (GH₵)</label>
                  <input
                    name="price"
                    required
                    type="number"
                    step="0.01"
                    defaultValue={editingProduct.price}
                    className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700">Stock Count</label>
                  <input
                    name="stockQuantity"
                    required
                    type="number"
                    min="0"
                    defaultValue={editingProduct.stockQuantity}
                    className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Category</label>
                <select
                  name="category"
                  defaultValue={editingProduct.category}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-[#1E1B7A]"
                >
                  <option value="hardware">Phones &amp; Gadgets</option>
                  <option value="electronics">Accessories &amp; Chargers</option>
                  <option value="apparel">Custom Jerseys</option>
                  <option value="acoustics">Sound Systems</option>
                  <option value="lighting">LED Lighting</option>
                  <option value="fabrics">Fabrics &amp; Wear</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Change Photo</label>
                <CldUploader
                  acceptType="image"
                  label="Choose New Photo"
                  onUploadSuccess={(url) => setEditProductImgUrl(url)}
                />
                {(editProductImgUrl || editingProduct.imageUrl) && (
                  <div className="relative mt-2 h-20 w-20 rounded-xl overflow-hidden border border-slate-200">
                    <Image
                      src={editProductImgUrl || editingProduct.imageUrl}
                      alt="Preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                )}
              </div>

              <button
                disabled={isSubmitting}
                type="submit"
                className="w-full bg-[#1E1B7A] hover:bg-[#FF6B1A] text-white font-bold text-xs py-3.5 rounded-full transition disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD SHOWROOM ITEM */}
      {isAddPortfolioOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl my-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-[#1E1B7A]">Add Showroom Item</h3>
              <button
                onClick={() => setIsAddPortfolioOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePortfolio} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700">Title</label>
                <input
                  name="title"
                  required
                  type="text"
                  placeholder="Enter title"
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Category</label>
                <select
                  name="category"
                  value={selectedShowroomCategory}
                  onChange={(e) => setSelectedShowroomCategory(e.target.value)}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-[#1E1B7A]"
                >
                  <option value="graphics">Graphic Design &amp; Flyers</option>
                  <option value="stickers">Laptop Skins</option>
                  <option value="video">Video Editing</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Description</label>
                <textarea
                  name="description"
                  rows={2}
                  placeholder="Short project description..."
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900"
                />
              </div>

              <div className="space-y-3 pt-1 border-t border-slate-100">
                {selectedShowroomCategory === "graphics" && (
                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 block">Image</label>
                    <CldUploader
                      acceptType="image"
                      label="Upload Design Image"
                      onUploadSuccess={(url) => setPfImgAfter(url)}
                    />
                    {pfImgAfter && (
                      <div className="relative mt-2 h-20 w-full rounded-xl overflow-hidden border border-slate-200">
                        <Image
                          src={pfImgAfter}
                          alt="Preview"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    )}
                  </div>
                )}

                {selectedShowroomCategory === "stickers" && (
                  <>
                    <div>
                      <label className="text-xs font-bold text-slate-700 mb-1 block">
                        Finished Skin (After)
                      </label>
                      <CldUploader
                        acceptType="image"
                        label="Upload After Photo"
                        onUploadSuccess={(url) => setPfImgAfter(url)}
                      />
                      {pfImgAfter && (
                        <div className="relative mt-2 h-20 w-full rounded-xl overflow-hidden border border-slate-200">
                          <Image
                            src={pfImgAfter}
                            alt="After Preview"
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 mb-1 block">
                        Original Device (Before)
                      </label>
                      <CldUploader
                        acceptType="image"
                        label="Upload Before Photo"
                        onUploadSuccess={(url) => setPfImgBefore(url)}
                      />
                      {pfImgBefore && (
                        <div className="relative mt-2 h-20 w-full rounded-xl overflow-hidden border border-slate-200">
                          <Image
                            src={pfImgBefore}
                            alt="Before Preview"
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                {selectedShowroomCategory === "video" && (
                  <div>
                    <label className="text-xs font-bold text-slate-700 mb-1 block">Video</label>
                    <CldUploader
                      acceptType="video"
                      label="Upload Video Clip"
                      onUploadSuccess={(url) => setPfVideoUrl(url)}
                    />
                    {pfVideoUrl && (
                      <p className="text-xs font-semibold text-emerald-600 mt-1">
                        Video uploaded successfully.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <button
                disabled={isSubmitting}
                type="submit"
                className="w-full bg-[#1E1B7A] hover:bg-[#FF6B1A] text-white font-bold text-xs py-3.5 rounded-full transition disabled:opacity-50"
              >
                {isSubmitting ? "Publishing..." : "Add to Showroom"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: VIEW SHOWROOM ITEM */}
      {viewingPortfolio && (
        <div className="fixed inset-0 bg-slate-900/65 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-700 bg-violet-50 px-3 py-1 rounded-full border border-violet-200">
                {viewingPortfolio.category}
              </span>
              <button
                onClick={() => setViewingPortfolio(null)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-lg font-black text-[#1E1B7A]">{viewingPortfolio.title}</h3>

            {viewingPortfolio.imageUrlAfter && (
              <div className="relative w-full h-64 rounded-2xl overflow-hidden bg-slate-50 border border-slate-200">
                <Image
                  src={viewingPortfolio.imageUrlAfter}
                  alt={viewingPortfolio.title}
                  fill
                  unoptimized
                  className="object-contain"
                />
              </div>
            )}

            {viewingPortfolio.imageUrlBefore && (
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">Before</p>
                <div className="relative w-full h-40 rounded-2xl overflow-hidden bg-slate-50 border border-slate-200">
                  <Image
                    src={viewingPortfolio.imageUrlBefore}
                    alt="Before"
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>
              </div>
            )}

            {viewingPortfolio.videoUrl && (
              <video
                src={viewingPortfolio.videoUrl}
                controls
                className="w-full rounded-2xl bg-slate-900 max-h-64"
              />
            )}

            {viewingPortfolio.description && (
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-2xl border border-slate-200 whitespace-pre-line">
                {viewingPortfolio.description}
              </p>
            )}

            <div className="pt-2 flex justify-between items-center border-t border-slate-100">
              {viewingPortfolio.imageUrlAfter && (
                <a
                  href={viewingPortfolio.imageUrlAfter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-slate-500 hover:text-[#1E1B7A] flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open Image
                </a>
              )}
              <button
                onClick={() => setViewingPortfolio(null)}
                className="bg-[#1E1B7A] text-white font-bold text-xs px-5 py-2 rounded-full"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT SHOWROOM ITEM */}
      {editingPortfolio && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl my-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-[#1E1B7A]">Edit Showroom Item</h3>
              <button
                onClick={() => setEditingPortfolio(null)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdatePortfolio} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700">Title</label>
                <input
                  name="title"
                  required
                  type="text"
                  defaultValue={editingPortfolio.title}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Category</label>
                <select
                  name="category"
                  defaultValue={editingPortfolio.category}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-[#1E1B7A]"
                >
                  <option value="graphics">Graphic Design &amp; Flyers</option>
                  <option value="stickers">Laptop Skins</option>
                  <option value="video">Video Editing</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Description</label>
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={editingPortfolio.description || ""}
                  className="w-full mt-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900"
                />
              </div>

              <div className="space-y-3 pt-1 border-t border-slate-100">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">
                    Main Photo (After)
                  </label>
                  <CldUploader
                    acceptType="image"
                    label="Change Photo"
                    onUploadSuccess={(url) => setEditPfImgAfter(url)}
                  />
                  {(editPfImgAfter || editingPortfolio.imageUrlAfter) && (
                    <div className="relative mt-2 h-16 w-full rounded-xl overflow-hidden border border-slate-200">
                      <Image
                        src={editPfImgAfter || editingPortfolio.imageUrlAfter || "/shop-day.jpeg"}
                        alt="Preview"
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">
                    Before Photo (Optional)
                  </label>
                  <CldUploader
                    acceptType="image"
                    label="Change Before Photo"
                    onUploadSuccess={(url) => setEditPfImgBefore(url)}
                  />
                  {(editPfImgBefore || editingPortfolio.imageUrlBefore) && (
                    <div className="relative mt-2 h-16 w-full rounded-xl overflow-hidden border border-slate-200">
                      <Image
                        src={editPfImgBefore || editingPortfolio.imageUrlBefore || "/shop-day.jpeg"}
                        alt="Before Preview"
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              <button
                disabled={isSubmitting}
                type="submit"
                className="w-full bg-[#1E1B7A] hover:bg-[#FF6B1A] text-white font-bold text-xs py-3.5 rounded-full transition disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
