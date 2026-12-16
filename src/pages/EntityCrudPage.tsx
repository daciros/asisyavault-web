import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { BulkImportResponse } from '../services/apiServices';
import { PagedResult } from '../types/models';

export interface FieldConfig {
  name: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'checkbox' | 'select';
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

export interface ColumnConfig<T> {
  key: string;
  label: string;
  render?: (item: T) => React.ReactNode;
}

interface EntityCrudPageProps<T extends Record<string, any>> {
  title: string;
  subtitle: string;
  idField: keyof T;
  columns: ColumnConfig<T>[];
  filterFields: FieldConfig[];
  formFields: FieldConfig[];
  sortOptions: { value: string; label: string }[];
  service: {
    getPaged: (params: Record<string, unknown>) => Promise<PagedResult<T>>;
    create: (payload: Record<string, unknown>) => Promise<T>;
    update: (id: string, payload: Record<string, unknown>) => Promise<T>;
    remove: (id: string) => Promise<unknown>;
    bulkImportCsv?: (file: File) => Promise<BulkImportResponse>;
    downloadCsvTemplate?: () => Promise<void>;
  };
}

export function EntityCrudPage<T extends Record<string, any>>({
  title,
  subtitle,
  idField,
  columns,
  filterFields,
  formFields,
  sortOptions,
  service,
}: EntityCrudPageProps<T>) {
  const [data, setData] = useState<PagedResult<T>>({ items: [], totalCount: 0, page: 1, size: 15 });
  const [filters, setFilters] = useState<Record<string, string>>({ sortBy: '', sortDir: 'asc' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [editingItem, setEditingItem] = useState<T | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvUploading, setCsvUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<Record<string, any>>();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await service.getPaged({ ...filters, page, size: 15 });
      setData(res);
    } catch {
      setFeedback('Error al consultar registros.');
    } finally {
      setLoading(false);
    }
  }, [filters, page, service]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingItem(null);
    const defaults: Record<string, any> = {};
    formFields.forEach((f) => {
      defaults[f.name] = f.type === 'checkbox' ? false : '';
    });
    reset(defaults);
    setShowModal(true);
  };

  const openEdit = (item: T) => {
    setEditingItem(item);
    const values: Record<string, any> = {};
    formFields.forEach((f) => {
      const val = item[f.name];
      if (f.type === 'date' && typeof val === 'string') {
        values[f.name] = val.substring(0, 10);
      } else {
        values[f.name] = val ?? (f.type === 'checkbox' ? false : '');
      }
    });
    reset(values);
    setShowModal(true);
  };

  const onSubmit = async (values: Record<string, any>) => {
    setFeedback(null);
    const payload: Record<string, unknown> = {};
    formFields.forEach((f) => {
      const v = values[f.name];
      if (f.type === 'number') payload[f.name] = v === '' ? null : Number(v);
      else if (f.type === 'checkbox') payload[f.name] = Boolean(v);
      else payload[f.name] = v === '' ? null : v;
    });

    try {
      if (editingItem) {
        await service.update(String(editingItem[idField]), payload);
        setFeedback('Registro actualizado correctamente.');
      } else {
        await service.create(payload);
        setFeedback('Registro creado correctamente.');
      }
      setShowModal(false);
      loadData();
    } catch {
      setFeedback('No se pudo guardar el registro. Verifica los campos.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Deseas eliminar este registro?')) return;
    try {
      await service.remove(id);
      setFeedback('Registro eliminado.');
      loadData();
    } catch {
      setFeedback('No se pudo eliminar el registro.');
    }
  };

  const handleCsvUpload = async () => {
    if (!service.bulkImportCsv || !csvFile) {
      setFeedback('Selecciona primero un archivo CSV para cargar.');
      return;
    }
    setCsvUploading(true);
    setFeedback(null);
    try {
      const res = await service.bulkImportCsv(csvFile);
      const errDetail = res.errors.length > 0 ? ` Errores: ${res.errors.slice(0, 3).join(' | ')}` : '';
      setFeedback(
        `Carga masiva CSV completada: ${res.insertedCount.toLocaleString()} insertados, ${res.skippedCount} omitidos en ${res.elapsedMilliseconds} ms.${errDetail}`
      );
      setCsvFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      loadData();
    } catch {
      setFeedback('Error al procesar el archivo CSV. Verifica el formato de la plantilla.');
    } finally {
      setCsvUploading(false);
    }
  };

