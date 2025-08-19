'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { products } from '../../data/products';
import ProductCard from '../../components/ProductCard';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function CategoryPage() {
  const params = useParams();
  const category = decodeURIComponent(params.category as string);
  const lowered = category.toLowerCase();

  // 与首页保持一致：当访问 /categories/electronics 或 /categories/electronic 时
  // 显示首页同样的两组商品区块（打折商品 + 推荐商品）
  const isElectronicsMacro = lowered === 'electronics' || lowered === 'electronic';

  const discountProducts = products.filter(p => p.discount);
  const featuredProducts = products.filter(p => p.featured);
  const electronicsCategories = ['smartphones','laptops','tablets','audio','wearables','gaming','cameras','smart home','accessories'];
  const allElectronics = products.filter(p => electronicsCategories.includes(p.category.toLowerCase()));

  const filtered = isElectronicsMacro
    ? []
    : products.filter(p => p.category.toLowerCase() === lowered);

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!isElectronicsMacro && (
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{category} Products</h1>
            <p className="text-gray-600">
              {filtered.length > 0 
                ? `Showing ${filtered.length} product${filtered.length > 1 ? 's' : ''} in ${category}`
                : 'No products found in this category'
              }
            </p>
          </div>
        )}

        {isElectronicsMacro ? (
          <>
            <section className="py-8">
              <h2 className="text-3xl font-bold text-indigo-800 mb-6 text-center">Special Offers</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {discountProducts.map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    showCategory={false}
                    showDescription={true}
                  />
                ))}
              </div>
            </section>

            <section className="py-8">
              <h2 className="text-3xl font-bold text-indigo-800 mb-6 text-center">Featured Products</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {featuredProducts.map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    showCategory={false}
                    showDescription={true}
                  />
                ))}
              </div>
            </section>

            <section className="py-8">
              <h2 className="text-3xl font-bold text-indigo-800 mb-6 text-center">All Electronics</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {allElectronics.map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    showCategory={false}
                    showDescription={true}
                  />
                ))}
              </div>
            </section>
          </>
        ) : (
          <>
            {filtered.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-32 h-32 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-16 h-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-6l-2 2h-4l-2-2H4" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-500 mb-6">There are no products in the {category} category yet.</p>
                <Link
                  href="/products"
                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
                >
                  Browse All Products
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filtered.map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product}
                    showCategory={false}
                    showDescription={true}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  );
} 