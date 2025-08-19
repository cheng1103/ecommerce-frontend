'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getWishlist, removeFromWishlist } from '../utils/cart';
import { addToCart } from '../utils/cart';
import { toast, ToastContainer } from 'react-toastify';
import { useLanguage } from '../contexts/LanguageContext';
import 'react-toastify/dist/ReactToastify.css';
import WishlistProductCard from '../components/WishlistProductCard';
import { storage } from '../utils/storage';
import { Product, User } from '../types';
import { getProducts } from '../utils/api';

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      setUser(JSON.parse(currentUser));
      updateWishlist();
    } else {
      setUser(null);
      setWishlist([]);
    }

    const handleStorageChange = () => {
      const currentUser = localStorage.getItem('currentUser');
      if (currentUser) {
        updateWishlist();
      } else {
        setWishlist([]);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const updateWishlist = async () => {
    const wishlistData = getWishlist();
    try {
      const { products } = await import('../data/products');
      const mergedBase = wishlistData.map((it: Product) => {
        const latest = products.find(p => p.id === it.id);
        if (latest && latest.images && latest.images.length > 0) {
          return { ...it, images: latest.images } as Product;
        }
        return it;
      });
      // 以后端库存为准（按名称合并）
      try {
        const res: any = await getProducts();
        const list = Array.isArray(res.data?.products) ? res.data.products : res.data || res;
        const nameKey = (s: string) => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
        const stockMap = new Map((list || []).map((p: any) => [nameKey(p.name), Number(p.stock) || 0]));
        const merged = mergedBase.map((it: any) => {
          const key = nameKey(it.name);
          if (stockMap.has(key)) {
            return { ...it, stock: stockMap.get(key) };
          }
          return it;
        });
        setWishlist(merged);
        localStorage.setItem('wishlist', JSON.stringify(merged));
      } catch {
        setWishlist(mergedBase);
        localStorage.setItem('wishlist', JSON.stringify(mergedBase));
      }
    } catch {
      setWishlist(wishlistData);
    }
  };

  const handleRemoveFromWishlist = (productId: string) => {
    removeFromWishlist(productId);
    updateWishlist();
    toast.success(t('wishlist.removed'));
  };

  const handleAddToCart = (product: Product) => {
    if (!user) {
      toast.error(t('wishlist.addToCartError'));
      return;
    }
    addToCart(product);
    toast.success(t('product.addedToCart', { name: product.name }));
  };

  const handleMoveToCart = (product: Product) => {
    if (!user) {
      toast.error(t('wishlist.addToCartError'));
      return;
    }
    addToCart(product);
    removeFromWishlist(product.id);
    updateWishlist();
    toast.success(t('wishlist.movedToCart', { name: product.name }));
  };

  if (!user) {
    return (
      <div className="bg-gray-50 min-h-screen py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-16">
            <div className="w-32 h-32 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-16 h-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('wishlist.pleaseLogin')}</h3>
            <p className="text-gray-500 mb-6">{t('wishlist.needLogin')}</p>
            <Link
              href="/login"
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
            >
              {t('wishlist.login')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('wishlist.title')}</h1>
          <p className="text-gray-600">
            {wishlist.length > 0 
              ? t('wishlist.itemCount', { count: wishlist.length })
              : t('wishlist.empty')
            }
          </p>
        </div>

        {wishlist.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-32 h-32 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-16 h-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('wishlist.empty')}</h3>
            <p className="text-gray-500 mb-6">{t('wishlist.startAdding')}</p>
            <Link
              href="/products"
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
            >
              {t('wishlist.browseProducts')}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlist.map(product => (
              <WishlistProductCard
                key={product.id}
                product={product}
                onRemove={handleRemoveFromWishlist}
                onMoveToCart={handleMoveToCart}
              />
            ))}
          </div>
        )}
      </div>
      <ToastContainer position="bottom-right" />
    </div>
  );
} 