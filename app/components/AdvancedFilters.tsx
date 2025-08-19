'use client';

import React, { useState } from 'react';

interface FilterOptions {
  categories: string[];
  priceRange: [number, number];
  minRating: number;
  brands: string[];
  inStock: boolean;
  onSale: boolean;
  featured: boolean;
}

interface AdvancedFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onReset: () => void;
  isVisible: boolean;
  onToggle: () => void;
}

export default function AdvancedFilters({
  filters,
  onFiltersChange,
  onReset,
  isVisible,
  onToggle
}: AdvancedFiltersProps) {
  const [localPriceRange, setLocalPriceRange] = useState(filters.priceRange);

  const categories = ['Smartphones', 'Laptops', 'Tablets', 'Audio', 'Wearables', 'Gaming', 'Cameras', 'Smart Home', 'Accessories'];
  const brands = ['Apple', 'Samsung', 'Google', 'Dell', 'ASUS', 'Sony', 'Bose', 'Microsoft', 'Canon', 'Amazon', 'Anker'];

  const handlePriceRangeChange = (index: number, value: number) => {
    const newRange: [number, number] = [...localPriceRange] as [number, number];
    newRange[index] = value;
    setLocalPriceRange(newRange);
    onFiltersChange({ ...filters, priceRange: newRange });
  };

  const handleCategoryToggle = (category: string) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter(c => c !== category)
      : [...filters.categories, category];
    onFiltersChange({ ...filters, categories: newCategories });
  };

  const handleBrandToggle = (brand: string) => {
    const newBrands = filters.brands.includes(brand)
      ? filters.brands.filter(b => b !== brand)
      : [...filters.brands, brand];
    onFiltersChange({ ...filters, brands: newBrands });
  };

  if (!isVisible) {
    return (
      <button
        onClick={onToggle}
        className="lg:hidden bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
        </svg>
        筛选
      </button>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">高级筛选</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            重置
          </button>
          <button
            onClick={onToggle}
            className="lg:hidden text-gray-400 hover:text-gray-600"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* 分类筛选 */}
      <div>
        <h4 className="font-medium text-gray-900 mb-3">商品分类</h4>
        <div className="space-y-2">
          {categories.map(category => (
            <label key={category} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.categories.includes(category)}
                onChange={() => handleCategoryToggle(category)}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-700">{category}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 价格范围 */}
      <div>
        <h4 className="font-medium text-gray-900 mb-3">价格范围 (RM)</h4>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">RM</span>
            <input
              type="number"
              value={localPriceRange[0]}
              onChange={(e) => handlePriceRangeChange(0, Number(e.target.value))}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="最低价"
            />
            <span className="text-gray-400">-</span>
            <input
              type="number"
              value={localPriceRange[1]}
              onChange={(e) => handlePriceRangeChange(1, Number(e.target.value))}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="最高价"
            />
          </div>
          <div className="relative">
            <input
              type="range"
              min="0"
              max="10000"
              value={localPriceRange[0]}
              onChange={(e) => handlePriceRangeChange(0, Number(e.target.value))}
              className="absolute w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <input
              type="range"
              min="0"
              max="10000"
              value={localPriceRange[1]}
              onChange={(e) => handlePriceRangeChange(1, Number(e.target.value))}
              className="absolute w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 评分筛选 */}
      <div>
        <h4 className="font-medium text-gray-900 mb-3">最低评分</h4>
        <div className="space-y-2">
          {[4, 3, 2, 1].map(rating => (
            <label key={rating} className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="rating"
                checked={filters.minRating === rating}
                onChange={() => onFiltersChange({ ...filters, minRating: rating })}
                className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
              />
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`w-4 h-4 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
                <span className="text-sm text-gray-600">及以上</span>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* 品牌筛选 */}
      <div>
        <h4 className="font-medium text-gray-900 mb-3">品牌</h4>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {brands.map(brand => (
            <label key={brand} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.brands.includes(brand)}
                onChange={() => handleBrandToggle(brand)}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-700">{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 其他筛选选项 */}
      <div>
        <h4 className="font-medium text-gray-900 mb-3">其他选项</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.inStock}
              onChange={(e) => onFiltersChange({ ...filters, inStock: e.target.checked })}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-700">仅显示有库存</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.onSale}
              onChange={(e) => onFiltersChange({ ...filters, onSale: e.target.checked })}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-700">仅显示打折商品</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.featured}
              onChange={(e) => onFiltersChange({ ...filters, featured: e.target.checked })}
              className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-700">仅显示推荐商品</span>
          </label>
        </div>
      </div>

      {/* 应用筛选按钮 */}
      <div className="pt-4 border-t border-gray-200">
        <button
          onClick={onToggle}
          className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
        >
          应用筛选
        </button>
      </div>
    </div>
  );
} 