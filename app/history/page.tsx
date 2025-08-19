'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getViewHistory, clearViewHistory, removeFromViewHistory, ViewedProduct } from '../utils/history';
import { toast, ToastContainer } from 'react-toastify';
import { useLanguage } from '../contexts/LanguageContext';
import 'react-toastify/dist/ReactToastify.css';
import HistoryProductCard from '../components/HistoryProductCard';

export default function HistoryPage() {
  const [history, setHistory] = useState<ViewedProduct[]>([]);
  const [user, setUser] = useState<any>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
      setUser(JSON.parse(currentUser));
    }
    loadHistory();
  }, []);

  const loadHistory = () => {
    const viewHistory = getViewHistory();
    setHistory(viewHistory);
  };

  const handleClearHistory = () => {
    clearViewHistory();
    setHistory([]);
    toast.success(t('history.cleared'));
  };

  const handleRemoveItem = (productId: string) => {
    removeFromViewHistory(productId);
    loadHistory();
    toast.success(t('history.itemRemoved'));
  };



  const groupedByDate = history.reduce((groups: { [key: string]: ViewedProduct[] }, product) => {
    const date = new Date(product.viewedAt).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(product);
    return groups;
  }, {});

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('history.title')}</h1>
            <p className="text-gray-600">
              {history.length > 0 
                ? t('history.viewedCount', { count: history.length })
                : t('history.noProducts')
              }
            </p>
          </div>
          {history.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
            >
              {t('history.clearAll')}
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-32 h-32 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-16 h-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('history.noProducts')}</h3>
            <p className="text-gray-500 mb-6">{t('history.startBrowsing')}</p>
            <Link
              href="/products"
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
            >
              {t('history.browseProducts')}
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedByDate).map(([date, products]) => (
              <div key={date} className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 border-l-4 border-indigo-400 pl-3">
                  {date === new Date().toDateString() ? t('history.today') : 
                   date === new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString() ? t('history.yesterday') : 
                   date}
                </h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {products.map(product => (
                    <HistoryProductCard
                      key={`${product.id}_${product.viewedAt}`}
                      product={product}
                      onRemove={handleRemoveItem}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <ToastContainer position="bottom-right" />
    </div>
  );
} 