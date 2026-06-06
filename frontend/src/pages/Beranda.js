import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { kantinApi } from '@/services/api';
import { TrendingUp, ShoppingCart, Package, RefreshCw } from 'lucide-react';

const StatCard = ({ title, value, subtitle, icon: Icon, colorClass }) => (
  <div className="bg-white rounded-xl shadow-sm border border-amber-100 p-4">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <p className="text-xs text-gray-600 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-amber-900">{value}</h3>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
      <div className={`p-2 rounded-lg ${colorClass}`}>
        <Icon size={20} className="text-white" />
      </div>
    </div>
  </div>
);

const Beranda = () => {
  const { data: transactionsData, isLoading: loadingTransactions, refetch: refetchTransactions } = useQuery({
    queryKey: ['transactions'],
    queryFn: kantinApi.getTransactions,
  });

  const { data: productsData, isLoading: loadingProducts } = useQuery({
    queryKey: ['products'],
    queryFn: kantinApi.getProducts,
  });

  const { data: configData } = useQuery({
    queryKey: ['config'],
    queryFn: kantinApi.getConfig,
  });

  const isLoading = loadingTransactions || loadingProducts;

  // Calculate metrics
  const totalRevenue = transactionsData?.transactions?.reduce(
    (sum, t) => sum + t.total,
    0
  ) || 0;

  const totalTransactions = transactionsData?.transactions?.length || 0;

  const totalItemsSold = transactionsData?.transactions?.reduce(
    (sum, t) => sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  ) || 0;

  const totalProducts = productsData?.products?.length || 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">Beranda</h1>
          <p className="text-sm text-gray-600">
            {configData?.config?.STORE_NAME || 'Kantin Apps'}
          </p>
        </div>
        <button
          onClick={() => refetchTransactions()}
          className="p-2 rounded-lg bg-white border border-amber-200 text-amber-800 hover:bg-amber-50"
        >
          <RefreshCw size={20} />
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          title="Revenue"
          value={`Rp ${totalRevenue.toLocaleString('id-ID')}`}
          subtitle={`${totalTransactions} transaksi`}
          icon={TrendingUp}
          colorClass="bg-green-500"
        />
        <StatCard
          title="Transaksi"
          value={totalTransactions}
          subtitle="Total transaksi"
          icon={ShoppingCart}
          colorClass="bg-blue-500"
        />
        <StatCard
          title="Item Terjual"
          value={totalItemsSold}
          subtitle="Total item"
          icon={Package}
          colorClass="bg-purple-500"
        />
        <StatCard
          title="Produk"
          value={totalProducts}
          subtitle="Produk aktif"
          icon={Package}
          colorClass="bg-amber-600"
        />
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-amber-100 p-4">
        <h2 className="text-lg font-semibold text-amber-900 mb-3">Transaksi Terbaru</h2>
        <div className="space-y-2">
          {transactionsData?.transactions?.slice(0, 5).map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between py-3 px-3 bg-amber-50 rounded-lg"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-amber-900 truncate">
                  {transaction.id.substring(0, 25)}...
                </p>
                <p className="text-xs text-gray-600">{transaction.timestamp}</p>
              </div>
              <div className="text-right ml-2">
                <p className="text-sm font-bold text-amber-900">
                  Rp {transaction.total.toLocaleString('id-ID')}
                </p>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  {transaction.paymentMethod}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Connection Status */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <p className="text-xs text-green-800">
            Terhubung ke Google Sheet
          </p>
        </div>
      </div>
    </div>
  );
};

export default Beranda;
