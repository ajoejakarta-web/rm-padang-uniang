import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { kantinApi } from '@/services/api';
import { Search, ShoppingCart, X, Check, Trash2, Plus, Minus, ChevronUp } from 'lucide-react';

const Jual = () => {
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [showCartSheet, setShowCartSheet] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTransaction, setLastTransaction] = useState(null);

  const { data: productsData, isLoading: loadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: kantinApi.getProducts,
  });

  const { data: categoriesData, isLoading: loadingCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: kantinApi.getCategories,
  });

  // Set default category to first one
  React.useEffect(() => {
    if (categoriesData?.categories?.length > 0 && !selectedCategory) {
      setSelectedCategory(categoriesData.categories[0].id);
    }
  }, [categoriesData, selectedCategory]);

  // Filter products
  const filteredProducts = useMemo(() => {
    const products = productsData?.products || [];
    return products.filter((product) => {
      const matchesCategory = !selectedCategory || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [productsData, selectedCategory, searchTerm]);

  // Cart functions
  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) => {
      return prev.map((item) => {
        if (item.id === productId) {
          const newQuantity = item.quantity + delta;
          return newQuantity > 0 ? { ...item, quantity: newQuantity } : null;
        }
        return item;
      }).filter(Boolean);
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setShowReceipt(false);
  };

  // Calculate totals
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (loadingProducts || loadingCategories) {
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
    <div className="flex flex-col h-screen bg-amber-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <h1 className="text-2xl font-bold text-amber-900">Jual</h1>
      </div>

      {/* Search */}
      <div className="p-4 bg-white border-b border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Cari produk..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 px-4 py-3 bg-white border-b border-gray-200 overflow-x-auto">
        {categoriesData?.categories?.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap font-medium ${
              selectedCategory === category.id
                ? 'bg-amber-700 text-white'
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Products Grid - Always visible, padding for sticky cart */}
      <div className="flex-1 overflow-y-auto p-4 pb-24">
        <div className="grid grid-cols-2 gap-3">
          {filteredProducts.map((product) => (
            <button
              key={product.id}
              onClick={() => addToCart(product)}
              className="bg-white rounded-xl shadow-sm border border-amber-100 p-4 text-left active:bg-amber-50 active:scale-95 transition-transform"
            >
              <h3 className="text-sm font-semibold text-amber-900 mb-1 line-clamp-2">
                {product.name}
              </h3>
              <p className="text-xs text-gray-500 mb-2">{product.category}</p>
              <p className="text-base font-bold text-amber-700">
                Rp {product.price.toLocaleString('id-ID')}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Sticky Cart Bottom - Compact View */}
      {cart.length > 0 && (
        <div className="fixed bottom-16 left-0 right-0 bg-amber-700 text-white shadow-2xl z-[9980]">
          <button
            onClick={() => setShowCartSheet(true)}
            className="w-full px-4 py-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <ShoppingCart size={20} />
              <span className="font-medium">{totalItems} Item</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-lg font-bold">Rp {total.toLocaleString('id-ID')}</span>
              <ChevronUp size={20} />
            </div>
          </button>
        </div>
      )}

      {/* Expandable Cart Bottom Sheet */}
      {showCartSheet && (
        <div className="fixed inset-0 z-[9990]">
          {/* Overlay - clickable to close */}
          <div 
            className="absolute inset-0 bg-black bg-opacity-50"
            onClick={() => setShowCartSheet(false)}
          ></div>
          
          {/* Sheet - stops propagation */}
          <div 
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[80vh] flex flex-col z-10 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1 bg-gray-300 rounded-full"></div>
            </div>

            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-bold text-amber-900">Keranjang</h2>
              <button onClick={() => setShowCartSheet(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={24} />
              </button>
            </div>

            {/* Cart Items - Scrollable */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-32">
              {cart.map((item) => (
                <div key={item.id} className="bg-amber-50 rounded-lg p-3 flex items-center justify-between">
                  <div className="flex-1 mr-3">
                    <h4 className="text-sm font-semibold text-amber-900">{item.name}</h4>
                    <p className="text-xs text-gray-600 mt-1">
                      Rp {item.price.toLocaleString('id-ID')} x {item.quantity}
                    </p>
                    <p className="text-sm font-bold text-amber-700 mt-1">
                      Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                    </p>
                  </div>
                  
                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-gray-700 active:scale-95"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="text-base font-bold text-amber-900 min-w-[30px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-8 h-8 rounded-lg bg-amber-700 hover:bg-amber-800 flex items-center justify-center text-white active:scale-95"
                    >
                      <Plus size={16} />
                    </button>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="w-8 h-8 rounded-lg bg-red-100 hover:bg-red-200 flex items-center justify-center text-red-600 ml-1 active:scale-95"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Total and Checkout Button - Sticky Footer */}
            <div className="absolute bottom-0 left-0 right-0 border-t border-gray-200 p-4 bg-white rounded-b-2xl shadow-2xl z-20">
              <div className="flex items-center justify-between mb-3">
                <span className="text-lg font-semibold text-gray-800">Total</span>
                <span className="text-2xl font-bold text-amber-900">
                  Rp {total.toLocaleString('id-ID')}
                </span>
              </div>
              <button
                onClick={() => {
                  setShowCartSheet(false);
                  setShowPayment(true);
                }}
                className="w-full py-4 rounded-xl bg-amber-700 text-white font-bold hover:bg-amber-800 active:scale-95 transition-transform shadow-lg"
              >
                Bayar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && (
        <PaymentModal
          cart={cart}
          total={total}
          onClose={() => setShowPayment(false)}
          onSuccess={(transaction) => {
            setLastTransaction(transaction);
            setShowPayment(false);
            setShowReceipt(true);
            queryClient.invalidateQueries(['transactions']);
          }}
        />
      )}

      {/* Receipt Modal */}
      {showReceipt && lastTransaction && (
        <ReceiptModal
          transaction={lastTransaction}
          onClose={() => {
            setShowReceipt(false);
            clearCart();
          }}
        />
      )}
    </div>
  );
};

// Payment Modal Component with Improved UX
const PaymentModal = ({ cart, total, onClose, onSuccess }) => {
  const [paymentMethod, setPaymentMethod] = useState('tunai');
  const [amountPaid, setAmountPaid] = useState('');
  const [customerName, setCustomerName] = useState('');

  const createTransactionMutation = useMutation({
    mutationFn: async (data) => {
      console.log('📤 Sending transaction:', data);
      try {
        const response = await kantinApi.createTransaction(data);
        console.log('📥 Transaction response:', response);
        return response;
      } catch (error) {
        console.error('❌ Transaction error:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log('✅ Transaction success:', data);
      if (data && data.transaction) {
        onSuccess(data.transaction);
      } else {
        alert('Response tidak sesuai format');
        console.error('Invalid response:', data);
      }
    },
    onError: (error) => {
      console.error('❌ Transaction failed:', error);
      alert(`Gagal menyimpan transaksi: ${error.message}`);
    },
  });

  const change = paymentMethod === 'tunai' && amountPaid ? Number(amountPaid) - total : 0;

  const handleQuickAmount = (amount) => {
    if (paymentMethod === 'tunai') {
      if (amount === 'exact') {
        setAmountPaid(total.toString());
      } else {
        setAmountPaid(amount.toString());
      }
    }
  };

  const handleSubmit = () => {
    if (paymentMethod === 'tunai' && Number(amountPaid) < total) {
      alert('Jumlah bayar kurang!');
      return;
    }

    if (paymentMethod === 'kasbon' && !customerName.trim()) {
      alert('Nama customer wajib diisi untuk KASBON!');
      return;
    }

    const transactionData = {
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      total,
      paymentMethod,
      amountPaid: paymentMethod === 'tunai' ? Number(amountPaid) : (paymentMethod === 'kasbon' ? 0 : total),
      change: paymentMethod === 'tunai' ? change : 0,
    };

    // Add KASBON-specific fields
    if (paymentMethod === 'kasbon') {
      transactionData.customerName = customerName.trim();
      transactionData.status = 'UNPAID';
    } else {
      transactionData.status = 'PAID';
    }

    console.log('📦 Final Transaction Payload:', JSON.stringify(transactionData, null, 2));
    createTransactionMutation.mutate(transactionData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[9998] flex items-end">
      <div className="bg-white rounded-t-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Pembayaran</h2>
            <p className="text-xs text-gray-500 mt-1">Pilih metode pembayaran lalu konfirmasi</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={24} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* TOTAL - Large and prominent */}
          <div className="bg-amber-700 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <span className="text-white text-lg font-medium">TOTAL</span>
              <span className="text-white text-3xl font-bold">
                Rp {total.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {/* Payment Method Selection - Card style like screenshot */}
          <div>
            <div className="grid grid-cols-3 gap-3">
              {/* Tunai */}
              <button
                onClick={() => setPaymentMethod('tunai')}
                className={`relative p-4 rounded-xl border-2 transition-all ${
                  paymentMethod === 'tunai'
                    ? 'border-amber-700 bg-amber-50'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    paymentMethod === 'tunai' ? 'bg-amber-700' : 'bg-gray-200'
                  }`}>
                    <span className="text-xl">{paymentMethod === 'tunai' ? '💵' : '💵'}</span>
                  </div>
                  <span className={`text-sm font-semibold ${
                    paymentMethod === 'tunai' ? 'text-amber-900' : 'text-gray-700'
                  }`}>
                    Tunai
                  </span>
                  <span className="text-xs text-gray-500">CASH</span>
                </div>
              </button>

              {/* QRIS */}
              <button
                onClick={() => setPaymentMethod('qris')}
                className={`relative p-4 rounded-xl border-2 transition-all ${
                  paymentMethod === 'qris'
                    ? 'border-amber-700 bg-amber-50'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    paymentMethod === 'qris' ? 'bg-amber-700' : 'bg-gray-200'
                  }`}>
                    <span className="text-xl">{paymentMethod === 'qris' ? '📱' : '📱'}</span>
                  </div>
                  <span className={`text-sm font-semibold ${
                    paymentMethod === 'qris' ? 'text-amber-900' : 'text-gray-700'
                  }`}>
                    QRIS
                  </span>
                  <span className="text-xs text-gray-500">DIGITAL</span>
                </div>
              </button>

              {/* KASBON */}
              <button
                onClick={() => setPaymentMethod('kasbon')}
                className={`relative p-4 rounded-xl border-2 transition-all ${
                  paymentMethod === 'kasbon'
                    ? 'border-amber-700 bg-amber-50'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    paymentMethod === 'kasbon' ? 'bg-amber-700' : 'bg-gray-200'
                  }`}>
                    <span className="text-xl">{paymentMethod === 'kasbon' ? '📋' : '📋'}</span>
                  </div>
                  <span className={`text-sm font-semibold ${
                    paymentMethod === 'kasbon' ? 'text-amber-900' : 'text-gray-700'
                  }`}>
                    Kasbon
                  </span>
                  <span className="text-xs text-gray-500">HUTANG</span>
                </div>
              </button>
            </div>
          </div>

          {/* Amount Paid Section - Only for Tunai */}
          {paymentMethod === 'tunai' && (
            <>
              {/* Input Uang Diterima */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block uppercase">
                  Uang Diterima
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-lg">Rp</span>
                  <input
                    type="number"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(e.target.value)}
                    placeholder="0"
                    className="w-full pl-12 pr-4 py-4 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-2xl font-medium text-right"
                  />
                </div>
              </div>

              {/* Quick Amount Buttons */}
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => handleQuickAmount('exact')}
                  className="px-3 py-3 rounded-lg border-2 border-gray-300 bg-white hover:bg-gray-50 active:scale-95 transition-all"
                >
                  <span className="text-sm font-medium text-gray-700">Uang Pas</span>
                </button>
                <button
                  onClick={() => handleQuickAmount(50000)}
                  className="px-3 py-3 rounded-lg border-2 border-gray-300 bg-white hover:bg-gray-50 active:scale-95 transition-all"
                >
                  <span className="text-sm font-medium text-gray-700">Rp 50.000</span>
                </button>
                <button
                  onClick={() => handleQuickAmount(100000)}
                  className="px-3 py-3 rounded-lg border-2 border-gray-300 bg-white hover:bg-gray-50 active:scale-95 transition-all"
                >
                  <span className="text-sm font-medium text-gray-700">Rp 100.000</span>
                </button>
                <button
                  onClick={() => handleQuickAmount(200000)}
                  className="px-3 py-3 rounded-lg border-2 border-gray-300 bg-white hover:bg-gray-50 active:scale-95 transition-all"
                >
                  <span className="text-sm font-medium text-gray-700">Rp 200.000</span>
                </button>
              </div>

              {/* Kembalian Display */}
              <div className="bg-gray-100 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 uppercase">Kembalian</span>
                  <span className={`text-2xl font-bold ${change < 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {change < 0 ? 'Kurang ' : ''}Rp {Math.abs(change).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </>
          )}

          {/* QRIS Info */}
          {paymentMethod === 'qris' && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-800 text-center">
                Customer akan membayar via QRIS sebesar <strong>Rp {total.toLocaleString('id-ID')}</strong>
              </p>
            </div>
          )}

          {/* KASBON - Customer Name Input */}
          {paymentMethod === 'kasbon' && (
            <>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block uppercase">
                  Nama Customer <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Masukkan nama customer"
                  className="w-full px-4 py-4 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-lg"
                />
              </div>
              
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                <p className="text-sm text-orange-800 text-center">
                  <strong>KASBON:</strong> Customer <strong>{customerName || '...'}</strong> akan membayar nanti sebesar <strong>Rp {total.toLocaleString('id-ID')}</strong>
                </p>
              </div>
            </>
          )}

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={
              createTransactionMutation.isLoading ||
              (paymentMethod === 'tunai' && (!amountPaid || Number(amountPaid) < total)) ||
              (paymentMethod === 'kasbon' && !customerName.trim())
            }
            className="w-full py-5 rounded-xl bg-amber-700 text-white text-lg font-bold hover:bg-amber-800 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all"
          >
            {createTransactionMutation.isLoading ? 'Memproses...' : 'Konfirmasi Pembayaran'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Receipt Modal Component
const ReceiptModal = ({ transaction, onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
      <div className="p-6 text-center space-y-4">
        {/* Success Icon */}
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
          <Check size={32} className="text-green-600" />
        </div>

        <h2 className="text-2xl font-bold text-gray-800">Pembayaran Berhasil!</h2>

        {/* Transaction Details */}
        <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-left">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">ID Transaksi</span>
            <span className="font-mono text-xs text-gray-800">{transaction.id.substring(0, 20)}...</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Tanggal</span>
            <span className="font-medium text-gray-800">{transaction.timestamp}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Metode</span>
            <span className="font-medium text-gray-800">{transaction.paymentMethod}</span>
          </div>
        </div>

        {/* Items */}
        <div className="border-t border-gray-200 pt-3 space-y-2 text-left">
          {transaction.items.map((item, index) => (
            <div key={index} className="flex justify-between text-sm">
              <span className="text-gray-700">{item.name} x{item.quantity}</span>
              <span className="font-medium text-gray-800">
                Rp {(item.price * item.quantity).toLocaleString('id-ID')}
              </span>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="border-t-2 border-gray-300 pt-3">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold text-gray-800">Total</span>
            <span className="text-2xl font-bold text-green-600">
              Rp {transaction.total.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        {/* New Transaction Button */}
        <button
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-amber-700 text-white font-semibold hover:bg-amber-800"
        >
          Transaksi Baru
        </button>
      </div>
    </div>
  </div>
);

export default Jual;
