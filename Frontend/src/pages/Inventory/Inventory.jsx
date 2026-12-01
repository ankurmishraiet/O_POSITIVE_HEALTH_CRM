
import React, { useMemo, useState } from "react";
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
} from "lucide-react";

import "./Inventory.css";

const initialInventory = [
  {
    id: 1,
    name: "Paracetamol 500mg",
    sku: "MED-001",
    category: "Medicines",
    quantity: 250,
    unit: "Strips",
    price: 25,
    supplier: "HealthCare Pharma",
    reorderLevel: 50,
    expiryDate: "2027-08-15",
  },
  {
    id: 2,
    name: "Surgical Gloves",
    sku: "SUR-002",
    category: "Surgical Supplies",
    quantity: 35,
    unit: "Boxes",
    price: 120,
    supplier: "MedSupply India",
    reorderLevel: 50,
    expiryDate: "2028-03-20",
  },
  {
    id: 3,
    name: "Digital Thermometer",
    sku: "EQP-003",
    category: "Medical Equipment",
    quantity: 0,
    unit: "Pieces",
    price: 350,
    supplier: "MedTech Solutions",
    reorderLevel: 10,
    expiryDate: "",
  },
  {
    id: 4,
    name: "Disposable Syringes",
    sku: "CON-004",
    category: "Consumables",
    quantity: 500,
    unit: "Pieces",
    price: 8,
    supplier: "Care Supplies",
    reorderLevel: 100,
    expiryDate: "2027-04-10",
  },
  {
    id: 5,
    name: "Blood Collection Tubes",
    sku: "LAB-005",
    category: "Laboratory Supplies",
    quantity: 18,
    unit: "Boxes",
    price: 180,
    supplier: "LabCare India",
    reorderLevel: 30,
    expiryDate: "2027-01-10",
  },
  {
    id: 6,
    name: "Hand Sanitizer 500ml",
    sku: "CON-006",
    category: "Consumables",
    quantity: 120,
    unit: "Bottles",
    price: 95,
    supplier: "Care Supplies",
    reorderLevel: 30,
    expiryDate: "2027-12-15",
  },
  {
    id: 7,
    name: "Blood Pressure Monitor",
    sku: "EQP-007",
    category: "Medical Equipment",
    quantity: 12,
    unit: "Pieces",
    price: 1500,
    supplier: "MedTech Solutions",
    reorderLevel: 5,
    expiryDate: "",
  },
];

const categories = [
  "Medicines",
  "Medical Equipment",
  "Surgical Supplies",
  "Consumables",
  "Laboratory Supplies",
];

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

const getStockStatus = (item) => {
  if (item.quantity <= 0) return "Out of Stock";
  if (item.quantity <= item.reorderLevel) return "Low Stock";
  return "In Stock";
};

