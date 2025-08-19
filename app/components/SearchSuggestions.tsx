'use client';

import React, { useState, useEffect, useRef } from 'react';
import { products } from '../data/products';

interface SearchSuggestionsProps {
  query: string;
  onSuggestionSelect: (suggestion: string) => void;
  onClose: () => void;
  isVisible: boolean;
}

export default function SearchSuggestions({
  query,
  onSuggestionSelect,
  onClose,
  isVisible
}: SearchSuggestionsProps) {
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const suggestionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 加载搜索历史
    const history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
    setSearchHistory(history.slice(0, 5)); // 只显示最近5个
  }, []);

  useEffect(() => {
    // 点击外部关闭建议
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isVisible, onClose]);

  // 热门搜索关键词
  const popularSearches = [
    'iPhone', 'Samsung', 'MacBook', 'iPad', 'AirPods', 
    'PlayStation', 'Xbox', 'Canon', 'Sony', 'Apple Watch'
  ];

  // 自动补全建议
  const getAutocompleteSuggestions = () => {
    if (!query.trim()) return [];
    
    const suggestions = new Set<string>();
    
    // 从产品名称中获取建议
    products.forEach(product => {
      if (product.name.toLowerCase().includes(query.toLowerCase())) {
        suggestions.add(product.name);
      }
      if (product.category.toLowerCase().includes(query.toLowerCase())) {
        suggestions.add(product.category);
      }
    });

    // 从产品描述中获取关键词
    products.forEach(product => {
      // 处理多语言描述
      let descriptionText = '';
      if (typeof product.description === 'object') {
        descriptionText = product.description.zh + ' ' + product.description.en;
      } else {
        descriptionText = product.description;
      }
      
      const words = descriptionText.toLowerCase().split(' ');
      words.forEach(word => {
        if (word.includes(query.toLowerCase()) && word.length > 2) {
          suggestions.add(word);
        }
      });
    });

    return Array.from(suggestions).slice(0, 8);
  };

  const autocompleteSuggestions = getAutocompleteSuggestions();

  const handleSuggestionClick = (suggestion: string) => {
    // 保存到搜索历史
    const newHistory = [suggestion, ...searchHistory.filter(h => h !== suggestion)].slice(0, 10);
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));
    setSearchHistory(newHistory.slice(0, 5));
    
    onSuggestionSelect(suggestion);
    onClose();
  };

  const clearSearchHistory = () => {
    localStorage.removeItem('searchHistory');
    setSearchHistory([]);
  };

  if (!isVisible) return null;

  return (
    <div
      ref={suggestionRef}
      className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto"
    >
      {/* 自动补全建议 */}
      {query && autocompleteSuggestions.length > 0 && (
        <div className="p-3 border-b border-gray-100">
          <h4 className="text-xs font-medium text-gray-500 mb-2">搜索建议</h4>
          <div className="space-y-1">
            {autocompleteSuggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left px-3 py-2 hover:bg-gray-50 rounded-md flex items-center gap-3 group"
              >
                <svg className="w-4 h-4 text-gray-400 group-hover:text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span className="text-sm text-gray-700 group-hover:text-gray-900">
                  {suggestion}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 搜索历史 */}
      {!query && searchHistory.length > 0 && (
        <div className="p-3 border-b border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-medium text-gray-500">搜索历史</h4>
            <button
              onClick={clearSearchHistory}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              清除
            </button>
          </div>
          <div className="space-y-1">
            {searchHistory.map((item, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(item)}
                className="w-full text-left px-3 py-2 hover:bg-gray-50 rounded-md flex items-center gap-3 group"
              >
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm text-gray-700 group-hover:text-gray-900">
                  {item}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 热门搜索 */}
      {!query && (
        <div className="p-3">
          <h4 className="text-xs font-medium text-gray-500 mb-2">热门搜索</h4>
          <div className="flex flex-wrap gap-2">
            {popularSearches.map((item, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(item)}
                className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full hover:bg-gray-200 transition-colors"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 无结果提示 */}
      {query && autocompleteSuggestions.length === 0 && (
        <div className="p-6 text-center">
          <svg className="w-12 h-12 text-gray-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p className="text-sm text-gray-500">未找到相关搜索建议</p>
        </div>
      )}
    </div>
  );
} 