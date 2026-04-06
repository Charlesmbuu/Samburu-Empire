'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Store } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchStores = async () => {
      try {
        let query = supabase
          .from('stores')
          .select('*')
          .order('created_at', { ascending: false });

        if (selectedCategory) {
          query = query.eq('store_type', selectedCategory);
        }

        const { data, error } = await query;
        if (error) throw error;

        setStores(data || []);
      } catch (error) {
        console.error('Error fetching stores:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStores();
  }, [selectedCategory]);

  const categories = [
    { id: 'bookstore', name: '📚 Books', icon: '📚' },
    { id: 'fashion', name: '👗 Fashion', icon: '👗' },
    { id: 'cinema', name: '🎬 Cinema', icon: '🎬' },
    { id: 'food_court', name: '🍕 Food', icon: '🍕' },
    { id: 'office', name: '💼 Offices', icon: '💼' },
    { id: 'hospital', name: '🏥 Healthcare', icon: '🏥' },
    { id: 'games', name: '🎮 Games', icon: '🎮' },
  ];

  const getStoreTypeIcon = (type: string): string => {
    const icons: Record<string, string> = {
      bookstore: '📚',
      fashion: '👗',
      cinema: '🎬',
      food_court: '🍕',
      office: '💼',
      hospital: '🏥',
      games: '🎮',
    };
    return icons[type] || '🏪';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-accent-500 text-white py-20 px-4">
        <div className="container max-w-6xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-4">Welcome to Virtual Mall</h1>
          <p className="text-xl opacity-90 max-w-2xl mx-auto">
            Your ultimate one-stop destination for shopping, entertainment, and services. Explore our diverse stores, book appointments, play games, and earn rewards!
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-6xl mx-auto px-4 py-12">
        {/* Category Filter */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`p-4 rounded-lg font-bold transition-all ${
                selectedCategory === null
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-primary-600'
              }`}
            >
              🏪 All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-4 rounded-lg font-bold transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-primary-600'
                }`}
              >
                <div>{cat.icon}</div>
                <div className="text-xs mt-1">{cat.name.split(' ')[1] || cat.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Stores Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">
            {selectedCategory
              ? `${categories.find((c) => c.id === selectedCategory)?.name}`
              : 'All Stores'}
          </h2>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
          ) : stores.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {stores.map((store) => (
                <Link
                  key={store.id}
                  href={`/stores/${store.id}`}
                  className="group"
                >
                  <div className="bg-white rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 cursor-pointer h-full flex flex-col">
                    {/* Store Image */}
                    <div className="relative bg-gradient-to-br from-primary-100 to-accent-100 h-48 flex items-center justify-center overflow-hidden">
                      {store.logo_url ? (
                        <img
                          src={store.logo_url}
                          alt={store.name}
                          className="w-24 h-24 object-contain"
                        />
                      ) : (
                        <div className="text-6xl">
                          {getStoreTypeIcon(store.store_type)}
                        </div>
                      )}
                    </div>

                    {/* Store Info */}
                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                          {store.name}
                        </h3>
                        <span className="text-3xl ml-2">
                          {getStoreTypeIcon(store.store_type)}
                        </span>
                      </div>

                      <p className="text-gray-600 text-sm flex-1 leading-relaxed">
                        {store.description}
                      </p>

                      {/* Hours */}
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-xs text-gray-500">
                          <span className="font-semibold">Hours:</span> {store.hours_open} - {store.hours_close}
                        </p>
                      </div>

                      {/* CTA Button */}
                      <button className="mt-4 w-full bg-primary-600 text-white py-2 rounded-lg font-semibold hover:bg-primary-700 transition-colors group-hover:bg-primary-700">
                        Visit Store
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-xl text-gray-500">
                No stores found in this category. Try another one!
              </p>
            </div>
          )}
        </div>

        {/* Highlights Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 mb-12">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-lg">
            <div className="text-4xl mb-4">🛍️</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Shop Everything</h3>
            <p className="text-gray-700">
              Browse multiple stores offering books, fashion, food, and more. One cart for all your purchases!
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-8 rounded-lg">
            <div className="text-4xl mb-4">🎬</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Entertainment</h3>
            <p className="text-gray-700">
              Book cinema tickets, play exciting games, and participate in mall-wide challenges with rewards!
            </p>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 p-8 rounded-lg">
            <div className="text-4xl mb-4">🏆</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Earn Rewards</h3>
            <p className="text-gray-700">
              Collect badges, earn mall credits, and unlock exclusive discounts with every purchase!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
