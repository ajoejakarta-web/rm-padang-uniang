import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { kantinApi } from '@/services/api';
import { Package, Search, Plus, Edit2, X, Trash2 } from 'lucide-react';

const Produk = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const { data: productsData, isLoading: loadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: kantinApi.getAllProducts,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: kantinApi.getCategories,
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: kantinApi.createProduct,
    onSuccess: (data) => {
      console.log('✅ Product created successfully:', data);
      queryClient.invalidateQueries(['products']);
      setShowAddModal(false);
      alert('Produk berhasil ditambahkan!');
    },
    onError: (error) => {
      console.error('❌ Create product failed:', error);
      alert(`Gagal menambah produk: ${error.message}`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: kantinApi.updateProduct,
    onSuccess: (data) => {
      console.log('✅ Product updated successfully:', data);
      queryClient.invalidateQueries(['products']);
      setEditingProduct(null);
      alert('Produk berhasil diupdate!');
    },
    onError: (error) => {
      console.error('❌ Update product failed:', error);
      alert(`Gagal mengupdate produk: ${error.message}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: kantinApi.deleteProduct,
    onSuccess: (data) => {
      console.log('✅ Product deleted successfully:', data);
      queryClient.invalidateQueries(['products']);
      alert('Produk berhasil dihapus!');
    },
    onError: (error) => {
      console.error('❌ Delete product failed:', error);
      alert(`Gagal menghapus produk: ${error.message}`);
    },
  });

  // Filter products
  const filteredProducts = productsData?.products?.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }) || [];

  // Group by category
  const groupedProducts = filteredProducts.reduce((acc, product) => {
    if (!acc[product.category]) {
      acc[product.category] = [];
    }
    acc[product.category].push(product);
    return acc;
  }, {});

  if (loadingProducts) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat produk...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">Produk</h1>
          <p className="text-sm text-gray-600">
            {filteredProducts.length} dari {productsData?.products?.length || 0} produk
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="p-3 rounded-full bg-amber-700 text-white shadow-lg hover:bg-amber-800"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Cari produk..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-amber-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
          />
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap ${
              selectedCategory === 'ALL'
                ? 'bg-amber-700 text-white'
                : 'bg-white text-gray-700 border border-gray-300'
            }`}
          >
            Semua
          </button>
          {categoriesData?.categories?.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-lg whitespace-nowrap ${
                selectedCategory === category.id
                  ? 'bg-amber-700 text-white'
                  : 'bg-white text-gray-700 border border-gray-300'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Products by Category */}
      {Object.keys(groupedProducts).length === 0 ? (
        <div className="text-center py-12">
          <Package size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600">Tidak ada produk ditemukan</p>
        </div>
      ) : (
        Object.keys(groupedProducts).map((category) => (
          <div key={category}>
            <h2 className="text-lg font-semibold text-amber-900 mb-3">{category}</h2>
            <div className="space-y-2">
              {groupedProducts[category].map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onEdit={() => setEditingProduct(product)}
                  onDelete={() => {
                    if (window.confirm(`Hapus ${product.name}?`)) {
                      deleteMutation.mutate(product.id);
                    }
                  }}
                  onToggleActive={() => {
                    updateMutation.mutate({
                      id: product.id,
                      active: !product.active,
                    });
                  }}
                />
              ))}
            </div>
          </div>
        ))
      )}

      {/* Add/Edit Modal */}
      {(showAddModal || editingProduct) && (
        <ProductModal
          product={editingProduct}
          categories={categoriesData?.categories || []}
          onSave={(data) => {
            if (editingProduct) {
              updateMutation.mutate({ ...data, id: editingProduct.id });
            } else {
              createMutation.mutate(data);
            }
          }}
          onClose={() => {
            setShowAddModal(false);
            setEditingProduct(null);
          }}
          isLoading={createMutation.isLoading || updateMutation.isLoading}
        />
      )}
    </div>
  );
};

// Product Card Component
const ProductCard = ({ product, onEdit, onDelete, onToggleActive }) => (
  <div className="bg-white rounded-xl shadow-sm border border-amber-100 p-4">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="text-base font-semibold text-amber-900">{product.name}</h3>
          <button
            onClick={onToggleActive}
            className={`text-xs px-2 py-0.5 rounded-full ${
              product.active
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {product.active ? 'Aktif' : 'Nonaktif'}
          </button>
        </div>
        <p className="text-xs text-gray-500 mb-2">{product.id} • {product.category}</p>
        <p className="text-lg font-bold text-amber-700">
          Rp {product.price.toLocaleString('id-ID')}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onEdit}
          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
        >
          <Edit2 size={18} />
        </button>
        <button
          onClick={onDelete}
          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  </div>
);

// Product Modal Component
const ProductModal = ({ product, categories, onSave, onClose, isLoading }) => {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    category: product?.category || categories[0]?.id || '',
    price: product?.price || '',
    active: product?.active !== undefined ? product.active : true,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      price: Number(formData.price),
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-end">
      <div className="bg-white rounded-t-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-amber-900">
            {product ? 'Edit Produk' : 'Tambah Produk'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Nama Produk</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Contoh: Es Teh Manis"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Kategori</label>
            <select
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Harga</label>
            <input
              type="number"
              required
              min="0"
              step="1"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Contoh: 5000"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="active"
              checked={formData.active}
              onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              className="w-5 h-5 text-amber-600 rounded focus:ring-amber-500"
            />
            <label htmlFor="active" className="text-sm font-medium text-gray-700">
              Produk Aktif
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-3 rounded-xl bg-amber-700 text-white font-medium hover:bg-amber-800 disabled:opacity-50"
            >
              {isLoading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Produk;
