'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/Providers';
import { supabase } from '@/lib/supabase';
import { Store } from '@/types';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';

interface MallStats {
  totalRevenue: number;
  totalStores: number;
  totalOrders: number;
  topStores: (Store & { revenue: number })[];
}

export default function CEODashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState<MallStats | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddStore, setShowAddStore] = useState(false);
  const [newStore, setNewStore] = useState({
    name: '',
    description: '',
    store_type: 'bookstore' as const,
  });
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/sign-in');
      return;
    }

    const userRole = Array.isArray(user?.role) ? user.role[0] : user?.role;
    if (userRole !== 'ceo' && userRole !== 'founder') {
      router.push('/');
      toast.error('Access denied');
      return;
    }

    const fetchMallData = async () => {
      try {
        // Fetch all stores
        const { data: storesData, error: storesError } = await supabase
          .from('stores')
          .select('*')
          .order('revenue', { ascending: false });

        if (storesError) throw storesError;

        // Fetch all orders
        const { data: ordersData, error: ordersError } = await supabase
          .from('orders')
          .select('*');

        if (ordersError) throw ordersError;

        const totalRevenue = (ordersData || [])
          .filter((o) => o.status === 'completed')
          .reduce((sum, o) => sum + o.total, 0);

        setStats({
          totalRevenue,
          totalStores: storesData?.length || 0,
          totalOrders: ordersData?.length || 0,
          topStores: (storesData || []).slice(0, 5),
        });

        setStores(storesData || []);
      } catch (error) {
        console.error('Error fetching mall data:', error);
        toast.error('Failed to load mall data');
      } finally {
        setLoading(false);
      }
    };

    fetchMallData();
  }, [isAuthenticated, user?.role, router]);

  const handleAddStore = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase
        .from('stores')
        .insert([
          {
            name: newStore.name,
            description: newStore.description,
            store_type: newStore.store_type,
            owner_id: user?.id,
            admin_user_id: user?.id,
            location_x: Math.floor(Math.random() * 10),
            location_y: Math.floor(Math.random() * 10),
          },
        ]);

      if (error) throw error;

      toast.success('Store added successfully');
      setNewStore({ name: '', description: '', store_type: 'bookstore' });
      setShowAddStore(false);

      // Refresh stores
      const { data } = await supabase
        .from('stores')
        .select('*')
        .order('revenue', { ascending: false });

      if (data) setStores(data);
    } catch (error) {
      console.error('Error adding store:', error);
      toast.error('Failed to add store');
    }
  };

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
          <h1 className="text-4xl font-bold text-gray-900 mb-2">CEO Dashboard</h1>
          <p className="text-gray-600">Manage the entire Virtual Mall</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Total Mall Revenue</p>
            <p className="text-4xl font-bold text-gray-900">
              ${stats?.totalRevenue.toFixed(2) || '0.00'}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Active Stores</p>
            <p className="text-4xl font-bold text-gray-900">{stats?.totalStores || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Total Orders</p>
            <p className="text-4xl font-bold text-gray-900">{stats?.totalOrders || 0}</p>
          </div>
        </div>

        {/* Add Store Section */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Manage Stores</h2>
            <button
              onClick={() => setShowAddStore(!showAddStore)}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700"
            >
              {showAddStore ? 'Cancel' : 'Add New Store'}
            </button>
          </div>

          {showAddStore && (
            <form onSubmit={handleAddStore} className="mb-8 p-6 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <input
                  type="text"
                  placeholder="Store Name"
                  value={newStore.name}
                  onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
                  required
                  className="px-4 py-2 border border-gray-300 rounded-lg"
                />
                <select
                  value={newStore.store_type}
                  onChange={(e) => setNewStore({ ...newStore, store_type: e.target.value as any })}
                  className="px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="bookstore">📚 Bookstore</option>
                  <option value="fashion">👗 Fashion</option>
                  <option value="cinema">🎬 Cinema</option>
                  <option value="food_court">🍕 Food Court</option>
                  <option value="office">💼 Office</option>
                  <option value="hospital">🏥 Hospital</option>
                  <option value="games">🎮 Games</option>
                </select>
                <textarea
                  placeholder="Description"
                  value={newStore.description}
                  onChange={(e) => setNewStore({ ...newStore, description: e.target.value })}
                  className="md:col-span-2 px-4 py-2 border border-gray-300 rounded-lg"
                  rows={3}
                />
              </div>
              <button
                type="submit"
                className="w-full bg-primary-600 text-white py-2 rounded-lg font-semibold hover:bg-primary-700"
              >
                Add Store
              </button>
            </form>
          )}

          {/* Stores Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stores.map((store) => (
              <div key={store.id} className="p-6 border border-gray-200 rounded-lg hover:bg-gray-50">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{store.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{store.description}</p>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">Revenue</p>
                    <p className="text-lg font-bold text-primary-600">${store.revenue.toFixed(2)}</p>
                  </div>
                  <Link
                    href={`/stores/${store.id}`}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
