'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { products as staticProducts } from '../data/products';
import { getProducts } from '../utils/api';
import ProductCard from '../components/ProductCard';
import { useLanguage } from '../contexts/LanguageContext';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const categories = ['Smartphones', 'Laptops', 'Tablets', 'Audio', 'Wearables', 'Gaming', 'Cameras', 'Smart Home', 'Accessories'];

type SortOption = 'name' | 'price-low' | 'price-high' | 'featured';

export default function ProductsPage() {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  // 动态设置最大价格，避免默认上限 10000 过滤掉高价笔电等
  const [catalog, setCatalog] = useState<any[]>(staticProducts);
  const maxPriceInit = Math.max(10000, ...catalog.map((p: any) => Number(p.price) || 0));
  const [priceRange, setPriceRange] = useState<[number, number]>([0, maxPriceInit]);
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    // 从后端拉取最新产品并与本地数据合并：优先使用本地已校对的图片
    getProducts()
      .then((res: any) => {
        const list = Array.isArray(res.data?.products) ? res.data.products : res.data || res;
        if (Array.isArray(list) && list.length > 0) {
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
            images: p.imageUrl ? [p.imageUrl] : (Array.isArray(p.images) ? p.images : []),
          }));

          const nameKey = (s: string) => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
          const localByName = new Map(staticProducts.map(lp => [nameKey(lp.name), lp]));
          const merged = normalized.map(np => {
            const lp = localByName.get(nameKey(np.name));
            if (lp) {
              return { ...lp, ...np, images: (lp.images && lp.images.length > 0) ? lp.images : np.images };
            }
            return np;
          });
          const backendNameSet = new Set(merged.map(m => nameKey(m.name)));
          const remainingLocals = staticProducts.filter(lp => !backendNameSet.has(nameKey(lp.name)));
          setCatalog([...merged, ...remainingLocals]);
        }
      })
      .catch(() => {
        // 后端失败时保留静态数据
        setCatalog(staticProducts);
      })
  }, []);

  const filteredProducts = useMemo(() => {
    let filtered = catalog;

    // 搜索筛选
    if (search) {
      filtered = filtered.filter(p => {
        // 处理多语言描述
        let descriptionText = '';
        if (typeof p.description === 'object') {
          descriptionText = p.description.zh + ' ' + p.description.en;
        } else {
          descriptionText = p.description;
        }
        
        return p.name.toLowerCase().includes(search.toLowerCase()) ||
               descriptionText.toLowerCase().includes(search.toLowerCase());
      });
    }

    // 分类筛选
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    // 价格范围筛选
    filtered = filtered.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    // 排序
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'featured':
        filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        break;
      default:
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    return filtered;
  }, [search, selectedCategory, priceRange, sortBy, catalog]);



  const groupedProducts = useMemo(() => {
    const grouped: { [key: string]: any[] } = {};
    filteredProducts.forEach(product => {
      if (!grouped[product.category]) {
        grouped[product.category] = [];
      }
      grouped[product.category].push(product);
    });
    return grouped;
  }, [filteredProducts]);

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('products.title')}</h1>
          <p className="text-gray-600">{t('products.subtitle')}</p>
        </div>

        {/* 搜索和筛选栏 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
            {/* 搜索框 */}
            <div className="flex-1 w-full lg:w-auto">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder={t('products.search')}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* 分类筛选 */}
            <select
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
            >
              <option value="all">{t('products.allCategories')}</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{t(`category.${cat}`)}</option>
              ))}
            </select>

            {/* 排序 */}
            <select
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              value={sortBy}
              onChange={e => setSortBy(e.target.value as SortOption)}
            >
              <option value="name">{t('products.sortByName')}</option>
              <option value="price-low">{t('products.sortByPriceLow')}</option>
              <option value="price-high">{t('products.sortByPriceHigh')}</option>
              <option value="featured">{t('products.sortByFeatured')}</option>
            </select>

            {/* 高级筛选按钮 */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition flex items-center gap-2"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
              </svg>
              Filters
            </button>
          </div>

          {/* 高级筛选面板 */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                  <div className="flex items-center gap-4">
                     <input
                      type="number"
                      placeholder="Min"
                      className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      value={priceRange[0]}
                      onChange={e => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                    />
                    <span className="text-gray-500">to</span>
                     <input
                      type="number"
                      placeholder="Max"
                      className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      value={priceRange[1]}
                       onChange={e => setPriceRange([priceRange[0], parseInt(e.target.value) || maxPriceInit])}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 结果统计 */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {filteredProducts.length} of {catalog.length} products
          </p>
        </div>

        {/* 产品网格 */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-32 h-32 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-16 h-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your search or filter criteria</p>
            <button
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
                setPriceRange([0, maxPriceInit]);
                setSortBy('name');
              }}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.entries(groupedProducts).map(([category, categoryProducts]) => (
              <div key={category}>
                <h2 className="text-2xl font-semibold text-indigo-700 mb-6 border-l-4 border-indigo-400 pl-3">
                  {category}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {categoryProducts.map(product => (
                    <ProductCard 
                      key={product.id} 
                      product={product}
                      showCategory={false}
                      showDescription={true}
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