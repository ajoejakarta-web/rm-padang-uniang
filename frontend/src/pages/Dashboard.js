import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { kantinApi } from '@/services/api';
import { TrendingUp, ShoppingCart, Package } from 'lucide-react';

const StatCard = ({ title, value, subtitle, icon: Icon, color }) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-600 mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-gray-800">{value}</h3>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const { data: transactionsData, isLoading: loadingTransactions } = useQuery({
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
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Welcome to {configData?.config?.STORE_NAME || 'Kantin Apps'}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="Total Revenue"
          value={`Rp ${totalRevenue.toLocaleString('id-ID')}`}
          subtitle={`From ${totalTransactions} transactions`}
          icon={TrendingUp}
          color="bg-green-500"
        />
        <StatCard
          title="Total Transactions"
          value={totalTransactions}
          subtitle="All time transactions"
          icon={ShoppingCart}
          color="bg-blue-500"
        />
        <StatCard
          title="Items Sold"
          value={totalItemsSold}
          subtitle={`From ${totalProducts} products`}
          icon={Package}
          color="bg-purple-500"
        />
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Transactions</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Transaction ID</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Items</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Payment</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">Total</th>
              </tr>
            </thead>
            <tbody>
              {transactionsData?.transactions?.slice(0, 5).map((transaction) => (
                <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm text-gray-800 font-mono">
                    {transaction.id.substring(0, 20)}...
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{transaction.timestamp}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{transaction.items.length} items</td>
                  <td className="py-3 px-4">
                    <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                      {transaction.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-right font-medium text-gray-800">
                    Rp {transaction.total.toLocaleString('id-ID')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* API Connection Status */}
      <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <p className="text-sm text-green-800">
            <strong>Connected to Google Sheet:</strong> Data is loaded in real-time from Google Apps Script
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
