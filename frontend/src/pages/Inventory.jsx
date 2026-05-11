import { useEffect, useState } from "react";
import axios from "axios";

function Inventory() {
  const PRODUCTS_API = "http://127.0.0.1:8000/api/products";
  const STOCK_API = "http://127.0.0.1:8000/api/product-variants";
  const MOVEMENTS_API = "http://127.0.0.1:8000/api/inventory-movements";

  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [showHistory, setShowHistory] = useState(false);

  const [stockForm, setStockForm] = useState({
    action: "add",
    quantity: "",
    reason: "",
    note: "",
  });

  const showMessage = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3000);
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get(PRODUCTS_API);
      setProducts(res.data);
    } catch (error) {
      console.log(error);
      showMessage("Failed to load inventory");
    }
  };

  const fetchMovements = async () => {
    try {
      const res = await axios.get(MOVEMENTS_API);
      setMovements(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchMovements();
  }, []);

  const allVariants = products.flatMap((product) =>
    (product.variants || []).map((variant) => ({
      ...variant,
      product,
    }))
  );

  const totalStock = allVariants.reduce(
    (sum, item) => sum + Number(item.stock || 0),
    0
  );

  const lowStockCount = allVariants.filter(
    (item) => Number(item.stock || 0) > 0 && Number(item.stock || 0) <= 5
  ).length;

  const outOfStockCount = allVariants.filter(
    (item) => Number(item.stock || 0) <= 0
  ).length;

  const stockStatus = (stock) => {
    if (Number(stock) <= 0) return "Out";
    if (Number(stock) <= 5) return "Low";
    return "Good";
  };

  const stockColor = (stock) => {
    if (Number(stock) <= 0) return "bg-red-500/10 text-red-300 border-red-500/30";
    if (Number(stock) <= 5) return "bg-yellow-500/10 text-yellow-300 border-yellow-500/30";
    return "bg-green-500/10 text-green-300 border-green-500/30";
  };

  const filteredVariants = allVariants
    .filter((item) => {
      const keyword = search.toLowerCase();

      return (
        item.product?.name?.toLowerCase().includes(keyword) ||
        item.product?.barcode?.toLowerCase().includes(keyword) ||
        item.product?.brand?.toLowerCase().includes(keyword) ||
        item.color?.toLowerCase().includes(keyword) ||
        item.size?.toLowerCase().includes(keyword) ||
        item.sku?.toLowerCase().includes(keyword)
      );
    })
    .filter((item) => {
      if (filter === "low") return Number(item.stock) > 0 && Number(item.stock) <= 5;
      if (filter === "out") return Number(item.stock) <= 0;
      return true;
    });

  const openStockModal = (variant) => {
    setSelectedVariant(variant);
    setStockForm({
      action: "add",
      quantity: "",
      reason: "",
      note: "",
    });
  };

  const closeStockModal = () => {
    setSelectedVariant(null);
    setStockForm({
      action: "add",
      quantity: "",
      reason: "",
      note: "",
    });
  };

  const updateStock = async () => {
    if (!stockForm.quantity) {
      showMessage("Please enter quantity");
      return;
    }

    try {
      await axios.put(`${STOCK_API}/${selectedVariant.id}/stock`, stockForm);

      showMessage("Stock updated successfully");
      closeStockModal();
      fetchProducts();
      fetchMovements();
    } catch (error) {
      console.log(error);
      showMessage("Stock update failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] p-6 text-white">
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Inventory</h1>
          <p className="mt-1 text-sm text-slate-400">
            Simple stock control for shoe size and color variants.
          </p>
        </div>

        <button
          onClick={() => setShowHistory(true)}
          className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-5 py-3 font-bold text-cyan-300 hover:bg-cyan-500/20"
        >
          View Stock History
        </button>
      </div>

      {message && (
        <div className="mb-5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-5 py-3 text-cyan-300">
          {message}
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-700 bg-slate-800 p-6">
          <p className="text-sm text-slate-400">Total Stock</p>
          <p className="mt-2 text-4xl font-bold text-cyan-300">{totalStock}</p>
        </div>

        <div className="rounded-3xl border border-slate-700 bg-slate-800 p-6">
          <p className="text-sm text-slate-400">Low Stock</p>
          <p className="mt-2 text-4xl font-bold text-yellow-300">
            {lowStockCount}
          </p>
        </div>

        <div className="rounded-3xl border border-slate-700 bg-slate-800 p-6">
          <p className="text-sm text-slate-400">Out of Stock</p>
          <p className="mt-2 text-4xl font-bold text-red-300">
            {outOfStockCount}
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-700 bg-slate-800/80 p-6 shadow-xl">
        <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="text-xl font-bold">Stock List</h2>
            <p className="text-sm text-slate-400">
              Only important details are shown here.
            </p>
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product, size, color..."
            className="input xl:max-w-md"
          />
        </div>

        <div className="mb-5 flex flex-wrap gap-3">
          {[
            ["all", "All Stock"],
            ["low", "Low Stock"],
            ["out", "Out Stock"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded-xl px-4 py-2 font-semibold ${
                filter === key
                  ? "bg-cyan-500 text-white"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-900 text-slate-400">
              <tr>
                <th className="px-5 py-4 text-left">Product</th>
                <th className="px-5 py-4 text-left">Variant</th>
                <th className="px-5 py-4 text-center">Stock</th>
                <th className="px-5 py-4 text-center">Status</th>
                <th className="px-5 py-4 text-center">Update</th>
              </tr>
            </thead>

            <tbody>
              {filteredVariants.map((item) => (
                <tr
                  key={item.id}
                  className="border-t border-slate-700 hover:bg-slate-900/50"
                >
                  <td className="px-5 py-4">
                    <p className="font-bold">{item.product?.name}</p>
                    <p className="text-xs text-slate-400">
                      {item.product?.brand || "No brand"} ·{" "}
                      {item.product?.barcode || "No barcode"}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-semibold text-cyan-300">
                      {item.color || "No color"} / Size {item.size || "-"}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <span className="text-2xl font-bold">{item.stock}</span>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${stockColor(
                        item.stock
                      )}`}
                    >
                      {stockStatus(item.stock)}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <button
                      onClick={() => openStockModal(item)}
                      className="rounded-xl bg-cyan-500 px-4 py-2 font-bold text-white hover:bg-cyan-600"
                    >
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredVariants.length === 0 && (
            <div className="py-12 text-center text-slate-400">
              No stock found
            </div>
          )}
        </div>
      </div>

      {selectedVariant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-5">
          <div className="w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <h2 className="text-2xl font-bold">Update Stock</h2>
            <p className="mt-1 text-sm text-slate-400">
              {selectedVariant.product?.name} — {selectedVariant.color} / Size{" "}
              {selectedVariant.size}
            </p>

            <div className="my-5 rounded-2xl bg-slate-800 p-5 text-center">
              <p className="text-sm text-slate-400">Current Stock</p>
              <p className="text-5xl font-bold text-cyan-300">
                {selectedVariant.stock}
              </p>
            </div>

            <div className="space-y-4">
              <select
                value={stockForm.action}
                onChange={(e) =>
                  setStockForm({ ...stockForm, action: e.target.value })
                }
                className="input"
              >
                <option value="add">Add Stock</option>
                <option value="reduce">Reduce Stock</option>
                <option value="damaged">Damaged Stock</option>
                <option value="set">Set Exact Stock</option>
              </select>

              <input
                value={stockForm.quantity}
                onChange={(e) =>
                  setStockForm({ ...stockForm, quantity: e.target.value })
                }
                type="number"
                placeholder="Quantity"
                className="input"
              />

              <select
                value={stockForm.reason}
                onChange={(e) =>
                  setStockForm({ ...stockForm, reason: e.target.value })
                }
                className="input"
              >
                <option value="">Reason</option>
                <option value="New Purchase">New Purchase</option>
                <option value="Manual Adjustment">Manual Adjustment</option>
                <option value="Damaged">Damaged</option>
                <option value="Returned">Returned</option>
              </select>

              <textarea
                value={stockForm.note}
                onChange={(e) =>
                  setStockForm({ ...stockForm, note: e.target.value })
                }
                placeholder="Note optional"
                className="input min-h-[80px]"
              />

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={updateStock}
                  className="rounded-xl bg-cyan-500 py-3 font-bold text-white hover:bg-cyan-600"
                >
                  Save
                </button>

                <button
                  onClick={closeStockModal}
                  className="rounded-xl bg-slate-700 py-3 font-bold text-white hover:bg-slate-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-5">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Stock History</h2>
                <p className="text-sm text-slate-400">
                  Latest inventory movements.
                </p>
              </div>

              <button
                onClick={() => setShowHistory(false)}
                className="rounded-xl bg-slate-700 px-4 py-2 font-bold hover:bg-slate-600"
              >
                Close
              </button>
            </div>

            <div className="space-y-3">
              {movements.slice(0, 20).map((movement) => (
                <div
                  key={movement.id}
                  className="rounded-2xl border border-slate-700 bg-slate-800 p-4"
                >
                  <div className="flex justify-between gap-3">
                    <div>
                      <p className="font-bold">
                        {movement.variant?.product?.name}
                      </p>
                      <p className="text-sm text-slate-400">
                        {movement.variant?.color} / Size{" "}
                        {movement.variant?.size}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-bold uppercase text-cyan-300">
                        {movement.action}
                      </p>
                      <p className="text-xs text-slate-400">
                        Qty {movement.quantity}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-slate-400">
                    Old {movement.old_stock} → New {movement.new_stock} ·{" "}
                    {movement.reason || "No reason"}
                  </p>

                  {movement.note && (
                    <p className="mt-2 text-sm text-slate-300">
                      {movement.note}
                    </p>
                  )}
                </div>
              ))}

              {movements.length === 0 && (
                <div className="rounded-2xl bg-slate-800 p-8 text-center text-slate-400">
                  No stock history yet
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;