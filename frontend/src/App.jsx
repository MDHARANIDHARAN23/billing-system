import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:8082/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Data States
  const [customers, setCustomers] = useState([]);
  const [items, setItems] = useState([]);
  const [bills, setBills] = useState([]);

  // Loading & Notifications
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Customer Form
  const [customerForm, setCustomerForm] = useState({ name: '', phone: '' });

  // Item Form (Add)
  const [itemForm, setItemForm] = useState({ itemId: '', itemName: '', pricePerUnit: '' });

  // Item Edit Modal
  const [editingItem, setEditingItem] = useState(null); // null = no edit, else { itemId, itemName, pricePerUnit }

  // POS Cart
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [selectedQty, setSelectedQty] = useState(1);

  // Invoice Viewer
  const [searchInvoiceId, setSearchInvoiceId] = useState('');
  const [currentInvoice, setCurrentInvoice] = useState(null);

  useEffect(() => {
    fetchCustomers();
    fetchItems();
    fetchBills();
  }, []);

  const triggerNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  // ─── API Helpers ───────────────────────────────────────────────
  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_BASE}/customers`);
      if (res.ok) setCustomers(await res.json());
    } catch { /* silent */ }
  };

  const fetchItems = async () => {
    try {
      const res = await fetch(`${API_BASE}/items`);
      if (res.ok) setItems(await res.json());
    } catch { /* silent */ }
  };

  const fetchBills = async () => {
    try {
      const res = await fetch(`${API_BASE}/bills`);
      if (res.ok) setBills(await res.json());
    } catch { /* silent */ }
  };

  // ─── Customers ─────────────────────────────────────────────────
  const handleAddCustomer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerForm),
      });
      const data = await res.text();
      if (res.ok) {
        triggerNotification('success', 'Customer added successfully!');
        setCustomerForm({ name: '', phone: '' });
        fetchCustomers();
      } else {
        triggerNotification('error', data || 'Failed to add customer.');
      }
    } catch {
      triggerNotification('error', 'Network error connecting to backend.');
    } finally {
      setLoading(false);
    }
  };

  // ─── Items ─────────────────────────────────────────────────────
  const handleAddItem = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId: parseInt(itemForm.itemId),
          itemName: itemForm.itemName,
          pricePerUnit: parseFloat(itemForm.pricePerUnit),
        }),
      });
      const data = await res.text();
      if (res.ok) {
        triggerNotification('success', 'Item added successfully!');
        setItemForm({ itemId: '', itemName: '', pricePerUnit: '' });
        fetchItems();
      } else {
        triggerNotification('error', data || 'Failed to add item.');
      }
    } catch {
      triggerNotification('error', 'Network error connecting to backend.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/items/${itemId}`, { method: 'DELETE' });
      const data = await res.text();
      if (res.ok) {
        triggerNotification('success', 'Item deleted successfully.');
        // Remove from local state immediately for instant UI feedback
        setItems(prev => prev.filter(i => i.itemId !== itemId));
        // Also remove from cart if present
        setCart(prev => prev.filter(ci => ci.item.itemId !== itemId));
      } else {
        triggerNotification('error', data || 'Failed to delete item.');
      }
    } catch {
      triggerNotification('error', 'Network error connecting to backend.');
    } finally {
      setLoading(false);
    }
  };

  const openEditItem = (item) => {
    setEditingItem({ ...item });
  };

  const handleUpdateItem = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/items/${editingItem.itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemName: editingItem.itemName,
          pricePerUnit: parseFloat(editingItem.pricePerUnit),
        }),
      });
      const data = await res.text();
      if (res.ok) {
        triggerNotification('success', 'Item updated successfully!');
        setEditingItem(null);
        fetchItems();
      } else {
        triggerNotification('error', data || 'Failed to update item.');
      }
    } catch {
      triggerNotification('error', 'Network error connecting to backend.');
    } finally {
      setLoading(false);
    }
  };

  // ─── POS Cart ──────────────────────────────────────────────────
  const handleAddToCart = () => {
    if (!selectedItemId) {
      triggerNotification('error', 'Please select an item from the dropdown.');
      return;
    }
    if (!selectedQty || selectedQty <= 0) {
      triggerNotification('error', 'Quantity must be at least 1.');
      return;
    }
    const item = items.find(i => String(i.itemId) === String(selectedItemId));
    if (!item) {
      triggerNotification('error', 'Selected item not found.');
      return;
    }
    const qty = parseInt(selectedQty);
    setCart(prev => {
      const existing = prev.find(ci => ci.item.itemId === item.itemId);
      if (existing) {
        return prev.map(ci =>
          ci.item.itemId === item.itemId ? { ...ci, quantity: ci.quantity + qty } : ci
        );
      }
      return [...prev, { item, quantity: qty }];
    });
    setSelectedItemId('');
    setSelectedQty(1);
  };

  const updateCartQuantity = (itemId, qty) => {
    if (qty <= 0) {
      setCart(prev => prev.filter(ci => ci.item.itemId !== itemId));
    } else {
      setCart(prev => prev.map(ci =>
        ci.item.itemId === itemId ? { ...ci, quantity: qty } : ci
      ));
    }
  };

  const removeFromCart = (itemId) => {
    setCart(prev => prev.filter(ci => ci.item.itemId !== itemId));
  };

  const getCartTotal = () =>
    cart.reduce((total, ci) => total + ci.item.pricePerUnit * ci.quantity, 0);

  const handleFinalizeBill = async () => {
    if (!selectedCustomerId) {
      triggerNotification('error', 'Please select a customer first.');
      return;
    }
    if (cart.length === 0) {
      triggerNotification('error', 'Cart is empty. Add items before checking out.');
      return;
    }
    setLoading(true);
    try {
      // 1. Create bill
      const billRes = await fetch(`${API_BASE}/bills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: parseInt(selectedCustomerId),
          billDate: new Date().toISOString().split('T')[0],
        }),
      });
      if (!billRes.ok) throw new Error(await billRes.text());
      const createdBill = await billRes.json();
      const newBillId = createdBill.billId;

      // 2. Add items
      const itemsPayload = cart.map(ci => ({
        itemId: ci.item.itemId,
        quantity: ci.quantity,
      }));
      const itemsRes = await fetch(`${API_BASE}/bills/${newBillId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemsPayload),
      });
      if (!itemsRes.ok) throw new Error(await itemsRes.text());

      triggerNotification('success', `Invoice #${newBillId} created successfully!`);
      setCart([]);
      setSelectedCustomerId('');
      fetchBills();
      fetchInvoiceDetails(newBillId);
    } catch (err) {
      triggerNotification('error', err.message || 'Error checking out.');
    } finally {
      setLoading(false);
    }
  };

  // ─── Invoice ───────────────────────────────────────────────────
  const fetchInvoiceDetails = async (billId) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/bills/${billId}`);
      if (res.ok) {
        setCurrentInvoice(await res.json());
        setActiveTab('invoice');
      } else {
        triggerNotification('error', (await res.text()) || 'Invoice not found.');
      }
    } catch {
      triggerNotification('error', 'Error fetching invoice details.');
    } finally {
      setLoading(false);
    }
  };

  // ─── Render ────────────────────────────────────────────────────
  return (
    <div className="app-container">

      {/* Edit Item Modal */}
      {editingItem && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 10000, backdropFilter: 'blur(6px)',
        }}>
          <div className="glass-panel" style={{ padding: '2.5rem', width: '460px', position: 'relative' }}>
            <button
              onClick={() => setEditingItem(null)}
              style={{
                position: 'absolute', top: '1rem', right: '1rem',
                background: 'var(--danger)', color: '#fff', border: 'none',
                borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer',
                fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >×</button>
            <h2 style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>
              ✏️ Edit Item #{editingItem.itemId}
            </h2>
            <form onSubmit={handleUpdateItem}>
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Item ID (Read-only)</label>
                <input
                  type="number"
                  className="form-input"
                  value={editingItem.itemId}
                  disabled
                  style={{ opacity: 0.5, cursor: 'not-allowed' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Item Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingItem.itemName}
                  onChange={e => setEditingItem({ ...editingItem, itemName: e.target.value })}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                <label className="form-label">Price per Unit ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className="form-input"
                  value={editingItem.pricePerUnit}
                  onChange={e => setEditingItem({ ...editingItem, pricePerUnit: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  💾 Save Changes
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setEditingItem(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-logo">⚡ BillingPOS</span>
        </div>
        <ul className="nav-links">
          {[
            { key: 'dashboard', icon: '📊', label: 'Dashboard' },
            { key: 'billing', icon: '🛒', label: 'Billing (POS)' },
            { key: 'customers', icon: '👥', label: 'Customers' },
            { key: 'items', icon: '📦', label: 'Items Catalog' },
            { key: 'invoice', icon: '🧾', label: 'Invoice Viewer' },
          ].map(({ key, icon, label }) => (
            <li
              key={key}
              className={`nav-item ${activeTab === key ? 'active' : ''}`}
              onClick={() => setActiveTab(key)}
            >
              {icon} {label}
            </li>
          ))}
        </ul>
        <div style={{ marginTop: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Backend: {API_BASE}
        </div>
      </aside>

      {/* Main */}
      <main className="main-content">

        {/* Loading Overlay */}
        {loading && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.8)',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            zIndex: 9999,
          }}>
            <div style={{
              width: '50px', height: '50px', border: '5px solid var(--text-muted)',
              borderTopColor: 'var(--accent-primary)', borderRadius: '50%',
              animation: 'spin 1s linear infinite',
            }} />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {/* Toast */}
        {notification && (
          <div className={`alert alert-${notification.type}`}>
            {notification.type === 'success' ? '✅' : '❌'} {notification.message}
          </div>
        )}

        {/* ── DASHBOARD ─────────────────────────────────────────── */}
        {activeTab === 'dashboard' && (
          <div>
            <div className="page-header">
              <div>
                <h1 className="page-title">Dashboard Overview</h1>
                <p className="page-subtitle">Real-time billing statistics and recent invoices</p>
              </div>
              <button onClick={() => { fetchCustomers(); fetchItems(); fetchBills(); }} className="btn btn-secondary">
              </button>
            </div>

            <div className="dashboard-grid">
              <div className="glass-panel stat-card">
                <div className="stat-title">Total Customers</div>
                <div className="stat-value">{customers.length}</div>
                <div className="stat-desc">Registered profiles in database</div>
              </div>
              <div className="glass-panel stat-card">
                <div className="stat-title">Catalog Items</div>
                <div className="stat-value">{items.length}</div>
                <div className="stat-desc">Available products for billing</div>
              </div>
              <div className="glass-panel stat-card">
                <div className="stat-title">Total Invoices</div>
                <div className="stat-value">{bills.length}</div>
                <div className="stat-desc">Completed orders on record</div>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h2 style={{ marginBottom: '1.25rem', fontFamily: 'var(--font-heading)' }}>Recent Invoices</h2>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Invoice #</th>
                      <th>Date</th>
                      <th>Customer</th>
                      <th>Grand Total</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bills.length === 0 ? (
                      <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No invoices yet.</td></tr>
                    ) : bills.slice(0, 10).map(bill => (
                      <tr key={bill.billId}>
                        <td>#{bill.billId}</td>
                        <td>{bill.billDate}</td>
                        <td>{bill.customerName}</td>
                        <td style={{ fontWeight: '600', color: 'var(--success)' }}>
                          ₹{Number(bill.grandTotal || 0).toFixed(2)}
                        </td>
                        <td>
                          <button
                            onClick={() => fetchInvoiceDetails(bill.billId)}
                            className="btn btn-secondary"
                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── BILLING POS ───────────────────────────────────────── */}
        {activeTab === 'billing' && (
          <div>
            <div className="page-header">
              <div>
                <h1 className="page-title">Billing Desk</h1>
                <p className="page-subtitle">Select customer, add items manually and generate invoice</p>
              </div>
            </div>

            <div className="pos-layout">
              {/* LEFT — Cart */}
              <div className="glass-panel pos-cart">
                <div className="cart-header">
                  <h3 style={{ margin: 0 }}>🛒 Active Basket ({cart.length} items)</h3>
                  <button onClick={() => setCart([])} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                    Clear All
                  </button>
                </div>

                <div className="cart-items">
                  {cart.length === 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-muted)' }}>
                      <span style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</span>
                      <p>Basket is empty.</p>
                      <p style={{ fontSize: '0.85rem' }}>Select items from the panel on the right.</p>
                    </div>
                  ) : (
                    cart.map(ci => (
                      <div key={ci.item.itemId} className="cart-item-row">
                        <div>
                          <div style={{ fontWeight: '600' }}>{ci.item.itemName}</div>
                          <small style={{ color: 'var(--text-muted)' }}>
                            ID: {ci.item.itemId} | ₹{Number(ci.item.pricePerUnit).toFixed(2)} each
                          </small>
                        </div>
                        <div className="quantity-controls">
                          <button onClick={() => updateCartQuantity(ci.item.itemId, ci.quantity - 1)} className="qty-btn">−</button>
                          <input
                            type="number"
                            className="form-input"
                            value={ci.quantity}
                            onChange={e => updateCartQuantity(ci.item.itemId, parseInt(e.target.value) || 1)}
                            style={{ width: '60px', padding: '0.2rem', textAlign: 'center' }}
                          />
                          <button onClick={() => updateCartQuantity(ci.item.itemId, ci.quantity + 1)} className="qty-btn">+</button>
                        </div>
                        <div style={{ fontWeight: '700', color: 'var(--success)', textAlign: 'right' }}>
                          ₹{(ci.item.pricePerUnit * ci.quantity).toFixed(2)}
                        </div>
                        <button onClick={() => removeFromCart(ci.item.itemId)} className="btn btn-danger" style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}>
                          ✕
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="cart-summary">
                  <div className="summary-row">
                    <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                    <span style={{ fontWeight: '600' }}>₹{getCartTotal().toFixed(2)}</span>
                  </div>
                  <div className="summary-row" style={{ borderTop: '1px dashed var(--glass-border)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                    <span className="grand-total" style={{ fontSize: '1.1rem' }}>Grand Total</span>
                    <span className="grand-total" style={{ fontSize: '1.75rem', color: 'var(--success)' }}>
                      ₹{getCartTotal().toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT — Controls */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                {/* 1. Select Customer */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                  <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>1. Select Customer</h3>
                  <div className="form-group">
                    <label className="form-label">Customer Profile</label>
                    <select
                      className="form-select"
                      value={selectedCustomerId}
                      onChange={e => setSelectedCustomerId(e.target.value)}
                    >
                      <option value="">-- Choose Customer --</option>
                      {customers.map(c => (
                        <option key={c.customerId} value={c.customerId}>
                          {c.name} ({c.phone})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 2. Add Item Manually */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                  <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>2. Add Items to Basket</h3>
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label className="form-label">Select Product</label>
                    <select
                      className="form-select"
                      value={selectedItemId}
                      onChange={e => setSelectedItemId(e.target.value)}
                    >
                      <option value="">-- Choose Item --</option>
                      {items.map(i => (
                        <option key={i.itemId} value={i.itemId}>
                          [{i.itemId}] {i.itemName} — ₹{Number(i.pricePerUnit).toFixed(2)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group" style={{ marginBottom: '1rem' }}>
                    <label className="form-label">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      className="form-input"
                      value={selectedQty}
                      onChange={e => setSelectedQty(e.target.value)}
                    />
                  </div>
                  <button onClick={handleAddToCart} className="btn btn-primary" style={{ width: '100%' }}>
                    ➕ Add to Basket
                  </button>
                </div>

                {/* 3. Checkout */}
                <button
                  onClick={handleFinalizeBill}
                  disabled={!selectedCustomerId || cart.length === 0}
                  className={`btn btn-success ${(!selectedCustomerId || cart.length === 0) ? 'btn-disabled' : ''}`}
                  style={{ width: '100%', padding: '1.25rem', fontSize: '1.1rem' }}
                >
                  🚀 Finalize Bill & Generate Invoice
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── CUSTOMERS ─────────────────────────────────────────── */}
        {activeTab === 'customers' && (
          <div>
            <div className="page-header">
              <div>
                <h1 className="page-title">Customer Database</h1>
                <p className="page-subtitle">Register and manage customer profiles</p>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
              <h2 style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Add New Customer</h2>
              <form onSubmit={handleAddCustomer}>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. John Doe"
                      value={customerForm.name}
                      onChange={e => setCustomerForm({ ...customerForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number (10 digits)</label>
                    <input
                      type="tel"
                      className="form-input"
                      placeholder="e.g. 9876543210"
                      pattern="[0-9]{10}"
                      maxLength="10"
                      value={customerForm.phone}
                      onChange={e => setCustomerForm({ ...customerForm, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">💾 Save Profile</button>
              </form>
            </div>

            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h2 style={{ marginBottom: '1.25rem', fontFamily: 'var(--font-heading)' }}>
                Registered Customers ({customers.length})
              </h2>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.length === 0 ? (
                      <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No customers yet.</td></tr>
                    ) : customers.map(c => (
                      <tr key={c.customerId}>
                        <td>#{c.customerId}</td>
                        <td>{c.name}</td>
                        <td>{c.phone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── ITEMS CATALOG ─────────────────────────────────────── */}
        {activeTab === 'items' && (
          <div>
            <div className="page-header">
              <div>
                <h1 className="page-title">Items Inventory</h1>
                <p className="page-subtitle">Manage products, prices and catalog IDs</p>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
              <h2 style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Add New Item</h2>
              <form onSubmit={handleAddItem}>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Item ID (Numeric)</label>
                    <input
                      type="number"
                      className="form-input"
                      placeholder="e.g. 1006"
                      value={itemForm.itemId}
                      onChange={e => setItemForm({ ...itemForm, itemId: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Item Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Ergonomic Chair"
                      value={itemForm.itemName}
                      onChange={e => setItemForm({ ...itemForm, itemName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price per Unit (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="form-input"
                      placeholder="0.00"
                      value={itemForm.pricePerUnit}
                      onChange={e => setItemForm({ ...itemForm, pricePerUnit: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary">➕ Add Product</button>
              </form>
            </div>

            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h2 style={{ marginBottom: '1.25rem', fontFamily: 'var(--font-heading)' }}>
                Items Catalog ({items.length})
              </h2>
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Item ID</th>
                      <th>Name</th>
                      <th>Unit Price</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No items in catalog. Add some above.</td></tr>
                    ) : items.map(item => (
                      <tr key={item.itemId}>
                        <td><span style={{ fontFamily: 'monospace', background: 'rgba(99,102,241,0.15)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>{item.itemId}</span></td>
                        <td>{item.itemName}</td>
                        <td style={{ fontWeight: '600' }}>₹{Number(item.pricePerUnit).toFixed(2)}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              onClick={() => openEditItem(item)}
                              className="btn btn-secondary"
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item.itemId)}
                              className="btn btn-danger"
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── INVOICE VIEWER ────────────────────────────────────── */}
        {activeTab === 'invoice' && (
          <div>
            <div className="page-header">
              <div>
                <h1 className="page-title">Invoice Viewer</h1>
                <p className="page-subtitle">Search, preview, and print billing receipts</p>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div className="form-group" style={{ flexGrow: 1 }}>
                  <label className="form-label">Search by Invoice ID</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Enter Bill ID..."
                    value={searchInvoiceId}
                    onChange={e => setSearchInvoiceId(e.target.value)}
                  />
                </div>
                <button
                  onClick={() => searchInvoiceId && fetchInvoiceDetails(searchInvoiceId)}
                  className="btn btn-primary"
                  style={{ height: '48px' }}
                >
                  🔍 Search
                </button>
              </div>
            </div>

            {currentInvoice ? (
              <div className="invoice-card glass-panel">
                <div className="invoice-header">
                  <div>
                    <h2 style={{ fontSize: '2rem', color: 'var(--accent-secondary)', fontFamily: 'var(--font-heading)' }}>
                      ⚡ BILLING SYSTEM
                    </h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Professional Invoice</p>
                  </div>
                  <div className="invoice-meta">
                    <h3 style={{ fontSize: '1.5rem', color: '#fff' }}>INVOICE</h3>
                    <p style={{ fontWeight: '600', fontSize: '1.1rem' }}>#{currentInvoice.billId}</p>
                    <p style={{ color: 'var(--text-secondary)' }}>Date: {currentInvoice.billDate}</p>
                  </div>
                </div>

                <div className="invoice-bill-to">
                  <h4 style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Bill To:</h4>
                  <p style={{ fontSize: '1.2rem', fontWeight: '700' }}>{currentInvoice.customerName}</p>
                  <p style={{ color: 'var(--text-secondary)' }}>📞 {currentInvoice.customerPhone}</p>
                </div>

                <div className="table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Item ID</th>
                        <th>Item Name</th>
                        <th style={{ textAlign: 'right' }}>Unit Price</th>
                        <th style={{ textAlign: 'center' }}>Qty</th>
                        <th style={{ textAlign: 'right' }}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(currentInvoice.items || []).map((line, idx) => (
                        <tr key={idx}>
                          <td>{line.itemId}</td>
                          <td>{line.itemName}</td>
                          <td style={{ textAlign: 'right' }}>₹{Number(line.pricePerUnit).toFixed(2)}</td>
                          <td style={{ textAlign: 'center' }}>{line.quantity}</td>
                          <td style={{ textAlign: 'right', fontWeight: '600' }}>₹{Number(line.totalPrice).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '2px solid var(--bg-tertiary)', paddingTop: '1.5rem', marginTop: '1.5rem' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>Grand Total</div>
                    <div style={{ fontSize: '2.25rem', fontWeight: '800', color: 'var(--success)' }}>
                      ₹{Number(currentInvoice.grandTotal).toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="invoice-footer">
                  <p>Thank you for your business!</p>
                  <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Generated by ⚡ BillingPOS</p>
                </div>

                <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                  <button onClick={() => window.print()} className="btn btn-primary">🖨️ Print Invoice</button>
                  <button onClick={() => setActiveTab('billing')} className="btn btn-secondary">Back to POS</button>
                  <button onClick={() => setCurrentInvoice(null)} className="btn btn-danger">✕ Close</button>
                </div>
              </div>
            ) : (
              <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <span style={{ fontSize: '3rem' }}>🔍</span>
                <p style={{ marginTop: '1rem' }}>No invoice loaded.</p>
                <p style={{ fontSize: '0.85rem' }}>Enter a Bill ID above, or complete a transaction in the POS desk.</p>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
