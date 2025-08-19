'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ToastContainer, toast } from 'react-toastify';
import { useLanguage } from '../contexts/LanguageContext';
import CouponSystem from '../components/CouponSystem';
import 'react-toastify/dist/ReactToastify.css';
import { getProducts } from '../utils/api';

export default function CartPage() {
  const [cart, setCart] = useState<any[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [shippingFee, setShippingFee] = useState(0);
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState('');
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    const updateCart = async () => {
      const cartData = JSON.parse(localStorage.getItem('cart') || '[]');
      // 同步图片：以 products.ts 的最新图片为准
      try {
        const { products } = await import('../data/products');
        const merged = cartData.map((it: any) => {
          const latest = products.find(p => p.id === it.id);
          if (latest && latest.images && latest.images.length > 0) {
            return { ...it, images: latest.images };
          }
          return it;
        });
        // 同步库存：以后端为准（按名称合并，避免id不一致）
        try {
          const res: any = await getProducts();
          const list = Array.isArray(res.data?.products) ? res.data.products : res.data || res;
          const nameKey = (s: string) => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();
          const stockMap = new Map((list || []).map((p: any) => [nameKey(p.name), Number(p.stock) || 0]));
          const mergedWithStock = merged.map((it: any) => {
            const key = nameKey(it.name);
            if (stockMap.has(key)) {
              return { ...it, stock: stockMap.get(key) };
            }
            return it;
          });
          setCart(mergedWithStock);
          localStorage.setItem('cart', JSON.stringify(mergedWithStock));
        } catch {
          setCart(merged);
          localStorage.setItem('cart', JSON.stringify(merged));
        }
      } catch {
        setCart(cartData);
      }
    };
    
    const checkUser = () => {
      const currentUser = localStorage.getItem('currentUser');
      if (!currentUser) {
        setCart([]);
        localStorage.setItem('cart', '[]');
      }
    };

    // 初始加载
    updateCart(); 
    checkUser();

    // 监听storage事件（跨标签页同步）
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'cart') {
        updateCart();
      }
      if (e.key === 'currentUser') {
        checkUser();
      }
    };

    // 监听自定义购物车事件（同页面内）
    const handleCartChange = () => {
      updateCart();
    };

    // 监听页面可见性变化
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        updateCart();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('cartStateChanged', handleCartChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('cartStateChanged', handleCartChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const sum = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
    setSubtotal(sum);
    

    const shipping = sum >= 100 ? 0 : 10;
    setShippingFee(shipping);
    

    const finalTotal = sum + shipping - couponDiscount;
    setTotal(Math.max(0, finalTotal));
  }, [cart, couponDiscount]);

  const handleQuantityChange = (index: number, qty: number) => {
    if (qty < 1) return;
    const newCart = [...cart];
    newCart[index].quantity = qty;
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    
    // 触发购物车更新事件
    window.dispatchEvent(new CustomEvent('cartStateChanged'));
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'cart',
      newValue: JSON.stringify(newCart),
    }));
  };

  const handleRemove = (index: number) => {
    const newCart = cart.filter((_, i) => i !== index);
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    
    // 触发购物车更新事件
    window.dispatchEvent(new CustomEvent('cartStateChanged'));
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'cart',
      newValue: JSON.stringify(newCart),
    }));
  };

  const handleCouponApplied = (discount: number, couponCode: string) => {
    setCouponDiscount(discount);
    setAppliedCoupon(couponCode);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      setMessage('Please login to checkout.');
      toast.error('Please login to checkout.');
      setTimeout(() => setMessage(''), 1500);
      router.push('/login');
      return;
    }
    
    // 跳转到结账页面
    router.push('/checkout');
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">{t('cart.title')}</h1>
      {message && (
        <div className="mb-6 text-center text-green-700 bg-green-100 rounded p-2 font-medium shadow">{message}</div>
      )}
      {cart.length === 0 ? (
        <div className="text-center text-gray-500">{t('cart.empty')}<br />
          <Link href="/products" className="text-indigo-600 hover:underline">{t('cart.startShopping')}</Link>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 购物车商品列表 */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">{t('cart.title')}</h2>
              <div className="space-y-4">
                {cart.map((item, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        {item.images && item.images.length > 0 ? (
                          <img 
                            src={item.images[0]} 
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                          </div>
                        )}
                      </div>
                      
                      {/* 产品信息 */}
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-500">{item.category}</p>
                        <p className="text-lg font-semibold text-indigo-600">RM{item.price}</p>
                      </div>
                      
                      {/* 数量控制 */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleQuantityChange(idx, Math.max(1, item.quantity - 1))}
                          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition"
                        >
                          -
                        </button>
                        <span className="w-12 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(idx, item.quantity + 1)}
                          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition"
                        >
                          +
                        </button>
                      </div>
                      
                      {/* 小计 */}
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">RM{(item.price * item.quantity).toFixed(2)}</p>
                        <button
                          onClick={() => handleRemove(idx)}
                          className="text-red-500 hover:text-red-700 text-sm mt-1 transition"
                        >
                          {t('cart.remove')}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* 订单摘要和优惠券 */}
          <div className="space-y-6">
            {/* 优惠券系统 */}
            <CouponSystem 
              totalAmount={subtotal}
              onCouponApplied={handleCouponApplied}
              appliedCoupon={appliedCoupon}
            />
            
            {/* 订单摘要 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('cart.orderSummary')}</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">{t('cart.subtotal')} ({cart.length} items)</span>
                  <span className="font-medium">RM{subtotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">{t('cart.shippingFee')}</span>
                  <span className="font-medium">
                    {shippingFee === 0 ? (
                      <span className="text-green-600">{t('cart.freeShipping')}</span>
                    ) : (
                      `RM${shippingFee.toFixed(2)}`
                    )}
                  </span>
                </div>
                
                {subtotal < 100 && subtotal > 0 && (
                  <div className="text-sm text-gray-500">
                    {t('cart.freeShippingTip')} RM{(100 - subtotal).toFixed(2)} {t('cart.freeShippingTip2')}
                  </div>
                )}
                
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>{t('cart.couponDiscount')} ({appliedCoupon})</span>
                    <span>-RM{couponDiscount.toFixed(2)}</span>
                  </div>
                )}
                
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">{t('cart.totalAmount')}</span>
                    <span className="text-lg font-bold text-indigo-600">RM{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              
              <button
                className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-medium mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleCheckout}
                disabled={cart.length === 0}
              >
                {t('cart.checkout')}
              </button>
              
              <Link 
                href="/products"
                className="block text-center text-indigo-600 hover:text-indigo-800 transition mt-4"
              >
                {t('cart.continueShopping')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 