  const handleDownloadTemplate = async () => {
    if (!service.downloadCsvTemplate) return;
    try {
      await service.downloadCsvTemplate();
    } catch {
      setFeedback('No se pudo descargar la plantilla CSV.');
    }
  };

  const totalPages = Math.max(1, Math.ceil(data.totalCount / data.size));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{subtitle}</p>
        </div>
        <button
          onClick={openCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg shadow-sm"
        >
          + Nuevo registro
        </button>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800 text-sm">
          {feedback}
        </div>
      )}

      {/* Carga masiva por archivo CSV */}
      {service.bulkImportCsv && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Carga masiva por archivo CSV ({title})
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
          {service.downloadCsvTemplate && (
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="border border-indigo-300 text-indigo-700 hover:bg-indigo-50 text-sm font-medium px-3 py-1.5 rounded-lg"
            >
              Descargar plantilla CSV
            </button>
          )}
        </div>
      )}

      {/* Barra de búsqueda personalizada multiparámetro */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {filterFields.map((field) => (
            <div key={field.name}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{field.label}</label>
              {field.type === 'select' ? (
                <select
                  value={filters[field.name] || ''}
                  onChange={(e) => {
                    setPage(1);
                    setFilters((prev) => ({ ...prev, [field.name]: e.target.value }));
                  }}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                >
                  <option value="">Todos</option>
                  {field.options?.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type || 'text'}
                  value={filters[field.name] || ''}
                  placeholder={field.placeholder || field.label}
                  onChange={(e) => {
                    setPage(1);
                    setFilters((prev) => ({ ...prev, [field.name]: e.target.value }));
                  }}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              )}
            </div>
          ))}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Ordenar por</label>
            <div className="flex gap-2">
              <select
                value={filters.sortBy || ''}
                onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value }))}
                className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              >
                <option value="">Por defecto</option>
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <select
                value={filters.sortDir || 'asc'}
                onChange={(e) => setFilters((prev) => ({ ...prev, sortDir: e.target.value }))}
                className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
              >
                <option value="asc">ASC</option>
                <option value="desc">DESC</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-3 flex justify-end gap-2">
          <button
            onClick={() => {
              setPage(1);
              setFilters({ sortBy: '', sortDir: 'asc' });
            }}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100"
          >
            Limpiar filtros
          </button>
          <button
            onClick={loadData}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-white hover:bg-slate-700"
          >
            Buscar
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                    {c.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-slate-400">
                    Cargando...
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-slate-400">
                    No se encontraron registros.
                  </td>
                </tr>
              ) : (
                data.items.map((item) => {
                  const id = String(item[idField]);
                  return (
                    <tr key={id} className="hover:bg-slate-50">
                      {columns.map((c) => (
                        <td key={c.key} className="px-4 py-3 text-slate-700">
                          {c.render ? c.render(item) : String(item[c.key] ?? '—')}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => openEdit(item)}
                          className="text-indigo-600 hover:text-indigo-800 font-medium text-xs"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(id)}
                          className="text-rose-600 hover:text-rose-800 font-medium text-xs"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span>Total: {data.totalCount} registros</span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white disabled:opacity-40"
            >
              Anterior
            </button>
            <span>
              Página {page} de {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-2.5 py-1 rounded border border-slate-300 bg-white disabled:opacity-40"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>

      {/* Modal de creación / edición */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {editingItem ? `Editar ${title}` : `Crear ${title}`}
            </h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              {formFields.map((f) => (
                <div key={f.name}>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {f.label} {f.required && <span className="text-rose-500">*</span>}
                  </label>
                  {f.type === 'checkbox' ? (
                    <input type="checkbox" {...register(f.name)} className="h-4 w-4 rounded border-slate-300" />
                  ) : (
                    <input
                      type={f.type || 'text'}
                      step={f.type === 'number' ? 'any' : undefined}
                      {...register(f.name, { required: f.required })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  )}
                </div>
              ))}
              <div className="pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm rounded-lg border border-slate-300 text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-sm rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                >
                  {isSubmitting ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
