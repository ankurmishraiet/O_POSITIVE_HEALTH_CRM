import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Package,
  Boxes,
  AlertTriangle,
  XCircle,
  IndianRupee,
  Pencil,
  Trash2,
  Download,
  X,
  CalendarDays,
  Truck,
  Filter,
  ArrowUpDown,
  AlertCircle,
} from "lucide-react";

// Change this path if your Inventory folder is somewhere else
import {
  getInventory,
  createInventoryItem,
  updateInventoryItem,
  updateInventoryStock,
  deleteInventoryItem,
} from "../../services/inventoryService";

import "./Inventory.css";

// ---------------------------------------------------------
// Lists and settings
// ---------------------------------------------------------

const categories = [
  "Medicines",
  "Medical Equipment",
  "Surgical Supplies",
  "Consumables",
  "Laboratory Supplies",
];

const units = ["Pieces", "Boxes", "Strips", "Bottles", "Packets", "Sets", "Units"];

const tabs = ["All Items", "In Stock", "Low Stock", "Out of Stock", "Expiring Soon"];

const sortOptions = [
  { value: "default", label: "Default order" },
  { value: "name", label: "Name (A to Z)" },
  { value: "stock", label: "Stock (low to high)" },
  { value: "price", label: "Price (high to low)" },
  { value: "expiry", label: "Expiry (soonest first)" },
];

// Each category gets its own color (the colors are in Inventory.css)
const categoryClass = {
  Medicines: "cat-medicines",
  "Medical Equipment": "cat-equipment",
  "Surgical Supplies": "cat-surgical",
  Consumables: "cat-consumables",
  "Laboratory Supplies": "cat-lab",
};

const emptyForm = {
  name: "",
  sku: "",
  category: "Medicines",
  quantity: "",
  unit: "Pieces",
  price: "",
  supplier: "",
  reorderLevel: "",
  expiryDate: "",
};

// ---------------------------------------------------------
// Small helper functions
// ---------------------------------------------------------

const getStockStatus = (item) => {
  if (item.quantity <= 0) return "Out of Stock";
  if (item.quantity <= item.reorderLevel) return "Low Stock";
  return "In Stock";
};

// How many days until the product expires? (null = no expiry date, negative = already expired)
const getDaysLeft = (item) => {
  if (!item.expiryDate) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(`${item.expiryDate}T00:00:00`);
  return Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
};

const isExpiringSoon = (item) => {
  const daysLeft = getDaysLeft(item);
  return daysLeft !== null && daysLeft >= 0 && daysLeft <= 30;
};

// Does this product belong to this tab?
const matchesTab = (item, tab) => {
  if (tab === "All Items") return true;
  if (tab === "Expiring Soon") return isExpiringSoon(item);
  return getStockStatus(item) === tab;
};

// "2027-08-15" -> "15 Aug 2027"
const formatDate = (dateString) =>
  new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// How full is the stock bar? Full bar = twice the reorder level.
const getStockPercent = (item) =>
  Math.min(100, Math.round((item.quantity / Math.max(item.reorderLevel * 2, 1)) * 100));

// Grey animated rows shown while products are loading
const LoadingRows = () =>
  [1, 2, 3, 4, 5].map((n) => (
    <tr key={n}>
      <td colSpan="8">
        <div className="inventory-skeleton" />
      </td>
    </tr>
  ));

// ---------------------------------------------------------
// The page
// ---------------------------------------------------------

