import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { kantinApi } from '@/services/api';
import { FileText, RefreshCw, ChevronDown, ChevronUp, X } from 'lucide-react';

const Laporan = () => {
  const [filter, setFilter] = useState('ALL');
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [lastSync, setLastSync] = useState(new Date());

  const { data: transactionsData, isLoading, refetch } = useQuery({
    queryKey: ['transactions'],
    queryFn: kantinApi.getTransactions,
  });

  const handleRefresh = async () => {
    await refetch();
    setLastSync(new Date());
  };

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    const transactions = transactionsData?.transactions || [];
    const now = new Date();
    
    switch (filter) {
      case 'TODAY':
        return transactions.filter(t => {
          const tDate = new Date(t.timestamp);
          return tDate.toDateString() === now.toDateString();
        });
      case '7DAYS':
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return transactions.filter(t => {
          const tDate = new Date(t.timestamp);
          return tDate >= sevenDaysAgo;
        });
      case 'MONTH':
        return transactions.filter(t => {
          const tDate = new Date(t.timestamp);
          return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
        });
      case 'ALL':
      default:
        return transactions;
    }
  }, [transactionsData, filter]);

  // Calculate summary
  const totalRevenue = filteredTransactions.reduce((sum, t) => sum + t.total, 0);
  const totalItems = filteredTransactions.reduce(
    (sum, t) => sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat laporan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">Laporan</h1>
          <p className="text-xs text-gray-500 mt-1">
            Terakhir disinkronkan: {lastSync.toLocaleTimeString('id-ID')}
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className="p-3 rounded-full bg-white border border-amber-200 text-amber-800 hover:bg-amber-50"
        >
          <RefreshCw size={20} />
        </button>
      </div>

      {/* Filter Buttons */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { id: 'TODAY', label: 'Hari Ini' },
          { id: '7DAYS', label: '7 Hari' },
          { id: 'MONTH', label: 'Bulan Ini' },
          { id: 'ALL', label: 'Semua' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap ${
              filter === f.id
                ? 'bg-amber-700 text-white'
                : 'bg-white text-gray-700 border border-gray-300'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl shadow-sm border border-amber-100 p-3">
          <p className="text-xs text-gray-600 mb-1">Transaksi</p>
          <h3 className="text-xl font-bold text-amber-900">{filteredTransactions.length}</h3>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-amber-100 p-3">
          <p className="text-xs text-gray-600 mb-1">Revenue</p>
          <h3 className="text-xl font-bold text-green-600">
            Rp {(totalRevenue / 1000).toFixed(0)}k
          </h3>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-amber-100 p-3">
          <p className="text-xs text-gray-600 mb-1">Item</p>
          <h3 className="text-xl font-bold text-blue-600">{totalItems}</h3>
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-2">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <FileText size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600">Tidak ada transaksi</p>
          </div>
        ) : (
          filteredTransactions.map((transaction) => (
            <div
              key={transaction.id}
              onClick={() => setSelectedTransaction(transaction)}
              className="bg-white rounded-xl shadow-sm border border-amber-100 p-4 active:bg-amber-50"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-mono text-gray-600 truncate">
                    {transaction.id.substring(0, 30)}...
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{transaction.timestamp}</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {transaction.items.length} item • {transaction.paymentMethod}
                  </p>
                </div>
                <div className="text-right ml-2">
                  <p className="text-base font-bold text-amber-900">
                    Rp {transaction.total.toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Transaction Detail Modal */}
      {selectedTransaction && (
        <TransactionDetailModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
        />
      )}
    </div>
  );
};

// Transaction Detail Modal
const TransactionDetailModal = ({ transaction, onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-end">
    <div className="bg-white rounded-t-2xl w-full max-h-[90vh] overflow-y-auto">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
        <h2 className="text-lg font-bold text-amber-900">Detail Transaksi</h2>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
          <X size={24} />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Transaction Info */}
        <div className="bg-amber-50 rounded-xl p-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">ID Transaksi</span>
            <span className="text-sm font-mono text-amber-900">{transaction.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Tanggal</span>
            <span className="text-sm font-medium text-amber-900">{transaction.timestamp}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Metode Pembayaran</span>
            <span className="text-sm px-2 py-1 rounded-full bg-blue-100 text-blue-800">
              {transaction.paymentMethod}
            </span>
          </div>
        </div>

        {/* Items */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Item Transaksi</h3>
          <div className="space-y-2">
            {transaction.items.map((item, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-lg p-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">{item.name}</p>
                    <p className="text-xs text-gray-500">
                      {item.id} • {item.category}
                    </p>
                  </div>
                  <div className="text-right ml-2">
                    <p className="text-sm font-medium text-gray-800">
                      {item.quantity} x Rp {item.price.toLocaleString('id-ID')}
                    </p>
                    <p className="text-sm font-bold text-amber-700">
                      Rp {(item.quantity * item.price).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Total */}
        <div className="bg-amber-900 text-white rounded-xl p-4">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-2xl font-bold">
              Rp {transaction.total.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default Laporan;
