import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { kantinApi } from '@/services/api';
import { FileText, ChevronDown, ChevronUp } from 'lucide-react';

const TransactionDetail = ({ transaction }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="border border-gray-200 rounded-lg mb-4 overflow-hidden">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm font-mono text-gray-800">{transaction.id}</p>
              <p className="text-xs text-gray-500 mt-1">{transaction.timestamp}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs px-3 py-1 rounded-full bg-blue-100 text-blue-800">
            {transaction.paymentMethod}
          </span>
          <span className="text-lg font-semibold text-gray-800">
            Rp {transaction.total.toLocaleString('id-ID')}
          </span>
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </div>

      {isExpanded && (
        <div className="bg-gray-50 p-4 border-t border-gray-200">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Transaction Items:</h4>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 text-gray-600">Product ID</th>
                <th className="text-left py-2 text-gray-600">Product Name</th>
                <th className="text-left py-2 text-gray-600">Category</th>
                <th className="text-center py-2 text-gray-600">Qty</th>
                <th className="text-right py-2 text-gray-600">Price</th>
                <th className="text-right py-2 text-gray-600">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {transaction.items.map((item, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="py-2 font-mono text-gray-700">{item.id}</td>
                  <td className="py-2 text-gray-800">{item.name}</td>
                  <td className="py-2">
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-200 text-gray-700">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-2 text-center text-gray-800">{item.quantity}x</td>
                  <td className="py-2 text-right text-gray-700">
                    Rp {item.price.toLocaleString('id-ID')}
                  </td>
                  <td className="py-2 text-right font-medium text-gray-800">
                    Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gray-300">
                <td colSpan="5" className="py-3 text-right font-semibold text-gray-800">
                  Total:
                </td>
                <td className="py-3 text-right font-bold text-lg text-blue-600">
                  Rp {transaction.total.toLocaleString('id-ID')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
};

const Reports = () => {
  const { data: transactionsData, isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: kantinApi.getTransactions,
  });

  const transactions = transactionsData?.transactions || [];

  // Calculate summary
  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
  const totalItems = transactions.reduce(
    (sum, t) => sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading transactions...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Transaction Reports</h1>
        <p className="text-gray-600 mt-2">
          Showing {transactions.length} transactions from Google Sheet
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-1">Total Transactions</p>
          <h3 className="text-3xl font-bold text-gray-800">{transactions.length}</h3>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
          <h3 className="text-3xl font-bold text-green-600">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </h3>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-1">Total Items Sold</p>
          <h3 className="text-3xl font-bold text-blue-600">{totalItems}</h3>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">All Transactions</h2>
        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <FileText size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600">No transactions found</p>
          </div>
        ) : (
          <div>
            {transactions.map((transaction) => (
              <TransactionDetail key={transaction.id} transaction={transaction} />
            ))}
          </div>
        )}
      </div>

      {/* Data Source Info */}
      <div className="mt-6 bg-purple-50 border border-purple-200 rounded-lg p-4">
        <p className="text-sm text-purple-800">
          <strong>Data Source:</strong> {transactions.length} transactions loaded from SALES sheet in Google Sheet
        </p>
      </div>
    </div>
  );
};

export default Reports;
