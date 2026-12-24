import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { 
  Search, 
  Filter, 
  Plus, 
  Edit3, 
  Trash2, 
  LayoutGrid, 
  Table as TableIcon, 
  AlertCircle, 
  CheckCircle2, 
  X, 
  Image as ImageIcon,
  Tag
} from 'lucide-react';

export const ProductsModule: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct } = useApp();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    variant: 'Normal',
    category: 'Cosmética',
    description: '',
    photoUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
    unitCost: 0,
    salePrice: 0,
    stock: 0,
    minStock: 5,
    status: 'active' as 'active' | 'inactive'
  });
  const [formError, setFormError] = useState('');

  // Categorías únicas
  const categories = Array.from(new Set(products.map(p => p.category)));

  // Filtrado
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.variant.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || p.status === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      sku: 'SKU' + Math.floor(100 + Math.random() * 900),
      name: '',
      variant: 'Normal',
      category: 'Cosmética',
      description: '',
      photoUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
      unitCost: 10,
      salePrice: 20,
      stock: 20,
      minStock: 5,
      status: 'active'
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      sku: product.sku,
      name: product.name,
      variant: product.variant,
      category: product.category,
      description: product.description,
      photoUrl: product.photoUrl,
      unitCost: product.unitCost,
      salePrice: product.salePrice,
      stock: product.stock,
      minStock: product.minStock,
      status: product.status
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.sku.trim() || !formData.name.trim()) {
      setFormError('El SKU y el Nombre Comercial son obligatorios.');
      return;
    }

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
      } else {
        await addProduct(formData);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Error al guardar el producto.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls & Filters Bar */}
      <div className="bg-white p-5 rounded-2xl border border-[#DCE5D8] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 flex-1">
          {/* Search */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por SKU o Nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-auto px-4 py-2.5 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs font-medium text-[#173F35] focus:outline-none"
          >
            <option value="all">Todas las categorías</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full sm:w-auto px-4 py-2.5 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs font-medium text-[#173F35] focus:outline-none"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
        </div>

        <div className="flex items-center justify-between md:justify-end gap-3">
          {/* View mode toggle */}
          <div className="flex items-center bg-[#F5F3EB] p-1 rounded-xl border border-[#DCE5D8]">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition ${viewMode === 'grid' ? 'bg-[#173F35] text-white shadow-xs' : 'text-gray-600 hover:text-[#173F35]'}`}
              title="Vista de Tarjetas"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg transition ${viewMode === 'table' ? 'bg-[#173F35] text-white shadow-xs' : 'text-gray-600 hover:text-[#173F35]'}`}
              title="Vista de Tabla"
            >
              <TableIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 bg-[#173F35] hover:bg-[#112d26] text-white px-4 py-2.5 rounded-xl text-xs font-semibold transition shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Producto</span>
          </button>
        </div>
      </div>

      {/* Products Display */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-[#DCE5D8] text-center space-y-3">
          <Tag className="w-12 h-12 text-[#737A45] mx-auto opacity-50" />
          <h4 className="text-base font-bold text-[#173F35]">No se encontraron productos</h4>
          <p className="text-xs text-gray-500">Intente modificar los filtros de búsqueda o registre un nuevo producto.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map(product => {
            const grossProfit = product.salePrice - product.unitCost;
            const marginPercent = product.salePrice > 0 ? (grossProfit / product.salePrice) * 100 : 0;
            const markupPercent = product.unitCost > 0 ? (grossProfit / product.unitCost) * 100 : 0;
            const isLowStock = product.stock <= product.minStock;

            return (
              <div 
                key={product.id}
                className="bg-white rounded-2xl border border-[#DCE5D8] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 bg-[#F5F3EB] overflow-hidden">
                    <img 
                      src={product.photoUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400'} 
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                    <div className="absolute top-3 left-3 bg-[#173F35]/80 backdrop-blur-md text-white text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg">
                      {product.sku}
                    </div>
                    <div className={`absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-lg ${product.status === 'active' ? 'bg-[#737A45] text-white' : 'bg-gray-400 text-white'}`}>
                      {product.status === 'active' ? 'Activo' : 'Inactivo'}
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <span className="text-[11px] font-semibold text-[#737A45] uppercase tracking-wider">{product.category} • {product.variant}</span>
                    <h4 className="text-sm font-bold text-[#173F35] line-clamp-1">{product.name}</h4>
                    <p className="text-xs text-gray-500 line-clamp-2">{product.description || 'Sin descripción'}</p>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 text-xs">
                      <div>
                        <span className="text-gray-400 text-[10px]">Costo:</span>
                        <p className="font-semibold text-gray-700">${product.unitCost.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="text-gray-400 text-[10px]">Precio Venta:</span>
                        <p className="font-bold text-[#173F35]">${product.salePrice.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="text-gray-400 text-[10px]">Margen:</span>
                        <p className="font-semibold text-[#737A45]">{marginPercent.toFixed(1)}%</p>
                      </div>
                      <div>
                        <span className="text-gray-400 text-[10px]">Stock:</span>
                        <p className={`font-bold ${isLowStock ? 'text-amber-600' : 'text-gray-800'}`}>
                          {product.stock} un. {isLowStock && '⚠️'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-[#F5F3EB]/50 border-t border-[#DCE5D8] flex items-center justify-between">
                  <span className="text-[11px] text-gray-500">Utilidad: +${grossProfit.toFixed(2)}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(product)}
                      className="p-1.5 bg-white text-[#173F35] hover:bg-[#173F35] hover:text-white rounded-lg border border-[#DCE5D8] transition"
                      title="Editar"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`¿Desea eliminar o inactivar el producto SKU ${product.sku}?`)) {
                          deleteProduct(product.id);
                        }
                      }}
                      className="p-1.5 bg-white text-red-600 hover:bg-red-600 hover:text-white rounded-lg border border-[#DCE5D8] transition"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#DCE5D8] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#173F35] text-white">
                  <th className="p-3.5 font-semibold">SKU</th>
                  <th className="p-3.5 font-semibold">Producto / Variante</th>
                  <th className="p-3.5 font-semibold">Categoría</th>
                  <th className="p-3.5 font-semibold">Costo Unit.</th>
                  <th className="p-3.5 font-semibold">Precio Venta</th>
                  <th className="p-3.5 font-semibold">Margen</th>
                  <th className="p-3.5 font-semibold">Stock</th>
                  <th className="p-3.5 font-semibold">Estado</th>
                  <th className="p-3.5 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map(product => {
                  const grossProfit = product.salePrice - product.unitCost;
                  const marginPercent = product.salePrice > 0 ? (grossProfit / product.salePrice) * 100 : 0;
                  const isLowStock = product.stock <= product.minStock;

                  return (
                    <tr key={product.id} className="hover:bg-[#F5F3EB]/40 transition">
                      <td className="p-3.5 font-mono font-bold text-[#173F35]">{product.sku}</td>
                      <td className="p-3.5">
                        <div className="font-bold text-gray-800">{product.name}</div>
                        <div className="text-[10px] text-gray-500">{product.variant}</div>
                      </td>
                      <td className="p-3.5 text-gray-600">{product.category}</td>
                      <td className="p-3.5 font-medium">${product.unitCost.toFixed(2)}</td>
                      <td className="p-3.5 font-bold text-[#173F35]">${product.salePrice.toFixed(2)}</td>
                      <td className="p-3.5 font-semibold text-[#737A45]">{marginPercent.toFixed(1)}%</td>
                      <td className={`p-3.5 font-bold ${isLowStock ? 'text-amber-600' : 'text-gray-800'}`}>
                        {product.stock} un. {isLowStock && '⚠️'}
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${product.status === 'active' ? 'bg-[#737A45]/20 text-[#737A45]' : 'bg-gray-200 text-gray-600'}`}>
                          {product.status === 'active' ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="p-3.5 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEdit(product)}
                          className="p-1.5 bg-[#F5F3EB] hover:bg-[#173F35] hover:text-white text-[#173F35] rounded-lg transition"
                        >
                          <Edit3 className="w-3.5 h-3.5 inline" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`¿Desea eliminar o inactivar el producto SKU ${product.sku}?`)) {
                              deleteProduct(product.id);
                            }
                          }}
                          className="p-1.5 bg-red-50 hover:bg-red-600 hover:text-white text-red-600 rounded-lg transition"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Product Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h3 className="text-lg font-bold text-[#173F35]">
                {editingProduct ? 'Editar Producto' : 'Crear Nuevo Producto'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="bg-red-50 border border-red-200 p-3 rounded-xl text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    SKU Único * {editingProduct && <span className="text-[10px] text-amber-600">(Inmutable)</span>}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                    placeholder="Ej. BIO001"
                    className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre Comercial *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej. BIO-TÓNIC FACIAL"
                    className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Variante</label>
                  <input
                    type="text"
                    value={formData.variant}
                    onChange={(e) => setFormData({ ...formData, variant: e.target.value })}
                    placeholder="Ej. Normal 100ml / Pro"
                    className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Categoría</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Ej. Cosmética / Alimentos"
                    className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Costo Unitario ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.unitCost}
                    onChange={(e) => setFormData({ ...formData, unitCost: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Precio de Venta ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.salePrice}
                    onChange={(e) => setFormData({ ...formData, salePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                  />
                </div>

                {!editingProduct && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Stock Inicial</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Stock Mínimo (Alerta)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minStock}
                    onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">URL de Fotografía / Imagen</label>
                <input
                  type="text"
                  value={formData.photoUrl}
                  onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Descripción</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#173F35] hover:bg-[#112d26] text-white rounded-xl text-xs font-semibold transition shadow-md"
                >
                  {editingProduct ? 'Guardar Cambios' : 'Crear Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
