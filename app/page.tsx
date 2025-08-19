'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { products as localProducts } from './data/products';
import ProductCard from './components/ProductCard';
import { ToastContainer } from 'react-toastify';
import { useLanguage } from './contexts/LanguageContext';
import { getProducts } from './utils/api';
import 'react-toastify/dist/ReactToastify.css';

export default function HomePage() {
  const { t } = useLanguage();
  const [catalog, setCatalog] = useState<any[]>(localProducts);

  useEffect(() => {
    getProducts()
      .then((res: any) => {
        const list = Array.isArray(res.data?.products) ? res.data.products : res.data || res;
        if (!Array.isArray(list)) return;
        const normalized = list.map((p: any) => ({
          id: String(p.id ?? p._id ?? ''),
          name: p.name,
          price: Number(p.price) || 0,
          category: (p.category || 'Electronics').toString(),
          description: p.description || '',
          stock: Number(p.stock) || 0,
          discount: p.discount ? Number(p.discount) : undefined,
          featured: !!p.featured,
          brand: p.brand,
          images: p.imageUrl ? [p.imageUrl] : (Array.isArray(p.images) ? p.images : [])
        }));

        // 用名称合并：已存在的本地商品保留本地图片，新增商品直接加入
        const nameKey = (s: string) => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
        const localByName = new Map(localProducts.map(lp => [nameKey(lp.name), lp]));
        const merged = normalized.map(np => {
          const lp = localByName.get(nameKey(np.name));
          if (lp) {
            return { ...lp, ...np, images: (lp.images && lp.images.length > 0) ? lp.images : np.images };
          }
          return np;
        });
        // 把未出现在后端的本地商品也补上（保证首页有本地精选）
        const backendNameSet = new Set(merged.map(m => nameKey(m.name)));
        const remainingLocals = localProducts.filter(lp => !backendNameSet.has(nameKey(lp.name)));
        setCatalog([...merged, ...remainingLocals]);
      })
      .catch(() => setCatalog(localProducts));
  }, []);

  const discountProducts = catalog.filter((p: any) => p.discount);
  const featuredProducts = catalog.filter((p: any) => p.featured);
  // 渲染回退：若后端合并后无打折/推荐，则使用本地目录保证不为空
  const fallbackDiscount = discountProducts.length > 0 ? discountProducts : localProducts.filter((p: any) => p.discount);
  const fallbackFeatured = featuredProducts.length > 0 ? featuredProducts : localProducts.filter((p: any) => p.featured);

  return (
    <div className="bg-gradient-to-b from-indigo-500 to-blue-100 min-h-screen">
      {/* Banner 渐变+装饰+品牌口号 */}
      <div className="relative h-[340px] sm:h-[420px] flex items-center justify-center text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-500" />
        
        {/* 装饰性几何形状 */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full animate-pulse"></div>
          <div className="absolute top-32 right-16 w-16 h-16 bg-yellow-300 rounded-lg rotate-45 animate-bounce"></div>
          <div className="absolute bottom-20 left-20 w-12 h-12 bg-pink-300 rounded-full"></div>
          <div className="absolute bottom-32 right-32 w-8 h-8 bg-green-300 rounded-full animate-pulse"></div>
          <div className="absolute top-20 right-1/3 w-6 h-6 bg-orange-300 rounded-sm rotate-12"></div>
          <div className="absolute bottom-16 left-1/3 w-10 h-10 bg-cyan-300 rounded-lg"></div>
        </div>

        {/* 购物图标装饰 */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-16 left-1/4 text-white text-3xl">🛒</div>
          <div className="absolute bottom-24 right-1/4 text-white text-2xl">💳</div>
          <div className="absolute top-28 right-1/5 text-white text-2xl">🎁</div>
          <div className="absolute bottom-36 left-1/5 text-white text-2xl">⭐</div>
        </div>

        <div className="relative z-10 w-full flex flex-col items-center justify-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white drop-shadow-lg mb-4">
            {t('home.title')}
          </h1>
          <p className="text-lg sm:text-2xl text-white/90 mb-6 max-w-2xl">
            {t('home.subtitle')}
          </p>
          <div className="flex gap-4">
            <Link href="/products" className="bg-white text-indigo-700 font-bold px-8 py-3 rounded-full shadow-xl hover:bg-indigo-50 hover:scale-105 transition-all duration-300 text-lg">
              {t('home.shopNow')}
            </Link>
          </div>
        </div>
      </div>

      {/* 打折商品区块 */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-indigo-800 mb-8 text-center">
          {t('home.specialOffers')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {fallbackDiscount.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              showCategory={false}
              showDescription={true}
            />
          ))}
        </div>
      </section>

      {/* 推荐商品区块 */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-indigo-800 mb-8 text-center">
          {t('home.featuredProducts')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {fallbackFeatured.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              showCategory={false}
              showDescription={true}
            />
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} TechStore. {t('home.footer')}.
        </div>
      </footer>
      
      <ToastContainer
        position="top-right"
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