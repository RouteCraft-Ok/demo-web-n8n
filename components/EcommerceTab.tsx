'use client';
import { useState } from 'react';

interface EcommerceTabProps {
  sellerConfig: any;
  setSellerConfig: React.Dispatch<React.SetStateAction<any>>;
}

export default function EcommerceTab({ sellerConfig, setSellerConfig }: EcommerceTabProps) {
  const [roleMode, setRoleMode] = useState<'vendedor' | 'comprador'>('vendedor');
  const [loading, setLoading] = useState(false);
  const [responseSuccess, setResponseSuccess] = useState(false);

  // Estado del comprador
  const [selectedProduct, setSelectedProduct] = useState(sellerConfig.products[0] || null);
  const [quantity, setQuantity] = useState(1);
  const [customerData, setCustomerData] = useState({ nombre: '', email: '' });

  // Estado para crear nuevos productos (Modo Vendedor)
  const [newProduct, setNewProduct] = useState({ name: '', price: '', stock: '', icon: '📦' });
  const [ordersHistory, setOrdersHistory] = useState<any[]>([]);

  // Agregar nuevo producto al catálogo
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price || !newProduct.stock) return;

    const created = {
      id: Date.now().toString(),
      name: newProduct.name,
      price: Number(newProduct.price),
      stock: Number(newProduct.stock),
      icon: newProduct.icon || '📦',
    };

    setSellerConfig((prev: any) => ({
      ...prev,
      products: [...prev.products, created],
    }));

    if (!selectedProduct) setSelectedProduct(created);
    setNewProduct({ name: '', price: '', stock: '', icon: '📦' });
  };

  // Procesar Checkout y disparar n8n
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) {
      alert('¡Por favor seleccioná un producto!');
      return;
    }
    if (selectedProduct.stock < quantity) {
      alert('¡No hay suficiente stock disponible!');
      return;
    }
    setLoading(true);
    setResponseSuccess(false);

    // Stock que le quedará al negocio tras confirmarse la compra
    const stockRestante = selectedProduct.stock - quantity;

    const orderPayload = {
      event: 'NUEVA_COMPRA',
      vendedor_notificar: sellerConfig.adminChatId,
      cliente: {
        nombre: customerData.nombre,
        email: customerData.email,
      },
      compra: {
        producto: selectedProduct.name,
        precio_unitario: selectedProduct.price,
        cantidad: quantity,
        total: selectedProduct.price * quantity,
        stock_restante: stockRestante,
      },
      fecha: new Date().toISOString(),
    };

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Error al comunicar con n8n');
      }

      // Descontar Stock localmente
      setSellerConfig((prev: any) => ({
        ...prev,
        products: prev.products.map((p: any) =>
          p.id === selectedProduct.id ? { ...p, stock: stockRestante } : p
        ),
      }));

      // Guardar en Historial local
      setOrdersHistory((prev) => [orderPayload, ...prev]);

      setResponseSuccess(true);
      setCustomerData({ nombre: '', email: '' });
      setQuantity(1);
    } catch (err: any) {
      console.error(err);
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner Informativo del Bot (Exclusivo de la pestaña E-Commerce) */}
      <div className="bg-[var(--accent)]/10 border border-[var(--accent)]/20 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🤖</span>
          <div>
            <p className="font-bold text-[var(--accent)]">
              ¿Cómo funcionan las notificaciones en tiempo real?
            </p>
            <p className="text-[var(--text-muted)]">
              Al simular una compra, el <b>dueño del negocio</b> recibe la alerta instantánea en Telegram a través de nuestro Bot y el <b>comprador</b> recibe su comprobante por correo electrónico (por eso te pedimos tu email).
            </p>
          </div>
        </div>
        <a
          href={`https://t.me/${sellerConfig.botUsername}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[var(--accent)] hover:opacity-90 text-white font-bold px-4 py-2 rounded-xl transition shrink-0 whitespace-nowrap"
        >
          Abrir Bot en Telegram ➔
        </a>
      </div>

      {/* Selector de Rol Vendedor / Comprador */}
      <div className="bg-[var(--bg-card)] p-2 rounded-2xl border border-[var(--border-color)] flex justify-center gap-4 max-w-md mx-auto shadow-sm transition-colors duration-300">
        <button
          onClick={() => setRoleMode('vendedor')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            roleMode === 'vendedor'
              ? 'bg-[var(--accent)] text-white shadow-sm'
              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          ⚙️ Panel Vendedor
        </button>
        <button
          onClick={() => setRoleMode('comprador')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            roleMode === 'comprador'
              ? 'bg-[var(--accent)] text-white shadow-sm'
              : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
          }`}
        >
          🛍️ Simular Comprador
        </button>
      </div>

      {/* MODO VENDEDOR */}
      {roleMode === 'vendedor' && (
        <div className="space-y-6 max-w-4xl mx-auto">
          {/* Cargar Producto Nuevo */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-3xl p-6 space-y-4 shadow-sm">
            <h2 className="text-base font-bold text-[var(--text-main)]">➕ Cargar Nuevo Producto</h2>
            <form onSubmit={handleAddProduct} className="space-y-3">
              <div className="grid grid-cols-4 gap-2">
                <input
                  type="text"
                  placeholder="Emoji"
                  value={newProduct.icon}
                  onChange={(e) => setNewProduct({ ...newProduct, icon: e.target.value })}
                  className="bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-xl px-3 py-2 text-xs text-center text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Nombre producto"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="col-span-3 bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  placeholder="Precio (ARS)"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                />
                <input
                  type="number"
                  required
                  placeholder="Stock Inicial"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                  className="bg-[var(--bg-subtle)] border border-[var(--border-color)] rounded-xl px-3 py-2 text-xs text-[var(--text-main)] focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[var(--bg-subtle)] hover:bg-[var(--accent)] hover:text-white border border-[var(--border-color)] text-[var(--text-main)] font-bold py-2 rounded-xl text-xs transition cursor-pointer"
              >
                + Agregar al Inventario
              </button>
            </form>
          </div>

          {/* Gestión de Inventario */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-3xl p-6 space-y-4 shadow-sm">
            <h2 className="text-base font-bold text-[var(--text-main)]">📦 Catálogo e Inventario Actual</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {sellerConfig.products.map((p: any) => (
                <div key={p.id} className="bg-[var(--bg-subtle)] border border-[var(--border-color)] p-3 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{p.icon}</span>
                    <div>
                      <p className="text-xs font-bold text-[var(--text-main)]">{p.name}</p>
                      <p className="text-[10px] text-[var(--accent)] font-mono font-bold">${p.price.toLocaleString('es-AR')}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-1 rounded-full ${p.stock > 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                    {p.stock} unidades
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Historial de Ventas */}
          {ordersHistory.length > 0 && (
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-3xl p-6 space-y-4 shadow-sm">
              <h2 className="text-base font-bold text-[var(--accent)]">📋 Ventas Recientes Procesadas</h2>
              <div className="space-y-2">
                {ordersHistory.map((ord, idx) => (
                  <div key={idx} className="bg-[var(--bg-subtle)] border border-[var(--border-color)] p-3 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[var(--text-main)]">{ord.compra.producto} x{ord.compra.cantidad}</p>
                      <p className="text-[10px] text-[var(--text-muted)]">Cliente: {ord.cliente.nombre} ({ord.cliente.email || 'Sin email'})</p>
                    </div>
                    <span className="font-bold text-emerald-500 font-mono">${ord.compra.total.toLocaleString('es-AR')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODO COMPRADOR */}
      {roleMode === 'comprador' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Columna 1: Catálogo de compra */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-3xl p-6 space-y-6 shadow-sm">
            <h2 className="text-lg font-bold text-[var(--text-main)]">1. Seleccionar Producto</h2>
            <div className="space-y-3">
              {sellerConfig.products.map((prod: any) => (
                <div
                  key={prod.id}
                  onClick={() => setSelectedProduct(prod)}
                  className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                    selectedProduct?.id === prod.id
                      ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                      : 'border-[var(--border-color)] bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{prod.icon}</span>
                    <div>
                      <h4 className="text-sm font-bold text-[var(--text-main)]">{prod.name}</h4>
                      <span className="text-xs text-[var(--accent)] font-mono font-bold">
                        ${prod.price.toLocaleString('es-AR')} ARS
                      </span>
                    </div>
                  </div>
                  <span className={`text-xs font-mono px-2.5 py-1 rounded-full font-bold ${prod.stock > 0 ? 'bg-[var(--accent)]/10 text-[var(--accent)]' : 'bg-red-500/10 text-red-500'}`}>
                    {prod.stock > 0 ? `${prod.stock} disponibles` : 'Sin Stock'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Columna 2: Checkout completo */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-3xl p-6 space-y-6 shadow-sm">
            <h2 className="text-lg font-bold text-[var(--text-main)]">2. Datos de Compra</h2>
            <form onSubmit={handleCheckout} className="space-y-4">
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1 font-medium">Nombre completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Laura Pérez"
                  value={customerData.nombre}
                  onChange={(e) => setCustomerData({ ...customerData, nombre: e.target.value })}
                  className="w-full bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-main)] placeholder-[var(--text-muted)] rounded-xl px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1 font-medium">Email (para recibir el comprobante)</label>
                <input
                  type="email"
                  required
                  placeholder="tu_email@mail.com"
                  value={customerData.email}
                  onChange={(e) => setCustomerData({ ...customerData, email: e.target.value })}
                  className="w-full bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-main)] placeholder-[var(--text-muted)] rounded-xl px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1 font-medium">Cantidad</label>
                <input
                  type="number"
                  min="1"
                  max={selectedProduct ? selectedProduct.stock : 1}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full bg-[var(--bg-subtle)] border border-[var(--border-color)] text-[var(--text-main)] rounded-xl px-4 py-2.5 text-sm focus:border-[var(--accent)] focus:outline-none transition-colors"
                />
              </div>

              {/* Resumen del Total */}
              {selectedProduct && (
                <div className="bg-[var(--bg-subtle)] border border-[var(--border-color)] p-4 rounded-2xl flex justify-between items-center">
                  <span className="text-xs text-[var(--text-muted)] font-bold">TOTAL A PAGAR:</span>
                  <span className="text-lg font-extrabold text-[var(--accent)] font-mono">
                    ${(selectedProduct.price * quantity).toLocaleString('es-AR')} ARS
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !selectedProduct || selectedProduct.stock < 1}
                className="w-full bg-[var(--accent)] hover:opacity-90 disabled:opacity-50 text-white font-extrabold py-3.5 rounded-xl transition cursor-pointer shadow-sm mt-2"
              >
                {loading ? '⏳ Procesando Compra...' : '🛒 Confirmar Compra & Enviar Notificaciones'}
              </button>
            </form>

            {responseSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-2xl text-center text-xs text-emerald-500 font-bold">
                🚀 ¡Orden procesada! Alerta enviada a Telegram y comprobante al mail.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}