const Inventory = () => {
  const [inventory, setInventory] = useState(initialInventory);
  const [activeFilter, setActiveFilter] = useState("All Items");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isExpiringSoon = (item) => {
    if (!item.expiryDate) return false;

    const expiry = new Date(`${item.expiryDate}T00:00:00`);
    const daysRemaining = Math.ceil(
      (expiry - today) / (1000 * 60 * 60 * 24)
    );

    return daysRemaining >= 0 && daysRemaining <= 30;
  };

  const stats = useMemo(() => {
    const totalProducts = inventory.length;

    const totalUnits = inventory.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    const lowStock = inventory.filter(
      item => getStockStatus(item) === "Low Stock"
    ).length;

    const outOfStock = inventory.filter(
      item => getStockStatus(item) === "Out of Stock"
    ).length;

    const inventoryValue = inventory.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    );

    return {
      totalProducts,
      totalUnits,
      lowStock,
      outOfStock,
      inventoryValue,
    };
  }, [inventory]);

  const filteredInventory = inventory.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase()) ||
      item.supplier.toLowerCase().includes(search.toLowerCase());

    const status = getStockStatus(item);

    const matchesStatus =
      activeFilter === "All Items" ||
      (activeFilter === "Expiring Soon"
        ? isExpiringSoon(item)
        : status === activeFilter);

    const matchesCategory =
      categoryFilter === "All Categories" ||
      item.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const openAddModal = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({ ...item });
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newItem = {
      ...form,
      quantity: Number(form.quantity),
      price: Number(form.price),
      reorderLevel: Number(form.reorderLevel),
    };

    if (
      newItem.quantity < 0 ||
      newItem.price < 0 ||
      newItem.reorderLevel < 0
    ) {
      alert("Quantity, price and reorder level cannot be negative.");
      return;
    }

    if (editingItem) {
      setInventory(prev =>
        prev.map(item =>
          item.id === editingItem.id
            ? { ...newItem, id: editingItem.id }
            : item
        )
      );
    } else {
      setInventory(prev => [
        ...prev,
        {
          ...newItem,
          id: Date.now(),
        },
      ]);
    }

    setShowModal(false);
    setEditingItem(null);
    setForm(emptyForm);
  };

  const deleteItem = (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      setInventory(prev => prev.filter(item => item.id !== id));
    }
  };

  const updateStock = (item, amount) => {
    const nextQuantity = item.quantity + amount;

    if (nextQuantity < 0) {
      alert("Stock quantity cannot be negative.");
      return;
    }

    setInventory(prev =>
      prev.map(product =>
        product.id === item.id
          ? { ...product, quantity: nextQuantity }
          : product
      )
    );
  };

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

    const rows = inventory.map(item => [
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
      .map(row =>
        row.map(value =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "medicore-inventory-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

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

  return (
    <div className="inventory-page">

      {/* Header */}
      <div className="inventory-header">
        <div>
          <h1>Inventory Management</h1>
          <p>
            Manage medical supplies, products and stock availability.
          </p>
        </div>

        <div className="inventory-header-actions">
          <button
            className="inventory-export-btn"
            onClick={handleExport}
          >
            <Download size={17} />
            Export
          </button>

          <button
            className="inventory-add-btn"
            onClick={openAddModal}
          >
            <Plus size={19} />
            Add New Product
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="inventory-stats">
        {statCards.map((stat, index) => (
          <div className="inventory-stat-card" key={index}>
            <div className="inventory-stat-top">
              <div className={`inventory-stat-icon ${stat.className}`}>
                {stat.icon}
              </div>
            </div>

            <p>{stat.title}</p>
            <h2>{stat.value}</h2>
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
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Filters */}
        <div className="inventory-filter-section">

          <div className="inventory-tabs">
            {[
              "All Items",
              "In Stock",
              "Low Stock",
              "Out of Stock",
              "Expiring Soon",
            ].map(filter => (
              <button
                key={filter}
                className={activeFilter === filter ? "active" : ""}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="inventory-category-filter">
            <Filter size={16} />
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
            >
              <option>All Categories</option>
              {categories.map(category => (
                <option key={category}>{category}</option>
              ))}
            </select>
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
              {filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan="8">
                    <div className="inventory-empty">
                      <Package size={40} />
                      <h3>No products found</h3>
                      <p>Try changing your search or filters.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredInventory.map(item => {
                  const status = getStockStatus(item);

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="inventory-product">
                          <div className="product-avatar">
                            <Package size={19} />
                          </div>

                          <div>
                            <strong>{item.name}</strong>
                            <span>{item.sku}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="inventory-category">
                          {item.category}
                        </span>
                      </td>

                      <td>
                        <div className="stock-quantity">
                          <strong>{item.quantity}</strong>
                          <span>{item.unit}</span>
                          <div className="stock-adjust-actions">
                            <button
                              onClick={() => updateStock(item, -1)}
                              disabled={item.quantity <= 0}
                              title="Decrease stock"
                            >
                              −
                            </button>

                            <button
                              onClick={() => updateStock(item, 1)}
                              title="Increase stock"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </td>

                      <td className="inventory-price">
                        ₹{item.price.toLocaleString("en-IN")}
                      </td>

                      <td>
                        <div className="supplier-info">
                          <Truck size={15} />
                          {item.supplier || "Not specified"}
                        </div>
                      </td>

                      <td>
                        <div className="expiry-info">
                          <CalendarDays size={14} />
                          {item.expiryDate || "N/A"}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`stock-status ${
                            status.toLowerCase().replaceAll(" ", "-")
                          }`}
                        >
                          {status}
                        </span>
                      </td>

                      <td>
                        <div className="inventory-actions">
                          <button
                            title="Edit product"
                            onClick={() => openEditModal(item)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="inventory-delete"
                            title="Delete product"
                            onClick={() => deleteItem(item.id)}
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
          Showing {filteredInventory.length} of {inventory.length} products
        </div>

      </div>

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div className="inventory-modal-overlay">
          <div className="inventory-modal">

            <div className="inventory-modal-header">
              <div>
                <h2>
                  {editingItem ? "Edit Product" : "Add New Product"}
                </h2>
                <p>Enter the product and stock information.</p>
              </div>

              <button
                type="button"
                className="inventory-modal-close"
                onClick={() => setShowModal(false)}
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
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    {categories.map(category => (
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
                  <select
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                  >
                    <option>Pieces</option>
                    <option>Boxes</option>
                    <option>Strips</option>
                    <option>Bottles</option>
                    <option>Packets</option>
                    <option>Sets</option>
                    <option>Units</option>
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
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inventory-save-btn"
                >
                  {editingItem ? "Update Product" : "Add Product"}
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
