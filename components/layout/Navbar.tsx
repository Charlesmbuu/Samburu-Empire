'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, useCart } from '@/context/Providers';
import { useState } from 'react';

export function Navbar() {
  const { user, signOut, isAuthenticated } = useAuth();
  const { cart } = useCart();
  const router = useRouter();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    setShowUserMenu(false);
  };

  const getDashboardUrl = () => {
    if (!user) return '/auth/sign-in';
    
    const role = Array.isArray(user.role) ? user.role[0] : user.role;
    
    switch (role) {
      case 'store_admin':
        return '/dashboard/store';
      case 'ceo':
        return '/dashboard/ceo';
      case 'hr':
        return '/dashboard/hr';
      case 'finance':
        return '/dashboard/finance';
      default:
        return '/dashboard/customer';
    }
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
              🏬 Virtual Mall
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              Explore
            </Link>
            <Link href="/games" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              Games
            </Link>
            <Link href="/challenges" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
              Challenges
            </Link>
            {isAuthenticated && (
              <Link href="/orders" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
                Orders
              </Link>
            )}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-4">
            {/* Cart Icon */}
            {isAuthenticated && (
              <Link
                href="/cart"
                className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
                {cart.length > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                    {cart.length}
                  </span>
                )}
              </Link>
            )}

            {/* Auth Links */}
            {!isAuthenticated ? (
              <div className="flex gap-2">
                <Link
                  href="/auth/sign-in"
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/sign-up"
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold">
                    {user?.full_name?.[0]?.toUpperCase()}
                  </div>
                  <span className="hidden sm:inline text-sm font-medium">{user?.full_name}</span>
                </button>

                {/* User Menu Dropdown */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                    <Link
                      href={getDashboardUrl()}
                      className="block px-4 py-2 text-gray-600 hover:bg-gray-100 transition-colors"
                      onClick={() => setShowUserMenu(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/profile"
                      className="block px-4 py-2 text-gray-600 hover:bg-gray-100 transition-colors"
                      onClick={() => setShowUserMenu(false)}
                    >
                      Profile
                    </Link>
                    <div className="border-t border-gray-200 my-2"></div>
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-gray-600 hover:bg-gray-100 transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
