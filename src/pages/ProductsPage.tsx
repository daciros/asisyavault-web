import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { categoryService, productService } from '../services/apiServices';
import { Category, PagedResult, Product } from '../types/models';

export const ProductsPage: React.FC = () => {
  const [data, setData] = useState<PagedResult<Product>>({ items: [], totalCount: 0, page: 1, size: 20 });
  const [categories, setCategories] = useState<Category[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({
    search: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    discontinued: '',
    sortBy: 'createdAt',
    sortDir: 'desc',
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [bulkCategoryId, setBulkCategoryId] = useState('');
  const [bulkCount, setBulkCount] = useState(100000);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvUploading, setCsvUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<Record<string, any>>();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productService.getPaged({ ...filters, page, size: 20 });
      setData(res);
    } catch {
      setFeedback('Error al consultar productos.');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    categoryService.getPaged({ page: 1, size: 100 }).then((r) => {
      setCategories(r.items);
      if (r.items.length > 0) setBulkCategoryId(r.items[0].categoryId);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleBulk = async () => {
    if (!bulkCategoryId) {
      setFeedback('Crea primero una categoría para la carga masiva.');
      return;
    }
    setBulkLoading(true);
    setFeedback(null);
    try {
      const res = await productService.bulkCreate(bulkCount, bulkCategoryId);
      setFeedback(`Carga masiva completada: ${res.insertedCount.toLocaleString()} productos en ${res.elapsedMilliseconds} ms.`);
      loadProducts();
    } catch {
      setFeedback('Error en la carga masiva.');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleCsvUpload = async () => {
    if (!csvFile) {
      setFeedback('Selecciona primero un archivo CSV de productos.');
      return;
    }
    setCsvUploading(true);
    setFeedback(null);
    try {
      const res = await productService.bulkImportCsv(csvFile, bulkCategoryId || undefined);
      const errDetail = res.errors.length > 0 ? ` Errores: ${res.errors.slice(0, 3).join(' | ')}` : '';
      setFeedback(
        `Carga masiva CSV completada: ${res.insertedCount.toLocaleString()} productos insertados, ${res.skippedCount} omitidos en ${res.elapsedMilliseconds} ms.${errDetail}`
      );
      setCsvFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      loadProducts();
    } catch {
      setFeedback('Error al cargar el archivo CSV de productos.');
    } finally {
      setCsvUploading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      await productService.downloadCsvTemplate();
    } catch {
      setFeedback('No se pudo descargar la plantilla CSV de productos.');
    }
  };

  const openCreate = () => {
    setEditing(null);
    reset({ productName: '', categoryId: categories[0]?.categoryId || '', unitPrice: 100, unitsInStock: 10, discontinued: false });
    setShowModal(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    reset({
      productName: p.productName,
      categoryId: p.categoryId || '',
      unitPrice: p.unitPrice,
      unitsInStock: p.unitsInStock,
      discontinued: p.discontinued,
    });
    setShowModal(true);
  };

  const onSubmit = async (values: Record<string, any>) => {
    const payload = {
      productName: values.productName,
      categoryId: values.categoryId,
      unitPrice: Number(values.unitPrice),
      unitsInStock: Number(values.unitsInStock),
      discontinued: Boolean(values.discontinued),
    };
    try {
      if (editing) await productService.update(editing.productId, payload);
      else await productService.create(payload);
      setShowModal(false);
      setFeedback(editing ? 'Producto actualizado.' : 'Producto creado.');
      loadProducts();
    } catch {
      setFeedback('Error al guardar el producto.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar este producto?')) return;
    await productService.remove(id);
    loadProducts();
  };

  const totalPages = Math.max(1, Math.ceil(data.totalCount / data.size));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Productos</h2>
          <p className="text-sm text-slate-500">Búsqueda multiparámetro, CRUD y carga masiva de 100.000 registros</p>
        </div>
        <button
          onClick={openCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
        >
          + Nuevo producto
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 text-sm">
          {feedback}
        </div>
      )}

      {/* Carga masiva */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Categoría (Carga masiva)</label>
          <select
            value={bulkCategoryId}
            onChange={(e) => setBulkCategoryId(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            {categories.map((c) => (
              <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Cantidad</label>
          <input
            type="number"
            value={bulkCount}
            onChange={(e) => setBulkCount(Number(e.target.value))}
            className="w-36 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
        </div>
        <button
          onClick={handleBulk}
          disabled={bulkLoading}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-1.5 rounded-lg"
        >
          {bulkLoading ? 'Insertando...' : 'Ejecutar Carga Masiva'}
        </button>

        <div className="w-full border-t border-slate-100 pt-3 mt-1 flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Carga masiva por archivo CSV (usa la categoría seleccionada si el CSV no incluye CategoryId)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                className="block text-sm text-slate-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
              />
            </div>
            <button
              type="button"
              onClick={handleCsvUpload}
              disabled={csvUploading || !csvFile}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-1.5 rounded-lg"
            >
              {csvUploading ? 'Cargando CSV...' : 'Cargar CSV'}
            </button>
          </div>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="border border-indigo-300 text-indigo-700 hover:bg-indigo-50 text-sm font-medium px-3 py-1.5 rounded-lg"
          >
            Descargar plantilla CSV
          </button>
        </div>
      </div>

      {/* Filtros multiparámetro */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <input
          placeholder="Buscar nombre..."
          value={filters.search}
          onChange={(e) => { setPage(1); setFilters((p) => ({ ...p, search: e.target.value })); }}
          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
        />
        <select
          value={filters.category}
          onChange={(e) => { setPage(1); setFilters((p) => ({ ...p, category: e.target.value })); }}
          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Precio mín."
          value={filters.minPrice}
          onChange={(e) => { setPage(1); setFilters((p) => ({ ...p, minPrice: e.target.value })); }}
          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
        />
        <input
          type="number"
          placeholder="Precio máx."
          value={filters.maxPrice}
          onChange={(e) => { setPage(1); setFilters((p) => ({ ...p, maxPrice: e.target.value })); }}
          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
        />
        <select
          value={filters.discontinued}
          onChange={(e) => { setPage(1); setFilters((p) => ({ ...p, discontinued: e.target.value })); }}
          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
        >
          <option value="">Estado: Todos</option>
          <option value="false">Activos</option>
          <option value="true">Descontinuados</option>
        </select>
        <select
          value={`${filters.sortBy}:${filters.sortDir}`}
          onChange={(e) => {
            const [sortBy, sortDir] = e.target.value.split(':');
            setFilters((p) => ({ ...p, sortBy, sortDir }));
          }}
          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
        >
          <option value="createdAt:desc">Más recientes</option>
          <option value="productName:asc">Nombre A-Z</option>
          <option value="unitPrice:asc">Precio menor a mayor</option>
          <option value="unitPrice:desc">Precio mayor a menor</option>
          <option value="unitsInStock:desc">Mayor stock</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Producto</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Categoría</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Precio</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Stock</th>
              <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">Estado</th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Cargando...</td></tr>
            ) : data.items.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-400">Sin productos.</td></tr>
            ) : (
              data.items.map((p) => (
                <tr key={p.productId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{p.productName}</td>
                  <td className="px-4 py-3 text-slate-600">{p.categoryName || '—'}</td>
                  <td className="px-4 py-3 text-right text-slate-700">${p.unitPrice.toFixed(2)}</td>
                  <td className="px-4 py-3 text-right text-slate-700">{p.unitsInStock}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.discontinued ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {p.discontinued ? 'Descontinuado' : 'Activo'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => openEdit(p)} className="text-indigo-600 hover:text-indigo-800 text-xs font-medium">Editar</button>
                    <button onClick={() => handleDelete(p.productId)} className="text-rose-600 hover:text-rose-800 text-xs font-medium">Eliminar</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span>Total: {data.totalCount.toLocaleString()} productos</span>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-2.5 py-1 rounded border bg-white disabled:opacity-40">Anterior</button>
            <span>Página {page} de {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-2.5 py-1 rounded border bg-white disabled:opacity-40">Siguiente</button>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold mb-4">{editing ? 'Editar Producto' : 'Nuevo Producto'}</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Nombre *</label>
                <input {...register('productName', { required: true })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Categoría *</label>
                <select {...register('categoryId', { required: true })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  {categories.map((c) => <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Precio *</label>
                  <input type="number" step="0.01" {...register('unitPrice', { required: true })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Stock *</label>
                  <input type="number" {...register('unitsInStock', { required: true })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...register('discontinued')} /> Descontinuado
              </label>
              <div className="pt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm rounded-lg border">Cancelar</button>
                <button type="submit" disabled={isSubmitting} className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white font-medium">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
