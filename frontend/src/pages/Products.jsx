import { useEffect, useState } from "react";
import axios from "axios";

function Products() {
  const API_URL = "http://127.0.0.1:8000/api/products";

  const emptyVariant = {
    color: "",
    size: "",
    stock: "",
    sku: "",
  };

  const emptyForm = {
    name: "",
    barcode: "",
    brand: "",
    category: "",
    cost_price: "",
    selling_price: "",
    variants: [],
  };

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [variantDrafts, setVariantDrafts] = useState([]);

  const categories = [
    "Sneakers",
    "Formal Shoes",
    "Slippers",
    "Sandals",
    "School Shoes",
    "Sports Shoes",
    "Ladies Shoes",
    "Kids Shoes",
    "Boots",
  ];

  const showMessage = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3000);
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get(API_URL);
      setProducts(res.data);
    } catch (error) {
      console.log(error);
      showMessage("Failed to load products");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const totalStock = (variants = []) => {
    return variants.reduce((sum, item) => sum + Number(item.stock || 0), 0);
  };

  const stockStatus = (stock) => {
    if (stock <= 0) return "Out of stock";
    if (stock <= 5) return "Low stock";
    return "In stock";
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const generateBarcode = () => {
    setForm({ ...form, barcode: "SONATA-" + Date.now() });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const saveProduct = async () => {
    if (!form.name || !form.category || !form.selling_price) {
      showMessage("Please fill product name, category and selling price");
      return;
    }

    try {
      await axios.post(API_URL, form);
      showMessage("Product added successfully");
      resetForm();
      fetchProducts();
    } catch (error) {
      console.log(error);
      showMessage("Failed to save product");
    }
  };

  const editProduct = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name || "",
      barcode: product.barcode || "",
      brand: product.brand || "",
      category: product.category || "",
      cost_price: product.cost_price || "",
      selling_price: product.selling_price || "",
      variants: product.variants || [],
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateProduct = async () => {
    if (!form.name || !form.category || !form.selling_price) {
      showMessage("Please fill product name, category and selling price");
      return;
    }

    try {
      await axios.put(`${API_URL}/${editingId}`, form);
      showMessage("Product updated successfully");
      resetForm();
      fetchProducts();
    } catch (error) {
      console.log(error);
      showMessage("Update failed");
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      showMessage("Product deleted successfully");
      fetchProducts();
    } catch (error) {
      console.log(error);
      showMessage("Delete failed");
    }
  };

  const openVariantManager = (product) => {
    setSelectedProduct(product);
    setVariantDrafts(
      product.variants?.length
        ? product.variants.map((item) => ({
            color: item.color || "",
            size: item.size || "",
            stock: item.stock || "",
            sku: item.sku || "",
          }))
        : [{ ...emptyVariant }]
    );
  };

  const closeVariantManager = () => {
    setSelectedProduct(null);
    setVariantDrafts([]);
  };

  const handleVariantChange = (index, field, value) => {
    const updated = [...variantDrafts];
    updated[index][field] = value;
    setVariantDrafts(updated);
  };

  const addVariantRow = () => {
    setVariantDrafts([...variantDrafts, { ...emptyVariant }]);
  };

  const removeVariantRow = (index) => {
    const updated = variantDrafts.filter((_, i) => i !== index);
    setVariantDrafts(updated.length ? updated : [{ ...emptyVariant }]);
  };

  const saveVariants = async () => {
    const cleanVariants = variantDrafts.filter(
      (item) => item.color || item.size || item.stock || item.sku
    );

    try {
      await axios.put(`${API_URL}/${selectedProduct.id}`, {
        name: selectedProduct.name,
        barcode: selectedProduct.barcode,
        brand: selectedProduct.brand,
        category: selectedProduct.category,
        cost_price: selectedProduct.cost_price,
        selling_price: selectedProduct.selling_price,
        variants: cleanVariants,
      });

      showMessage("Variants updated successfully");
      closeVariantManager();
      fetchProducts();
    } catch (error) {
      console.log(error);
      showMessage("Failed to update variants");
    }
  };

  const filteredProducts = products.filter((product) => {
    const keyword = search.toLowerCase();

    return (
      product.name?.toLowerCase().includes(keyword) ||
      product.brand?.toLowerCase().includes(keyword) ||
      product.category?.toLowerCase().includes(keyword) ||
      product.barcode?.toLowerCase().includes(keyword)
    );
  });

  return (
    <div className="min-h-screen bg-[#0f172a] p-6 text-white">
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="mt-1 text-sm text-slate-400">
            Clean product management with separate size, color and stock control.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-700 bg-slate-800/70 px-5 py-3">
            <p className="text-xs text-slate-400">Products</p>
            <p className="text-xl font-bold text-cyan-300">{products.length}</p>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-800/70 px-5 py-3">
            <p className="text-xs text-slate-400">Variants</p>
            <p className="text-xl font-bold text-cyan-300">
              {products.reduce(
                (sum, product) => sum + (product.variants?.length || 0),
                0
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-800/70 px-5 py-3">
            <p className="text-xs text-slate-400">Stock</p>
            <p className="text-xl font-bold text-cyan-300">
              {products.reduce(
                (sum, product) => sum + totalStock(product.variants),
                0
              )}
            </p>
          </div>
        </div>
      </div>

      {message && (
        <div className="mb-5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-5 py-3 text-cyan-300">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 2xl:grid-cols-5">
        <div className="rounded-3xl border border-slate-700 bg-slate-800/80 p-6 shadow-xl 2xl:col-span-2">
          <div className="mb-5">
            <h2 className="text-xl font-bold">
              {editingId ? "Edit Product" : "Add New Product"}
            </h2>
            <p className="text-sm text-slate-400">
              Add product details first. Manage variants separately after saving.
            </p>
          </div>

          <div className="space-y-4">
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Product name"
              className="input"
            />

            <div className="flex gap-2">
              <input
                name="barcode"
                value={form.barcode}
                onChange={handleChange}
                placeholder="Barcode"
                className="input"
              />
              <button
                type="button"
                onClick={generateBarcode}
                className="rounded-xl bg-slate-700 px-4 text-sm font-semibold hover:bg-slate-600"
              >
                Auto
              </button>
            </div>

            <input
              name="brand"
              value={form.brand}
              onChange={handleChange}
              placeholder="Brand"
              className="input"
            />

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="input"
            >
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category} value={category} className="bg-slate-900">
                  {category}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-3">
              <input
                name="cost_price"
                value={form.cost_price}
                onChange={handleChange}
                placeholder="Cost price"
                type="number"
                className="input"
              />
              <input
                name="selling_price"
                value={form.selling_price}
                onChange={handleChange}
                placeholder="Selling price"
                type="number"
                className="input"
              />
            </div>

            {!editingId ? (
              <button onClick={saveProduct} className="btn-primary">
                Save Product
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={updateProduct}
                  className="rounded-xl bg-green-500 py-3 font-bold text-white hover:bg-green-600"
                >
                  Update
                </button>
                <button
                  onClick={resetForm}
                  className="rounded-xl bg-slate-600 py-3 font-bold text-white hover:bg-slate-700"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-700 bg-slate-800/80 p-6 shadow-xl 2xl:col-span-3">
          <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="text-xl font-bold">Product List</h2>
              <p className="text-sm text-slate-400">
                Simple list. Open variants only when needed.
              </p>
            </div>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product, brand, barcode..."
              className="input xl:max-w-sm"
            />
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-700">
            <table className="w-full text-sm">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="px-5 py-4 text-left">Product</th>
                  <th className="px-5 py-4 text-left">Category</th>
                  <th className="px-5 py-4 text-center">Variants</th>
                  <th className="px-5 py-4 text-center">Stock</th>
                  <th className="px-5 py-4 text-right">Price</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const stock = totalStock(product.variants);
                  const status = stockStatus(stock);

                  return (
                    <tr
                      key={product.id}
                      className="border-t border-slate-700 hover:bg-slate-900/50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-bold text-white">{product.name}</p>
                        <p className="text-xs text-slate-400">
                          {product.brand || "No brand"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {product.barcode || "No barcode"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                          {product.category || "-"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => openVariantManager(product)}
                          className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 font-semibold text-cyan-300 hover:bg-cyan-500/20"
                        >
                          {product.variants?.length || 0} Variants
                        </button>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <p className="font-bold text-white">{stock}</p>
                        <p
                          className={`text-xs ${
                            stock <= 0
                              ? "text-red-300"
                              : stock <= 5
                              ? "text-yellow-300"
                              : "text-green-300"
                          }`}
                        >
                          {status}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <p className="font-bold text-cyan-300">
                          Rs. {product.selling_price}
                        </p>
                        <p className="text-xs text-slate-400">
                          Cost Rs. {product.cost_price || 0}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => editProduct(product)}
                            className="rounded-lg bg-yellow-500/20 px-3 py-2 font-semibold text-yellow-300 hover:bg-yellow-500/30"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteProduct(product.id)}
                            className="rounded-lg bg-red-500/20 px-3 py-2 font-semibold text-red-300 hover:bg-red-500/30"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredProducts.length === 0 && (
              <div className="py-12 text-center text-slate-400">
                No products found
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-5">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-5 flex flex-col gap-3 border-b border-slate-700 pb-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-bold">
                  Manage Variants
                </h2>
                <p className="text-sm text-slate-400">
                  {selectedProduct.name} — add color, size, stock and SKU.
                </p>
              </div>

              <button
                onClick={closeVariantManager}
                className="rounded-xl bg-slate-700 px-4 py-2 font-semibold hover:bg-slate-600"
              >
                Close
              </button>
            </div>

            <div className="mb-5 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-slate-800 p-4">
                <p className="text-xs text-slate-400">Variant Count</p>
                <p className="text-2xl font-bold text-cyan-300">
                  {variantDrafts.length}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-800 p-4">
                <p className="text-xs text-slate-400">Total Stock</p>
                <p className="text-2xl font-bold text-cyan-300">
                  {totalStock(variantDrafts)}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-800 p-4">
                <p className="text-xs text-slate-400">Product Price</p>
                <p className="text-2xl font-bold text-cyan-300">
                  Rs. {selectedProduct.selling_price}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {variantDrafts.map((variant, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-700 bg-slate-800 p-4 md:grid-cols-5"
                >
                  <input
                    value={variant.color}
                    onChange={(e) =>
                      handleVariantChange(index, "color", e.target.value)
                    }
                    placeholder="Color e.g. Black"
                    className="input"
                  />

                  <input
                    value={variant.size}
                    onChange={(e) =>
                      handleVariantChange(index, "size", e.target.value)
                    }
                    placeholder="Size e.g. 42"
                    className="input"
                  />

                  <input
                    value={variant.stock}
                    onChange={(e) =>
                      handleVariantChange(index, "stock", e.target.value)
                    }
                    placeholder="Stock"
                    type="number"
                    className="input"
                  />

                  <input
                    value={variant.sku}
                    onChange={(e) =>
                      handleVariantChange(index, "sku", e.target.value)
                    }
                    placeholder="SKU optional"
                    className="input"
                  />

                  <button
                    onClick={() => removeVariantRow(index)}
                    className="rounded-xl bg-red-500/20 px-4 py-3 font-semibold text-red-300 hover:bg-red-500/30"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 md:flex-row md:justify-between">
              <button
                onClick={addVariantRow}
                className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-5 py-3 font-bold text-cyan-300 hover:bg-cyan-500/20"
              >
                + Add Variant
              </button>

              <button
                onClick={saveVariants}
                className="rounded-xl bg-cyan-500 px-8 py-3 font-bold text-white hover:bg-cyan-600"
              >
                Save Variants
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;