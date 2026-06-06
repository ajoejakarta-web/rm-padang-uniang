import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { kantinApi } from '@/services/api';
import { Search, DollarSign, Check, X } from 'lucide-react';

const Kasbon = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const { data: transactionsData, isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: kantinApi.getTransactions,
  });

  // Debug: Log API response
  React.useEffect(() => {
    if (transactionsData?.transactions) {
      console.log('🔍 API Response - Total Transactions:', transactionsData.transactions.length);
      const kasbonOnly = transactionsData.transactions.filter(t => t.paymentMethod === 'kasbon');
      console.log('🔍 Kasbon Transactions Found:', kasbonOnly.length);
      if (kasbonOnly.length > 0) {
        console.log('🔍 Sample Kasbon Transaction:', kasbonOnly[0]);
        const hasCustomerName = 'customerName' in kasbonOnly[0];
        const hasStatus = 'status' in kasbonOnly[0];
        console.log('🔍 Fields check → customerName:', hasCustomerName, '| status:', hasStatus);
        
        if (!hasCustomerName || !hasStatus) {
          console.warn('⚠️ BACKEND ISSUE: getTransactions() does not return customerName/status fields!');
          console.warn('⚠️ Backend Code.gs needs to be updated to include these fields in response');
        }
      }
    }
  }, [transactionsData]);

  // Filter only KASBON transactions with UNPAID status
  const kasbonTransactions = useMemo(() => {
    const transactions = transactionsData?.transactions || [];
    return transactions.filter(t => 
      t.paymentMethod === 'kasbon' && 
      (!t.status || t.status === 'UNPAID')
    );
  }, [transactionsData]);

  // Filter by customer name
  const filteredTransactions = useMemo(() => {
    if (!searchTerm.trim()) return kasbonTransactions;
    
    return kasbonTransactions.filter(t => {
      const customerName = t.customerName || t.customer_name || t.customer || '';
      return customerName.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [kasbonTransactions, searchTerm]);

  // Calculate outstanding balance
  const outstandingBalance = filteredTransactions.reduce((sum, t) => sum + t.total, 0);

  // Group by customer
  const groupedByCustomer = useMemo(() => {
    const grouped = {};
    filteredTransactions.forEach(t => {
      // Try multiple field variations (customerName, customer_name, customer)
      let customerName = t.customerName || t.customer_name || t.customer;
      
      // If still missing, use transaction ID as temporary identifier
      if (!customerName) {
        customerName = '⚠️ Customer Tidak Diketahui';
        console.warn(`Transaction ${t.id} missing customerName field - Backend needs update`);
      }
      
      if (!grouped[customerName]) {
        grouped[customerName] = {
          transactions: [],
          totalDebt: 0,
        };
      }
      grouped[customerName].transactions.push(t);
      grouped[customerName].totalDebt += t.total;
    });
    return grouped;
  }, [filteredTransactions]);

  // Mark as PAID mutation
  const markAsPaidMutation = useMutation({
    mutationFn: async (transactionId) => {
      // Update transaction status via API
      const response = await kantinApi.updateTransaction({
        id: transactionId,
        status: 'PAID',
        paidDate: new Date().toISOString(),
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['transactions']);
      setSelectedTransaction(null);
      alert('Kasbon berhasil dilunasi!');
    },
    onError: (error) => {
      console.error('Failed to mark as paid:', error);
      alert(`Gagal melunasi kasbon: ${error.message}`);
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data kasbon...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 pb-24">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-amber-900">Kasbon</h1>
        <p className="text-sm text-gray-600">Kelola hutang pelanggan</p>
      </div>

      {/* Backend Warning Banner - Only show if Kasbon exists but customerName missing */}
      {kasbonTransactions.length > 0 && !kasbonTransactions[0].customerName && (
        <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-orange-900">Backend Perlu Diupdate</p>
              <p className="text-xs text-orange-800 mt-1">
                API <code className="bg-orange-100 px-1 rounded">getTransactions()</code> tidak mengembalikan field <strong>customerName</strong> dan <strong>status</strong>.
              </p>
              <p className="text-xs text-orange-700 mt-2">
                💡 Update <code className="bg-orange-100 px-1 rounded">Code.gs</code> untuk include field tersebut dari SALES sheet.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Cari nama customer..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-amber-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
        />
      </div>

      {/* Outstanding Balance Summary */}
      <div className="bg-gradient-to-br from-amber-700 to-amber-900 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm opacity-90">Total Hutang Belum Lunas</p>
            <h2 className="text-3xl font-bold mt-1">Rp {outstandingBalance.toLocaleString('id-ID')}</h2>
            <p className="text-xs opacity-75 mt-2">{filteredTransactions.length} transaksi dari {Object.keys(groupedByCustomer).length} customer</p>
          </div>
          <DollarSign size={48} className="opacity-50" />
        </div>
      </div>

      {/* Customer List */}
      {Object.keys(groupedByCustomer).length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl">
          <DollarSign size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600">
            {searchTerm ? 'Customer tidak ditemukan' : 'Tidak ada kasbon yang belum dibayar'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {Object.entries(groupedByCustomer).map(([customerName, data]) => (
            <div key={customerName} className="bg-white rounded-xl shadow-sm border border-amber-100">
              {/* Customer Header */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-amber-900">{customerName}</h3>
                    <p className="text-xs text-gray-500 mt-1">{data.transactions.length} transaksi belum dibayar</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Total Hutang</p>
                    <p className="text-xl font-bold text-red-600">
                      Rp {data.totalDebt.toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Transactions List */}
              <div className="p-4 space-y-2">
                {data.transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-3 bg-amber-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="text-xs font-mono text-gray-600 truncate">
                        {transaction.id.substring(0, 25)}...
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{transaction.timestamp}</p>
                      <p className="text-xs text-gray-600 mt-1">
                        {transaction.items.length} item
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-base font-bold text-amber-900">
                          Rp {transaction.total.toLocaleString('id-ID')}
                        </p>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                          UNPAID
                        </span>
                      </div>
                      <button
                        onClick={() => setSelectedTransaction(transaction)}
                        className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 active:scale-95"
                      >
                        Bayar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Payment Confirmation Modal */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-6 space-y-4">
              <h3 className="text-xl font-bold text-amber-900">Konfirmasi Pembayaran</h3>
              
              <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Customer</span>
                  <span className="font-medium text-gray-800">
                    {selectedTransaction.customerName || selectedTransaction.customer_name || selectedTransaction.customer || 'Unknown'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tanggal Kasbon</span>
                  <span className="font-medium text-gray-800">{selectedTransaction.timestamp}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Items</span>
                  <span className="font-medium text-gray-800">{selectedTransaction.items.length} item</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <span className="text-base font-semibold text-gray-800">Total Bayar</span>
                  <span className="text-2xl font-bold text-amber-900">
                    Rp {selectedTransaction.total.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800 text-center">
                  Kasbon ini akan ditandai sebagai <strong>LUNAS</strong>
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedTransaction(null)}
                  className="flex-1 py-3 rounded-xl border-2 border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
  onClick={() => {
    console.log('🔥 CLICK LUNAS');
    console.log('Transaction ID:', selectedTransaction.id);
    console.log('Transaction Data:', selectedTransaction);

    markAsPaidMutation.mutate(selectedTransaction.id);
  }}
  disabled={markAsPaidMutation.isLoading}
  className="flex-1 py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 disabled:opacity-50"
>
                  {markAsPaidMutation.isLoading ? 'Memproses...' : 'Konfirmasi Lunas'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Kasbon;