const Inventory = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeFilter, setActiveFilter] = useState("All Items");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [sortBy, setSortBy] = useState("default");

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // The product that is being changed right now (so we can stop double clicks)
  const [busyId, setBusyId] = useState(null);

  // ----- Load products from the backend -----

  const loadInventory = async () => {
    setLoading(true);
    try {
      setInventory(await getInventory());
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Runs once, when the page opens
  useEffect(() => {
    loadInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ----- Numbers for the 5 cards -----

  const stats = useMemo(() => {
    return {
      totalProducts: inventory.length,
      totalUnits: inventory.reduce((sum, item) => sum + item.quantity, 0),
      lowStock: inventory.filter((item) => getStockStatus(item) === "Low Stock").length,
      outOfStock: inventory.filter((item) => getStockStatus(item) === "Out of Stock").length,
      inventoryValue: inventory.reduce((sum, item) => sum + item.quantity * item.price, 0),
    };
  }, [inventory]);

  // How many products are in each tab (shown as small numbers on the tabs)
  const tabCounts = useMemo(() => {
    const counts = {};
    tabs.forEach((tab) => {
      counts[tab] = inventory.filter((item) => matchesTab(item, tab)).length;
    });
    return counts;
  }, [inventory]);

  // ----- Search, filter and sort -----

  const filteredInventory = inventory.filter((item) => {
    const text = search.toLowerCase();

    const matchesSearch =
      item.name.toLowerCase().includes(text) ||
      item.sku.toLowerCase().includes(text) ||
      (item.supplier || "").toLowerCase().includes(text);

    const matchesCategory =
      categoryFilter === "All Categories" || item.category === categoryFilter;

    return matchesSearch && matchesTab(item, activeFilter) && matchesCategory;
  });

  const visibleItems = [...filteredInventory].sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "stock") return a.quantity - b.quantity;
    if (sortBy === "price") return b.price - a.price;

    if (sortBy === "expiry") {
      const aDays = getDaysLeft(a);
      const bDays = getDaysLeft(b);
      if (aDays === null && bDays === null) return 0;
      if (aDays === null) return 1; // products without expiry go last
      if (bDays === null) return -1;
      return aDays - bDays;
    }

    return 0; // default order
  });

  // ----- Add / Edit popup -----

  const openAddModal = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    // copy only the form fields (not id, createdAt and so on)
    setForm({
      name: item.name,
      sku: item.sku,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      price: item.price,
      supplier: item.supplier || "",
      reorderLevel: item.reorderLevel,
      expiryDate: item.expiryDate || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return; // do not close while saving
    setShowModal(false);
    setEditingItem(null);
    setForm(emptyForm);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newItem = {
      ...form,
      quantity: Number(form.quantity),
      price: Number(form.price),
      reorderLevel: Number(form.reorderLevel),
    };

    if (newItem.quantity < 0 || newItem.price < 0 || newItem.reorderLevel < 0) {
      alert("Quantity, price and reorder level cannot be negative.");
      return;
    }

    setSaving(true);
    try {
      if (editingItem) {
        const saved = await updateInventoryItem(editingItem.id, newItem);
        setInventory((prev) => prev.map((item) => (item.id === saved.id ? saved : item)));
      } else {
        const saved = await createInventoryItem(newItem);
        setInventory((prev) => [...prev, saved]);
      }

      setSaving(false);
      setShowModal(false);
      setEditingItem(null);
      setForm(emptyForm);
    } catch (error) {
      setSaving(false);
      alert(error.message); // for example: "A product with this SKU already exists"
    }
  };

  // ----- Delete and stock buttons -----

  const deleteItem = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    setBusyId(id);
    try {
      await deleteInventoryItem(id);
      setInventory((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      alert(error.message);
    } finally {
      setBusyId(null);
    }
  };

  const updateStock = async (item, amount) => {
    if (item.quantity + amount < 0) {
      alert("Stock quantity cannot be negative.");
      return;
    }

    setBusyId(item.id);
    try {
      const saved = await updateInventoryStock(item.id, amount);
      setInventory((prev) => prev.map((product) => (product.id === saved.id ? saved : product)));
    } catch (error) {
      alert(error.message);
    } finally {
      setBusyId(null);
    }
  };

  // ----- Export to CSV -----

  const handleExport = () => {
    const headers = [
      "Product Name",
      "SKU",
      "Category",
      "Quantity",
      "Unit",
      "Price",
      "Supplier",
      "Reorder Level",
      "Expiry Date",
      "Stock Status",
    ];

    const rows = inventory.map((item) => [
      item.name,
      item.sku,
      item.category,
      item.quantity,
      item.unit,
      item.price,
      item.supplier,
      item.reorderLevel,
      item.expiryDate,
      getStockStatus(item),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "medicore-inventory-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // ----- The 5 cards at the top -----

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: <Package />,
      className: "products",
      description: "Registered products",
    },
    {
      title: "Total Stock Units",
      value: stats.totalUnits.toLocaleString("en-IN"),
      icon: <Boxes />,
      className: "stock",
      description: "Available inventory",
    },
    {
      title: "Low Stock Items",
      value: stats.lowStock,
      icon: <AlertTriangle />,
      className: "low",
      description: "Need restocking",
    },
    {
      title: "Out of Stock",
      value: stats.outOfStock,
      icon: <XCircle />,
      className: "out",
      description: "Currently unavailable",
    },
    {
      title: "Inventory Value",
      value: `₹${stats.inventoryValue.toLocaleString("en-IN")}`,
      icon: <IndianRupee />,
      className: "value",
      description: "Current stock valuation",
    },
  ];

  // ---------------------------------------------------------
  // What we show on the screen
  // ---------------------------------------------------------

  return (
    <div className="inventory-page">
      {/* Header */}
      <div className="inventory-header">
        <div>
          <h1>Inventory Management</h1>
          <p>Manage medical supplies, products and stock availability.</p>
        </div>

        <div className="inventory-header-actions">
          <button className="inventory-export-btn" onClick={handleExport} disabled={inventory.length === 0}>
            <Download size={17} />
            Export
          </button>

          <button className="inventory-add-btn" onClick={openAddModal}>
            <Plus size={19} />
            Add New Product
          </button>
        </div>
      </div>

      {/* Error message (for example when the backend is not running) */}
      {error && (
        <div className="inventory-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={loadInventory}>Try again</button>
        </div>
      )}

      {/* Statistics */}
      <div className="inventory-stats">
        {statCards.map((stat) => (
          <div className={`inventory-stat-card ${stat.className}`} key={stat.title}>
            <div className="inventory-stat-top">
              <div className={`inventory-stat-icon ${stat.className}`}>{stat.icon}</div>
            </div>

            <p>{stat.title}</p>
            <h2>{loading ? "–" : stat.value}</h2>
            <span>{stat.description}</span>
          </div>
        ))}
      </div>

      {/* Inventory Table */}
      <div className="inventory-container">
        <div className="inventory-toolbar">
          <div>
            <h2>Inventory Items</h2>
            <p>View and manage all your hospital stock.</p>
          </div>

          <div className="inventory-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search product, SKU or supplier..."
              aria-label="Search products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Tabs, category filter and sorting */}
        <div className="inventory-filter-section">
          <div className="inventory-tabs">
            {tabs.map((tab) => (
              <button
                key={tab}
                className={activeFilter === tab ? "active" : ""}
                onClick={() => setActiveFilter(tab)}
              >
                {tab}
                <span className="tab-count">{tabCounts[tab]}</span>
              </button>
            ))}
          </div>

          <div className="inventory-filter-controls">
            <div className="inventory-select-box">
              <Filter size={15} />
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option>All Categories</option>
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="inventory-select-box">
              <ArrowUpDown size={15} />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="inventory-table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Product Details</th>
                <th>Category</th>
                <th>Stock Quantity</th>
                <th>Unit Price</th>
                <th>Supplier</th>
                <th>Expiry Date</th>
                <th>Stock Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <LoadingRows />
              ) : visibleItems.length === 0 ? (
                <tr>
                  <td colSpan="8">
                    <div className="inventory-empty">
                      <Package size={40} />
                      <h3>No products found</h3>
                      <p>
                        {inventory.length === 0
                          ? "Your inventory is empty. Click “Add New Product” to start."
                          : "Try changing your search or filters."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                visibleItems.map((item) => {
                  const status = getStockStatus(item);
                  const statusClass = status.toLowerCase().replaceAll(" ", "-");
                  const busy = busyId === item.id;

                  // Expiry: show a note when the product is expired or expires soon
                  const daysLeft = getDaysLeft(item);
                  let expiryClass = "";
                  let expiryNote = "";

                  if (daysLeft !== null && daysLeft < 0) {
                    expiryClass = "expired";
                    expiryNote = "Expired";
                  } else if (daysLeft !== null && daysLeft <= 30) {
                    expiryClass = "soon";
                    expiryNote = daysLeft === 0 ? "Expires today" : `${daysLeft} days left`;
                  }

                  return (
                    <tr key={item.id} className={busy ? "row-busy" : ""}>
                      <td>
                        <div className="inventory-product">
                          <div className={`product-avatar ${categoryClass[item.category] || ""}`}>
                            <Package size={19} />
                          </div>

                          <div>
                            <strong>{item.name}</strong>
                            <span>{item.sku}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={`inventory-category ${categoryClass[item.category] || ""}`}>
                          {item.category}
                        </span>
                      </td>

                      <td>
                        <div className="stock-cell">
                          <div className="stock-quantity">
                            <strong>{item.quantity}</strong>
                            <span>{item.unit}</span>

                            <div className="stock-adjust-actions">
                              <button
                                onClick={() => updateStock(item, -1)}
                                disabled={item.quantity <= 0 || busy}
                                title="Decrease stock"
                                aria-label="Decrease stock"
                              >
                                −
                              </button>

                              <button
                                onClick={() => updateStock(item, 1)}
                                disabled={busy}
                                title="Increase stock"
                                aria-label="Increase stock"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div className="stock-bar" title={`Reorder level: ${item.reorderLevel}`}>
                            <div
                              className={`stock-bar-fill ${statusClass}`}
                              style={{ width: `${getStockPercent(item)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="inventory-price">₹{item.price.toLocaleString("en-IN")}</td>

                      <td>
                        <div className="supplier-info">
                          <Truck size={15} />
                          {item.supplier || "Not specified"}
                        </div>
                      </td>

                      <td>
                        <div className={`expiry-info ${expiryClass}`}>
                          <CalendarDays size={14} />
                          <div>
                            <span>{item.expiryDate ? formatDate(item.expiryDate) : "N/A"}</span>
                            {expiryNote && <small>{expiryNote}</small>}
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={`stock-status ${statusClass}`}>{status}</span>
                      </td>

                      <td>
                        <div className="inventory-actions">
                          <button
                            title="Edit product"
                            aria-label="Edit product"
                            onClick={() => openEditModal(item)}
                            disabled={busy}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="inventory-delete"
                            title="Delete product"
                            aria-label="Delete product"
                            onClick={() => deleteItem(item.id)}
                            disabled={busy}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="inventory-footer">
          Showing {visibleItems.length} of {inventory.length} products
        </div>
      </div>

      {/* Add / Edit Product Popup */}
      {showModal && (
        <div className="inventory-modal-overlay" onClick={closeModal}>
          <div
            className="inventory-modal"
            role="dialog"
            aria-label={editingItem ? "Edit product" : "Add new product"}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="inventory-modal-header">
              <div>
                <h2>{editingItem ? "Edit Product" : "Add New Product"}</h2>
                <p>Enter the product and stock information.</p>
              </div>

              <button
                type="button"
                className="inventory-modal-close"
                aria-label="Close"
                onClick={closeModal}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="inventory-form-group">
                <label>Product Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />
              </div>

              <div className="inventory-form-row">
                <div className="inventory-form-group">
                  <label>SKU / Product Code *</label>
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={handleChange}
                    placeholder="e.g. MED-001"
                    required
                  />
                </div>

                <div className="inventory-form-group">
                  <label>Category *</label>
                  <select name="category" value={form.category} onChange={handleChange}>
                    {categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="inventory-form-row">
                <div className="inventory-form-group">
                  <label>Stock Quantity *</label>
                  <input
                    type="number"
                    min="0"
                    name="quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    placeholder="Enter quantity"
                    required
                  />
                </div>

                <div className="inventory-form-group">
                  <label>Unit *</label>
                  <select name="unit" value={form.unit} onChange={handleChange}>
                    {units.map((unit) => (
                      <option key={unit}>{unit}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="inventory-form-row">
                <div className="inventory-form-group">
                  <label>Unit Price (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="Enter unit price"
                    required
                  />
                </div>

                <div className="inventory-form-group">
                  <label>Minimum Stock Level *</label>
                  <input
                    type="number"
                    min="0"
                    name="reorderLevel"
                    value={form.reorderLevel}
                    onChange={handleChange}
                    placeholder="Reorder quantity"
                    required
                  />
                </div>
              </div>

              <div className="inventory-form-group">
                <label>Supplier Name</label>
                <input
                  name="supplier"
                  value={form.supplier}
                  onChange={handleChange}
                  placeholder="Enter supplier name"
                />
              </div>

              <div className="inventory-form-group">
                <label>Expiry Date (if applicable)</label>
                <input
                  type="date"
                  name="expiryDate"
                  value={form.expiryDate}
                  onChange={handleChange}
                />
              </div>

              <div className="inventory-modal-actions">
                <button
                  type="button"
                  className="inventory-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button type="submit" className="inventory-save-btn" disabled={saving}>
                  {saving ? "Saving..." : editingItem ? "Update Product" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;