'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Store, Product } from '@/types';
import { useCart } from '@/context/Providers';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface StorePageProps {
  params: {
    id: string;
  };
}

export default function StorePage({ params }: StorePageProps) {
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchStoreData = async () => {
      try {
        // Fetch store info
        const { data: storeData, error: storeError } = await supabase
          .from('stores')
          .select('*')
          .eq('id', params.id)
          .single();

        if (storeError) throw storeError;
        setStore(storeData);

        // Fetch products from this store
        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .select('*')
          .eq('store_id', params.id)
          .order('created_at', { ascending: false });

        if (productsError) throw productsError;
        setProducts(productsData || []);
      } catch (error) {
        console.error('Error fetching store data:', error);
        toast.error('Failed to load store');
      } finally {
        setLoading(false);
      }
    };

    fetchStoreData();
  }, [params.id]);

  const handleAddToCart = (product: Product) => {
    addToCart({
      product_id: product.id,
      store_id: store!.id,
      name: product.name,
      price: product.price,
      quantity,
      image_url: product.image_url,
    });
    toast.success(`Added ${quantity} ${product.name} to cart!`);
    setSelectedProduct(null);
    setQuantity(1);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Store not found</h1>
          <Link href="/" className="text-primary-600 hover:text-primary-700">
            Return to Mall
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Store Header */}
      <div className="bg-white shadow-sm">
        <div className="container max-w-6xl mx-auto px-4 py-12">
          <div className="flex gap-8 items-start">
            {/* Store Logo */}
            <div className="flex-shrink-0">
              <div className="w-32 h-32 bg-gradient-to-br from-primary-100 to-accent-100 rounded-lg flex items-center justify-center">
                {store.logo_url ? (
                  <img src={store.logo_url} alt={store.name} className="w-24 h-24 object-contain" />
                ) : (
                  <div className="text-6xl">
                    {['bookstore', 'books'].includes(store.store_type) && '📚'}
                    {['fashion'].includes(store.store_type) && '👗'}
                    {['cinema'].includes(store.store_type) && '🎬'}
                    {['food_court', 'food'].includes(store.store_type) && '🍕'}
                    {['office'].includes(store.store_type) && '💼'}
                    {['hospital'].includes(store.store_type) && '🏥'}
                    {['games'].includes(store.store_type) && '🎮'}
                  </div>
                )}
              </div>
            </div>

            {/* Store Info */}
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{store.name}</h1>
              <p className="text-gray-600 mb-4 text-lg">{store.description}</p>
              <div className="space-y-2 text-sm">
                <p className="text-gray-700">
                  <span className="font-semibold">Hours:</span> {store.hours_open} - {store.hours_close}
                </p>
                <p className="text-gray-700">
                  <span className="font-semibold">Type:</span> {store.store_type.replace('_', ' ').toUpperCase()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div className="container max-w-6xl mx-auto px-4 py-12">
        {store.store_type === 'cinema' && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Now Showing</h2>
            {/* Cinema sessions will be displayed here - to be implemented */}
            <div className="bg-blue-50 p-8 rounded-lg text-center">
              <p className="text-gray-600">Cinema sessions coming soon</p>
            </div>
          </div>
        )}

        {store.store_type === 'hospital' && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Book an Appointment</h2>
            {/* Hospital appointments booking coming soon */}
            <div className="bg-green-50 p-8 rounded-lg text-center">
              <p className="text-gray-600">Appointment booking coming soon</p>
            </div>
          </div>
        )}

        {store.store_type === 'games' && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Available Games</h2>
            {/* Games listing coming soon */}
            <div className="bg-purple-50 p-8 rounded-lg text-center">
              <p className="text-gray-600">Games coming soon</p>
            </div>
          </div>
        )}

        {/* Regular Products */}
        {['bookstore', 'fashion', 'food_court'].includes(store.store_type) && (
          <>
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Products</h2>
            {products.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {products.map((product) => (
                  <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                    {/* Product Image */}
                    <div className="bg-gray-100 h-48 flex items-center justify-center">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-4xl">📦</div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="p-6">
                      <h3 className="font-bold text-lg text-gray-900 mb-2">{product.name}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>

                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <p className="text-2xl font-bold text-primary-600">${product.price.toFixed(2)}</p>
                          <p className={`text-sm ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedProduct(product)}
                        disabled={product.stock === 0}
                        className="w-full bg-primary-600 text-white py-2 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-100 rounded-lg p-12 text-center">
                <p className="text-gray-600">No products available at the moment</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{selectedProduct.name}</h2>
            <p className="text-gray-600 mb-4">{selectedProduct.description}</p>
            <p className="text-3xl font-bold text-primary-600 mb-6">${selectedProduct.price.toFixed(2)}</p>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity</label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1 border border-gray-300 rounded"
                >
                  −
                </button>
                <span className="text-2xl font-bold">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(selectedProduct.stock, quantity + 1))}
                  className="px-3 py-1 border border-gray-300 rounded"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setSelectedProduct(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAddToCart(selectedProduct)}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
