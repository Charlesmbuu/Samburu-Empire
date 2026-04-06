'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/Providers';
import { supabase } from '@/lib/supabase';
import { Order } from '@/types';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CustomerDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/sign-in');
      return;
    }

    const fetchData = async () => {
      try {
        const { data: ordersData } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user?.id)
          .order('created_at', { ascending: false })
          .limit(10);

        if (ordersData) setOrders(ordersData);
      } catch (error) {
        console.error('Error fetching customer data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, user?.id, router]);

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
        <h1 className="text-3xl font-bold mb-4">Your Dashboard</h1>
        <p className="text-gray-600 mb-6">Welcome back, {user?.full_name}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-sm text-gray-600">Orders</p>
            <p className="text-2xl font-bold">{orders.length}</p>
            <Link href="/orders" className="text-primary-600 hover:underline text-sm">View all orders</Link>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-sm text-gray-600">Wallet Balance</p>
            <p className="text-2xl font-bold">${user?.wallet_balance?.toFixed(2) || '0.00'}</p>
            <Link href="/wallet" className="text-primary-600 hover:underline text-sm">Top up wallet</Link>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-sm text-gray-600">Challenges</p>
            <p className="text-2xl font-bold">0</p>
            <Link href="/challenges" className="text-primary-600 hover:underline text-sm">View challenges</Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Recent Orders</h2>
          {orders.length > 0 ? (
            <ul className="space-y-3">
              {orders.map((order) => (
                <li key={order.id} className="flex justify-between p-3 border border-gray-100 rounded-lg">
                  <div>
                    <p className="font-semibold">Order {order.id.substring(0, 8)}...</p>
                    <p className="text-sm text-gray-600">{new Date(order.created_at).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary-600">${order.total.toFixed(2)}</p>
                    <p className="text-sm text-gray-600">{order.status}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-600">No recent orders</p>
          )}
        </div>
      </div>
    </div>
  );
}
