"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Package,
  CreditCard,
  User,
  ShoppingCart,
} from "lucide-react";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<{ productId: number; quantity: number }[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json()),
    ]).then(([userData, productData]) => {
      setData(userData);
      setProducts(productData);
      setLoading(false);
    });
  }, []);

  const addToCart = (productId: number, quantity: number) => {
    setCart((prev) => {
      const existing = prev.find((p) => p.productId === productId);
      if (existing) {
        return prev.map((p) =>
          p.productId === productId ? { ...p, quantity } : p
        );
      }
      return [...prev, { productId, quantity }];
    });
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      alert("Please select at least one product.");
      return;
    }

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cart }),
    });
    const json = await res.json();
    if (json.success) {
      alert("Order placed successfully!");
      setCart([]);
      window.location.reload();
    } else {
      alert(json.error || "Failed to place order");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-600">
        Loading dashboard...
      </div>
    );
  }

  if (data?.error) {
    return (
      <div className="flex justify-center items-center h-screen text-red-600">
        {data.error}
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-white">
      {/* ✨ Animated pastel background */}
      <motion.div
        className="absolute top-0 left-0 w-96 h-96 bg-pink-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50"
        animate={{ y: [0, 30, 0], x: [0, 20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 right-0 w-[420px] h-[420px] bg-amber-100 rounded-full mix-blend-multiply filter blur-3xl opacity-40"
        animate={{ y: [0, -25, 0], x: [0, -30, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 max-w-6xl mx-auto p-8"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Welcome, {data.name} 👋
            </h1>
            <p className="text-gray-500 text-sm">
              Manage your orders and explore the latest arrivals
            </p>
          </div>
          <div className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg shadow-sm flex items-center space-x-2">
            <User size={18} />
            <span className="font-medium">{data.email}</span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-10">
          <SummaryCard
            icon={<Package className="text-pink-500" size={28} />}
            title="Total Orders"
            value={data.totalOrders}
          />
          <SummaryCard
            icon={<CreditCard className="text-rose-400" size={28} />}
            title="Total Spent"
            value={`₹${data.totalSpent.toFixed(2)}`}
          />
          <SummaryCard
            icon={<ShoppingBag className="text-gray-600" size={28} />}
            title="Active Customer"
            value="Yes ✅"
          />
        </div>

        {/* Product Section */}
        <div className="bg-white/90 backdrop-blur-lg border border-gray-100 shadow-sm rounded-2xl p-6 mb-10">
          <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <ShoppingCart className="text-pink-500" /> Available Products
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {products.map((p) => (
              <motion.div
                key={p.id}
                whileHover={{ scale: 1.02 }}
                className="border border-gray-100 rounded-xl p-5 bg-white hover:bg-pink-50 transition-all shadow-sm"
              >
                <div>
                  <h3 className="font-semibold text-gray-800 text-lg">
                    {p.productName}
                  </h3>
                  <p className="text-gray-500 text-sm mb-2">{p.category}</p>
                  <p className="text-pink-600 font-medium">₹{p.price}</p>
                </div>

                <div className="mt-4">
                  <input
                    type="number"
                    min="1"
                    defaultValue="1"
                    onChange={(e) =>
                      addToCart(p.id, parseInt(e.target.value) || 1)
                    }
                    className="w-20 border rounded-md text-center mr-2 border-gray-300"
                  />
                  <button
                    onClick={() => addToCart(p.id, 1)}
                    className="text-sm text-pink-500 font-semibold hover:underline"
                  >
                    Add
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="flex justify-end mt-8">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={placeOrder}
              className="bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 text-white px-6 py-2 rounded-lg shadow transition font-medium"
            >
              Place Order
            </motion.button>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white/90 backdrop-blur-lg border border-gray-100 shadow-sm rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Recent Orders
          </h2>
          {data.orders.length === 0 ? (
            <p className="text-gray-500 text-sm">
              You haven’t placed any orders yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50 text-gray-700">
                    <th className="py-3 px-4 font-medium">Order ID</th>
                    <th className="py-3 px-4 font-medium">Date</th>
                    <th className="py-3 px-4 font-medium">Items</th>
                    <th className="py-3 px-4 font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {data.orders.map((order: any) => (
                    <tr
                      key={order.id}
                      className="border-b hover:bg-pink-50 transition"
                    >
                      <td className="py-3 px-4 text-gray-800">#{order.id}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(order.orderDate).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-gray-700">
                        {order.items
                          .map((i: any) => i.product.productName)
                          .join(", ")}
                      </td>
                      <td className="py-3 px-4 text-gray-800 font-medium">
                        ₹{order.totalAmount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/* Small reusable summary card component */
function SummaryCard({
  icon,
  title,
  value,
}: {
  icon: any;
  title: string;
  value: string | number;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      className="bg-white border border-gray-100 shadow-sm p-6 rounded-2xl flex flex-col items-center text-center"
    >
      {icon}
      <h2 className="text-lg font-medium text-gray-700 mt-2">{title}</h2>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    </motion.div>
  );
}
