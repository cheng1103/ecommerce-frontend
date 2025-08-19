'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { addToCart, addToWishlist, isInWishlist } from '../utils/cart';
import { toast } from 'react-toastify';
import { products } from '../data/products';

interface ViewedProduct {
  id: string;
  name: string;
  price: number;
  category: string;
  viewedAt: string;
}

interface HistoryProductCardProps {
  product: ViewedProduct;
  onRemove: (productId: string) => void;
  className?: string;
}

export default function HistoryProductCard({ 
  product, 
  onRemove,
  className = "" 
}: HistoryProductCardProps) {
  // 从完整产品数据中获取详细信息
  const fullProduct = products.find(p => p.id === product.id);
  
  if (!fullProduct) {
    return null; // 如果找不到产品，不显示
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      toast.error('Please login to add to cart!');
      return;
    }
    
    if (fullProduct.stock === 0) {
      toast.error('Product is out of stock!');
      return;
    }
    
    addToCart(fullProduct);
    toast.success(`${fullProduct.name} added to cart!`);
  };

  const handleAddToWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      toast.error('Please login to add to wishlist!');
      return;
    }

    const success = addToWishlist(fullProduct);
    if (success) {
      setInWishlist(true);
      toast.success(`${fullProduct.name} added to wishlist!`);
    } else {
      toast.info('Product already in wishlist!');
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onRemove(product.id);
  };

  const finalPrice = fullProduct.discount ? Math.round(fullProduct.price * fullProduct.discount) : fullProduct.price;
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    setInWishlist(isInWishlist(fullProduct.id));
  }, [fullProduct.id]);

  return (
    <div className={`bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100 overflow-hidden group ${className}`}>
      <Link href={`/products/${product.id}`} className="block">
        <div className="p-6">
          {/* 标签和移除按钮区域 */}
          <div className="flex justify-between items-start mb-3">
                       <div className="flex gap-2 flex-wrap">
             {fullProduct.featured && (
               <span className="inline-block bg-indigo-100 text-indigo-800 text-xs font-medium px-2 py-1 rounded-full">
                 Featured
               </span>
             )}
             {fullProduct.discount && (
               <span className="inline-block bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                 {Math.round((1 - fullProduct.discount) * 100)}% OFF
               </span>
             )}
            </div>
            
            {/* 移除历史按钮 */}
            <button
              onClick={handleRemove}
              className="p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
              title="Remove from history"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* 产品图片 */}
          <div className="w-full h-48 bg-gray-100 rounded-lg overflow-hidden mb-4 group-hover:bg-gray-200 transition">
            {fullProduct.images && fullProduct.images.length > 0 ? (
              <img 
                src={fullProduct.images[0]} 
                alt={fullProduct.name}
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
            
            <p className="text-sm text-gray-500">{product.category}</p>
            
            {/* 价格和查看时间 */}
                         <div className="space-y-2">
               <div className="flex items-center gap-2">
                 {fullProduct.discount ? (
                   <>
                     <span className="text-xl font-bold text-indigo-600">
                       RM{finalPrice}
                     </span>
                     <span className="text-sm text-gray-400 line-through">
                       RM{fullProduct.price}
                     </span>
                   </>
                 ) : (
                   <span className="text-xl font-bold text-indigo-600">
                     RM{fullProduct.price}
                   </span>
                 )}
               </div>
              
              <p className="text-xs text-gray-400">
                Viewed {new Date(product.viewedAt).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </Link>
      
      {/* 操作按钮区域 */}
      <div className="px-6 pb-6">
        <div className="space-y-3">
          <Link 
            href={`/products/${product.id}`}
            className="block w-full text-center bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 transition font-medium"
          >
            View Again
          </Link>
          
          <div className="flex gap-3">
                       <button
             onClick={handleAddToCart}
             disabled={fullProduct.stock === 0}
             className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-indigo-600"
           >
             {fullProduct.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
           </button>
            
            <button
              onClick={handleAddToWishlist}
              className={`px-4 py-3 rounded-lg transition font-medium border ${
                inWishlist
                  ? 'border-red-300 bg-red-50 text-red-600 hover:bg-red-100'
                  : 'border-gray-300 text-gray-600 hover:border-red-500 hover:text-red-500'
              }`}
              title={inWishlist ? 'Already in wishlist' : 'Add to wishlist'}
            >
              <svg 
                className="w-5 h-5" 
                fill={inWishlist ? 'currentColor' : 'none'} 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth="2" 
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 