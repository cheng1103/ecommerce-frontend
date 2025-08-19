'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { addToCart, addToWishlist, removeFromWishlist, isInWishlist } from '../utils/cart';
import { useLanguage } from '../contexts/LanguageContext';
import { getProductDescription } from '../utils/productUtils';
import { toast } from 'react-toastify';

interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string | { zh: string; en: string };
  stock: number;
  discount?: number;
  featured?: boolean;
  brand?: string;
  images?: string[];
}

interface ProductCardProps {
  product: Product;
  className?: string;
  showCategory?: boolean;
  showDescription?: boolean;
}

export default function ProductCard({ 
  product, 
  className = '', 
  showCategory = true, 
  showDescription = true 
}: ProductCardProps) {
  const [inWishlist, setInWishlist] = useState(false);
  const { language, t } = useLanguage();

  useEffect(() => {
    setInWishlist(isInWishlist(product.id));
  }, [product.id]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      toast.error(t('product.loginRequired'));
      return;
    }
    
    if (product.stock === 0) {
      toast.error(t('product.outOfStock'));
      return;
    }
    
    addToCart(product);
          toast.success(t('product.addedToCart', { name: product.name }));
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      toast.error(t('product.loginRequired'));
      return;
    }

    if (inWishlist) {
      removeFromWishlist(product.id);
      setInWishlist(false);
      toast.success(t('product.removedFromWishlist'));
    } else {
      const success = addToWishlist(product);
      if (success) {
        setInWishlist(true);
        toast.success(t('product.addedToWishlist'));
      }
    }
  };

  const finalPrice = product.discount ? Math.round(product.price * product.discount) : product.price;
  // 统一图片优先级：若有本地已校对 images 优先；否则再回退到后端 imageUrl
  const images = (product as any).images && (product as any).images.length > 0
    ? (product as any).images
    : ((product as any).imageUrl ? [(product as any).imageUrl] : []);

  return (
    <div className={`bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 overflow-hidden group ${className}`}>
      <Link href={`/products/${product.id}`} className="block">
        <div className="p-6">
          {/* 标签和愿望清单按钮区域 */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex gap-2 flex-wrap">
              {product.featured && (
                <span className="inline-block bg-indigo-100 text-indigo-800 text-xs font-medium px-2 py-1 rounded-full">
                  {t('product.featured')}
                </span>
              )}
              {product.discount && (
                <span className="inline-block bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                  {Math.round((1 - product.discount) * 100)}% {t('product.off')}
                </span>
              )}
            </div>
            
            {/* 愿望清单按钮 */}
            <button
              onClick={handleWishlistToggle}
              className="p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
              title={inWishlist ? t('product.removeFromWishlist') : t('product.addToWishlist')}
            >
              <svg className="w-5 h-5" fill={inWishlist ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          </div>

          {/* 产品图片 */}
          <div className="w-full h-48 bg-gray-100 rounded-lg overflow-hidden mb-4 group-hover:bg-gray-200 transition">
            {images && images.length > 0 ? (
              <Image
                src={images[0]}
                alt={product.name}
                width={300}
                height={200}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg className="w-16 h-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>
          
          {/* 产品信息 */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900 text-lg group-hover:text-indigo-600 transition-colors line-clamp-2">
              {product.name}
            </h3>
            
            {showCategory && (
              <p className="text-sm text-gray-500">{t(`category.${product.category}`)}</p>
            )}
            
            {showDescription && (
              <p className="text-gray-600 text-sm line-clamp-2">
                {getProductDescription(product.description, language)}
              </p>
            )}
            
            {/* 价格区域 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {product.discount ? (
                  <>
                    <span className="text-xl font-bold text-indigo-600">
                      RM{finalPrice}
                    </span>
                    <span className="text-sm text-gray-400 line-through">
                      RM{product.price}
                    </span>
                  </>
                ) : (
                  <span className="text-xl font-bold text-indigo-600">
                    RM{product.price}
                  </span>
                )}
              </div>
              
              {/* 库存状态 */}
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                product.stock > 10 
                  ? 'bg-green-100 text-green-800' 
                  : product.stock > 0 
                    ? 'bg-yellow-100 text-yellow-800' 
                    : 'bg-red-100 text-red-800'
              }`}>
                {product.stock > 0 ? 
                  (language === 'zh' ? `${product.stock} 件库存` : `${product.stock} in stock`) : 
                  t('product.outOfStock')
                }
              </span>
            </div>
          </div>
        </div>
      </Link>
      
      {/* 操作按钮区域 */}
      <div className="px-6 pb-6">
        <div className="flex gap-3">
          <Link 
            href={`/products/${product.id}`}
            className="flex-1 text-center bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 transition font-medium"
          >
            {t('product.viewDetails')}
          </Link>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-indigo-600"
          >
            {product.stock === 0 ? t('product.outOfStock') : t('product.addToCart')}
          </button>
        </div>
      </div>
    </div>
  );
} 