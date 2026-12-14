import React, { useCallback, useEffect, useState } from 'react';
import { orderService } from '../services/apiServices';
import { Order, OrderDetail, PagedResult } from '../types/models';

export const OrdersPage: React.FC = () => {
  const [tab, setTab] = useState<'orders' | 'details'>('orders');
  const [orders, setOrders] = useState<PagedResult<Order>>({ items: [], totalCount: 0, page: 1, size: 15 });
  const [details, setDetails] = useState<PagedResult<OrderDetail>>({ items: [], totalCount: 0, page: 1, size: 15 });
  const [orderFilters, setOrderFilters] = useState<Record<string, string>>({
    search: '',
    shipCountry: '',
    shipCity: '',
    shipped: '',
    orderDateFrom: '',
    orderDateTo: '',
  });
  const [detailFilters, setDetailFilters] = useState<Record<string, string>>({
    orderId: '',
    productSearch: '',
    minUnitPrice: '',
    maxUnitPrice: '',
    hasDiscount: '',
  });
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [shipName, setShipName] = useState('');
  const [shipCountry, setShipCountry] = useState('');
  const [shipCity, setShipCity] = useState('');
  const [freight, setFreight] = useState('0');
  const [lineProductId, setLineProductId] = useState('');
  const [linePrice, setLinePrice] = useState('100');
  const [lineQty, setLineQty] = useState('1');
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      setOrders(await orderService.getPaged({ ...orderFilters, page, size: 15 }));
    } catch {
      setFeedback('Error al consultar órdenes.');
    }
  }, [orderFilters, page]);

  const loadDetails = useCallback(async () => {
    try {
      setDetails(await orderService.getPagedDetails({ ...detailFilters, page, size: 15 }));
    } catch {
      setFeedback('Error al consultar detalles de órdenes.');
    }
  }, [detailFilters, page]);

  useEffect(() => {
    if (tab === 'orders') loadOrders();
    else loadDetails();
  }, [tab, loadOrders, loadDetails]);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await orderService.create({
        shipName: shipName || null,
        shipCountry: shipCountry || null,
        shipCity: shipCity || null,
        freight: Number(freight) || 0,
        details: lineProductId
          ? [{ productId: lineProductId, unitPrice: Number(linePrice), quantity: Number(lineQty), discount: 0 }]
          : [],
      });
      setShowModal(false);
      setFeedback('Orden creada correctamente.');
      loadOrders();
    } catch {
      setFeedback('Error al crear la orden.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Órdenes y Detalles</h2>
          <p className="text-sm text-slate-500">Gestión integral de Orders y OrderDetails con búsqueda multiparámetro</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
        >
          + Nueva orden
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 text-sm">
          {feedback}
        </div>
      )}

      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => { setPage(1); setTab('orders'); }}
          className={`px-4 py-2 text-sm font-medium border-b-2 ${tab === 'orders' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'}`}
        >
          Órdenes ({orders.totalCount})
        </button>
        <button
          onClick={() => { setPage(1); setTab('details'); }}
          className={`px-4 py-2 text-sm font-medium border-b-2 ${tab === 'details' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'}`}
        >
          Detalles de Órdenes ({details.totalCount})
        </button>
      </div>

      {tab === 'orders' ? (
        <>
          <div className="bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <input placeholder="Buscar envío/cliente..." value={orderFilters.search} onChange={(e) => { setPage(1); setOrderFilters((p) => ({ ...p, search: e.target.value })); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
            <input placeholder="País envío" value={orderFilters.shipCountry} onChange={(e) => { setPage(1); setOrderFilters((p) => ({ ...p, shipCountry: e.target.value })); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
            <input placeholder="Ciudad envío" value={orderFilters.shipCity} onChange={(e) => { setPage(1); setOrderFilters((p) => ({ ...p, shipCity: e.target.value })); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
            <input type="date" value={orderFilters.orderDateFrom} onChange={(e) => { setPage(1); setOrderFilters((p) => ({ ...p, orderDateFrom: e.target.value })); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
            <input type="date" value={orderFilters.orderDateTo} onChange={(e) => { setPage(1); setOrderFilters((p) => ({ ...p, orderDateTo: e.target.value })); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
            <select value={orderFilters.shipped} onChange={(e) => { setPage(1); setOrderFilters((p) => ({ ...p, shipped: e.target.value })); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm">
              <option value="">Envío: Todos</option>
              <option value="true">Enviadas</option>
              <option value="false">Pendientes</option>
            </select>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Orden ID</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Destinatario</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">País / Ciudad</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Flete</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Total</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.items.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Sin órdenes registradas.</td></tr>
                ) : (
                  orders.items.map((o) => (
                    <tr key={o.orderId} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{o.orderId.substring(0, 8)}...</td>
                      <td className="px-4 py-3 text-slate-800">{o.shipName || o.customerCompanyName || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{[o.shipCity, o.shipCountry].filter(Boolean).join(', ') || '—'}</td>
                      <td className="px-4 py-3 text-right">${(o.freight ?? 0).toFixed(2)}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">${o.totalAmount.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={async () => { if (window.confirm('¿Eliminar orden?')) { await orderService.remove(o.orderId); loadOrders(); } }}
                          className="text-rose-600 hover:text-rose-800 text-xs font-medium"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <>
          <div className="bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input placeholder="OrderId..." value={detailFilters.orderId} onChange={(e) => { setPage(1); setDetailFilters((p) => ({ ...p, orderId: e.target.value })); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
            <input placeholder="Buscar producto..." value={detailFilters.productSearch} onChange={(e) => { setPage(1); setDetailFilters((p) => ({ ...p, productSearch: e.target.value })); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
            <input type="number" placeholder="Precio mín." value={detailFilters.minUnitPrice} onChange={(e) => { setPage(1); setDetailFilters((p) => ({ ...p, minUnitPrice: e.target.value })); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
            <input type="number" placeholder="Precio máx." value={detailFilters.maxUnitPrice} onChange={(e) => { setPage(1); setDetailFilters((p) => ({ ...p, maxUnitPrice: e.target.value })); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
            <select value={detailFilters.hasDiscount} onChange={(e) => { setPage(1); setDetailFilters((p) => ({ ...p, hasDiscount: e.target.value })); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm">
              <option value="">Descuento: Todos</option>
              <option value="true">Con descuento</option>
              <option value="false">Sin descuento</option>
            </select>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">OrderId</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Producto</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Precio Unit.</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Cantidad</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Total Línea</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {details.items.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">Sin detalles registrados.</td></tr>
                ) : (
                  details.items.map((d) => (
                    <tr key={`${d.orderId}-${d.productId}`} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs">{d.orderId.substring(0, 8)}...</td>
                      <td className="px-4 py-3">{d.productName || d.productId}</td>
                      <td className="px-4 py-3 text-right">${d.unitPrice.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right">{d.quantity}</td>
                      <td className="px-4 py-3 text-right font-semibold">${d.lineTotal.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold mb-4">Nueva Orden</h3>
            <form onSubmit={handleCreateOrder} className="space-y-3">
              <input placeholder="Nombre destinatario" value={shipName} onChange={(e) => setShipName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Ciudad" value={shipCity} onChange={(e) => setShipCity(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input placeholder="País" value={shipCountry} onChange={(e) => setShipCountry(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <input type="number" step="0.01" placeholder="Flete" value={freight} onChange={(e) => setFreight(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              <div className="pt-2 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-600 mb-2">Detalle inicial (opcional)</p>
                <input placeholder="ProductId (GUID)" value={lineProductId} onChange={(e) => setLineProductId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm mb-2" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" step="0.01" placeholder="Precio" value={linePrice} onChange={(e) => setLinePrice(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input type="number" placeholder="Cantidad" value={lineQty} onChange={(e) => setLineQty(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm rounded-lg border">Cancelar</button>
                <button type="submit" className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white font-medium">Crear Orden</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
