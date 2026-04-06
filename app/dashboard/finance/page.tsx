'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/Providers';
import { supabase } from '@/lib/supabase';
import { MallFinance } from '@/types';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface FinanceStats {
  totalRevenue: number;
  totalExpenses: number;
  totalPayouts: number;
  netProfit: number;
  transactions: MallFinance[];
}

export default function FinanceDashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState<FinanceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/sign-in');
      return;
    }

    const userRole = Array.isArray(user?.role) ? user.role[0] : user?.role;
    if (userRole !== 'finance' && userRole !== 'founder') {
      router.push('/');
      toast.error('Access denied');
      return;
    }

    const fetchFinances = async () => {
      try {
        let query = supabase
          .from('mall_finances')
          .select('*')
          .order('created_at', { ascending: false });

        if (filterType) {
          query = query.eq('transaction_type', filterType);
        }

        const { data: transactionsData, error: transactionsError } = await query;
        if (transactionsError) throw transactionsError;

        // Calculate stats
        const revenue = (transactionsData || [])
          .filter((t) => t.transaction_type === 'revenue')
          .reduce((sum, t) => sum + t.amount, 0);

        const expenses = (transactionsData || [])
          .filter((t) => t.transaction_type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0);

        const payouts = (transactionsData || [])
          .filter((t) => t.transaction_type === 'payout')
          .reduce((sum, t) => sum + t.amount, 0);

        setStats({
          totalRevenue: revenue,
          totalExpenses: expenses,
          totalPayouts: payouts,
          netProfit: revenue - expenses - payouts,
          transactions: transactionsData || [],
        });
      } catch (error) {
        console.error('Error fetching finances:', error);
        toast.error('Failed to load finance data');
      } finally {
        setLoading(false);
      }
    };

    fetchFinances();
  }, [isAuthenticated, user?.role, router, filterType]);

  const transactionTypes = [
    { id: 'revenue', label: '📈 Revenue' },
    { id: 'expense', label: '📉 Expense' },
    { id: 'payout', label: '💰 Payout' },
    { id: 'rent', label: '🏪 Rent' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Finance Dashboard</h1>
          <p className="text-gray-600">View all mall financial transactions</p>
        </div>

        {/* Financial Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-green-50 border border-green-200 rounded-lg shadow-md p-6">
            <p className="text-green-600 text-sm font-semibold mb-2">Total Revenue</p>
            <p className="text-3xl font-bold text-green-700">
              ${stats?.totalRevenue.toFixed(2) || '0.00'}
            </p>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg shadow-md p-6">
            <p className="text-red-600 text-sm font-semibold mb-2">Total Expenses</p>
            <p className="text-3xl font-bold text-red-700">
              ${stats?.totalExpenses.toFixed(2) || '0.00'}
            </p>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg shadow-md p-6">
            <p className="text-orange-600 text-sm font-semibold mb-2">Total Payouts</p>
            <p className="text-3xl font-bold text-orange-700">
              ${stats?.totalPayouts.toFixed(2) || '0.00'}
            </p>
          </div>

          <div className={`rounded-lg shadow-md p-6 ${
            (stats?.netProfit || 0) >= 0
              ? 'bg-blue-50 border border-blue-200'
              : 'bg-red-50 border border-red-200'
          }`}>
            <p className={`text-sm font-semibold mb-2 ${
              (stats?.netProfit || 0) >= 0 ? 'text-blue-600' : 'text-red-600'
            }`}>
              Net Profit
            </p>
            <p className={`text-3xl font-bold ${
              (stats?.netProfit || 0) >= 0 ? 'text-blue-700' : 'text-red-700'
            }`}>
              ${stats?.netProfit.toFixed(2) || '0.00'}
            </p>
          </div>
        </div>

        {/* Transactions */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Transactions</h2>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setFilterType(null)}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  filterType === null
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All
              </button>
              {transactionTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setFilterType(type.id)}
                  className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                    filterType === type.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
                  <th className="text-right py-3 px-4 font-semibold text-gray-700">Amount</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats && stats.transactions.length > 0 ? (
                  stats.transactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm">
                        {new Date(transaction.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                          {transaction.transaction_type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">{transaction.description}</td>
                      <td className="py-3 px-4 text-right font-semibold">
                        <span className={
                          transaction.transaction_type === 'revenue'
                            ? 'text-green-600'
                            : 'text-red-600'
                        }>
                          {transaction.transaction_type === 'revenue' ? '+' : '-'}
                          ${transaction.amount.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          transaction.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-600">
                      No transactions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* P&L Statement */}
        <div className="mt-12 bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Profit & Loss Statement</h2>
          <div className="space-y-4 max-w-md">
            <div className="flex justify-between border-b border-gray-300 pb-2">
              <span className="font-semibold text-gray-700">Revenue</span>
              <span className="font-bold text-green-600">+${stats?.totalRevenue.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex justify-between border-b border-gray-300 pb-2">
              <span className="font-semibold text-gray-700">Expenses</span>
              <span className="font-bold text-red-600">-${stats?.totalExpenses.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex justify-between border-b border-gray-300 pb-2">
              <span className="font-semibold text-gray-700">Payouts</span>
              <span className="font-bold text-red-600">-${stats?.totalPayouts.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex justify-between pt-2 border-t-2 border-gray-400">
              <span className="font-bold text-lg text-gray-900">Net Profit</span>
              <span className={`font-bold text-lg ${
                (stats?.netProfit || 0) >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                ${stats?.netProfit.toFixed(2) || '0.00'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
