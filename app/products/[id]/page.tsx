'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { addToCart, addToWishlist, removeFromWishlist, isInWishlist } from '../../utils/cart';
import { addToViewHistory } from '../../utils/history';
import ProductReviews from '../../components/ProductReviews';
import ProductImageGallery from '../../components/ProductImageGallery';
import { useLanguage } from '../../contexts/LanguageContext';
import { ToastContainer, toast } from 'react-toastify';
import { getProduct } from '../../utils/api';
import { products as staticProducts } from '../../data/products';
import 'react-toastify/dist/ReactToastify.css';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { language, t } = useLanguage();
  const [product, setProduct] = useState<any | null>(null);
  const [message, setMessage] = useState('');
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    getProduct(params.id as any)
      .then((res: any) => {
        const p = res.data?.product || res.data || res;
        if (p) {
          // 与本地静态数据合并，优先使用已校对的本地图片
          const byId = staticProducts.find(x => String(x.id) === String(p.id));
          const nameKey = (s: string) => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
          const byName = staticProducts.find(x => nameKey(x.name) === nameKey(p.name));
          const local = byId || byName;
          const merged = local ? { ...local, ...p, images: (local.images && local.images.length > 0) ? local.images : (p.images || (p.imageUrl ? [p.imageUrl] : [])) } : p;
          setProduct(merged);
          setInWishlist(isInWishlist(merged.id));
          addToViewHistory(merged);
        } else {
          const fallback = staticProducts.find(x => String(x.id) === String(params.id));
          setProduct(fallback || null);
        }
      })
      .catch(() => {
        const fallback = staticProducts.find(x => String(x.id) === String(params.id));
        setProduct(fallback || null);
      });
  }, [params?.id]);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">{t('products.noProducts')}</h2>
          <button onClick={() => router.back()} className="text-indigo-600 hover:underline">{t('common.back')}</button>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      toast.error(t('product.loginRequired'));
      return;
    }
    if (product) {
      addToCart(product);
      toast.success(t('product.addedToCart', { name: product.name }));
    }
  };

  const handleWishlistToggle = () => {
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

  // 获取当前语言的产品描述
  const getProductDescription = () => {
    if (!product) return '';
    if (typeof product.description === 'object') {
      return product.description[language] || product.description.zh;
    }
    return product.description; // 兼容老格式
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* 产品图片画廊 */}
              <div>
                <ProductImageGallery 
                  productId={product.id}
                  productName={product.name}
                  images={(product as any).images || (product.imageUrl ? [product.imageUrl] : [])}
                />
              </div>

              {/* 产品信息 */}
              <div className="flex flex-col justify-between">
                <div>
                  {/* 标签 */}
                  <div className="flex gap-2 mb-4">
                    {product.featured && (
                      <span className="inline-block bg-indigo-100 text-indigo-800 text-xs font-medium px-3 py-1 rounded-full">
                        {t('product.featured')}
                      </span>
                    )}
                    {product.discount && (
                      <span className="inline-block bg-red-100 text-red-800 text-xs font-medium px-3 py-1 rounded-full">
                        {Math.round((1 - product.discount) * 100)}% {t('product.off')}
                      </span>
                    )}
                  </div>

                  <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
                  
                  {/* 价格 */}
                  <div className="flex items-center gap-3 mb-6">
                    {product.discount ? (
                      <>
                        <span className="text-3xl font-bold text-indigo-600">
                          RM{Math.round(product.price * product.discount)}
                        </span>
                        <span className="text-xl text-gray-400 line-through">
                          RM{product.price}
                        </span>
                        <span className="text-sm bg-red-100 text-red-800 px-2 py-1 rounded">
                          {language === 'zh' ? '省' : 'Save'} RM{product.price - Math.round(product.price * product.discount)}
                        </span>
                      </>
                    ) : (
                      <span className="text-3xl font-bold text-indigo-600">
                        RM{product.price}
                      </span>
                    )}
                  </div>

                  <p className="text-gray-700 mb-6 leading-relaxed">{getProductDescription()}</p>

                  {/* 产品详情 */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-500">{language === 'zh' ? '分类' : 'Category'}</p>
                      <p className="font-medium">{t(`category.${product.category}`)}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-500">{language === 'zh' ? '库存' : 'Stock'}</p>
                      <p className={`font-medium ${
                        product.stock > 10 ? 'text-green-600' :
                        product.stock > 0 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {product.stock > 0 ? 
                          (language === 'zh' ? `${product.stock} 件库存` : `${product.stock} available`) : 
                          (language === 'zh' ? '缺货' : 'Out of stock')
                        }
                      </p>
                    </div>
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <button
                      className="flex-1 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={handleAddToCart}
                      disabled={product.stock === 0}
                    >
                      {t('product.addToCart')}
                    </button>
                    <button
                      className={`px-6 py-3 rounded-lg border-2 transition font-medium ${
                        inWishlist
                          ? 'border-red-500 text-red-500 bg-red-50 hover:bg-red-100'
                          : 'border-gray-300 text-gray-700 hover:border-red-500 hover:text-red-500'
                      }`}
                      onClick={handleWishlistToggle}
                    >
                      <svg className="w-5 h-5" fill={inWishlist ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>
                  </div>
                  
                  <button
                    onClick={() => router.back()}
                    className="w-full bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition font-medium"
                  >
                    {t('common.back')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* 评价系统 */}
        <div className="mt-12">
          <ProductReviews productId={product.id} />
        </div>
      </div>
      <ToastContainer position="bottom-right" />
    </div>
  );
}