'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}

interface CouponSystemProps {
  totalAmount: number;
  onCouponApplied: (discount: number, couponCode: string) => void;
  appliedCoupon?: string;
}

export default function CouponSystem({ totalAmount, onCouponApplied, appliedCoupon }: CouponSystemProps) {
  const [couponCode, setCouponCode] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);
  const [appliedDiscount, setAppliedDiscount] = useState(0);

  useEffect(() => {
    // 初始化一些示例优惠券
    const defaultCoupons: Coupon[] = [
      {
        id: '1',
        code: 'WELCOME10',
        description: 'Welcome discount - 10% off',
        discountType: 'percentage',
        discountValue: 10,
        minOrderAmount: 100,
        maxDiscount: 50,
        expiryDate: '2026-12-31',
        usageLimit: 100,
        usedCount: 0,
        isActive: true,
      },
      {
        id: '2',
        code: 'SAVE20',
        description: 'Fixed RM20 off',
        discountType: 'fixed',
        discountValue: 20,
        minOrderAmount: 80,
        expiryDate: '2026-12-31',
        usageLimit: 50,
        usedCount: 0,
        isActive: true,
      },
      {
        id: '3',
        code: 'BIGORDER',
        description: '15% off for orders above RM300',
        discountType: 'percentage',
        discountValue: 15,
        minOrderAmount: 300,
        maxDiscount: 100,
        expiryDate: '2026-12-31',
        usageLimit: 30,
        usedCount: 0,
        isActive: true,
      },
    ];

    const savedCoupons = localStorage.getItem('coupons');
    if (!savedCoupons) {
      localStorage.setItem('coupons', JSON.stringify(defaultCoupons));
      setAvailableCoupons(defaultCoupons);
    } else {
      setAvailableCoupons(JSON.parse(savedCoupons));
    }
  }, []);

  const validateCoupon = (code: string): { isValid: boolean; coupon?: Coupon; error?: string } => {
    const coupon = availableCoupons.find(c => c.code.toLowerCase() === code.toLowerCase());
    
    if (!coupon) {
      return { isValid: false, error: 'Invalid coupon code' };
    }

    if (!coupon.isActive) {
      return { isValid: false, error: 'This coupon is no longer active' };
    }

    if (new Date(coupon.expiryDate) < new Date()) {
      return { isValid: false, error: 'This coupon has expired' };
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      return { isValid: false, error: 'This coupon has reached its usage limit' };
    }

    if (totalAmount < coupon.minOrderAmount) {
      return { isValid: false, error: `Minimum order amount is RM${coupon.minOrderAmount}` };
    }

    return { isValid: true, coupon };
  };

  const calculateDiscount = (coupon: Coupon): number => {
    if (coupon.discountType === 'percentage') {
      const discount = (totalAmount * coupon.discountValue) / 100;
      return coupon.maxDiscount ? Math.min(discount, coupon.maxDiscount) : discount;
    } else {
      return Math.min(coupon.discountValue, totalAmount);
    }
  };

  const persistCoupons = (coupons: Coupon[]) => {
    setAvailableCoupons(coupons);
    try { localStorage.setItem('coupons', JSON.stringify(coupons)); } catch {}
  };

  const applyCoupon = () => {
    if (!couponCode.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }

    const validation = validateCoupon(couponCode);
    if (!validation.isValid) {
      toast.error(validation.error);
      return;
    }

    const discount = calculateDiscount(validation.coupon!);
    setAppliedDiscount(discount);
    onCouponApplied(discount, couponCode);
    // 增加使用计数并持久化（移除时会回滚）
    const updated = availableCoupons.map(c =>
      c.code.toLowerCase() === validation.coupon!.code.toLowerCase()
        ? { ...c, usedCount: Math.min(c.usedCount + 1, c.usageLimit) }
        : c
    );
    persistCoupons(updated);
    toast.success(`Coupon applied! You saved RM${discount.toFixed(2)}`);
  };

  const removeCoupon = () => {
    setCouponCode('');
    setAppliedDiscount(0);
    onCouponApplied(0, '');
    // 回滚使用计数
    const updated = availableCoupons.map(c =>
      c.code.toLowerCase() === (appliedCoupon || '').toLowerCase()
        ? { ...c, usedCount: Math.max(0, c.usedCount - 1) }
        : c
    );
    persistCoupons(updated);
    toast.info('Coupon removed');
  };

  const getEligibleCoupons = () => {
    return availableCoupons.filter(coupon => 
      coupon.isActive && 
      new Date(coupon.expiryDate) >= new Date() &&
      coupon.usedCount < coupon.usageLimit &&
      totalAmount >= coupon.minOrderAmount
    );
  };

  const applyBestCoupon = () => {
    const eligible = getEligibleCoupons();
    if (eligible.length === 0) {
      toast.info('No coupons available for your current order');
      return;
    }
    const best = eligible
      .map(c => ({ c, save: calculateDiscount(c) }))
      .sort((a, b) => b.save - a.save)[0];
    setCouponCode(best.c.code);
    const prevApplied = appliedCoupon; // 保护
    if (!prevApplied) applyCoupon();
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Coupons & Discounts</h3>
      
      {/* 优惠券输入 */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={couponCode}
          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
          placeholder="Enter coupon code"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          disabled={!!appliedCoupon}
        />
        {appliedCoupon ? (
          <button
            onClick={removeCoupon}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
          >
            Remove
          </button>
        ) : (
          <>
            <button
              onClick={applyCoupon}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              Apply
            </button>
            <button
              onClick={applyBestCoupon}
              className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-200 transition"
            >
              Best for me
            </button>
          </>
        )}
      </div>

      {/* 应用的优惠券 */}
      {appliedCoupon && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="font-medium text-green-800">Coupon Applied: {appliedCoupon}</p>
              <p className="text-sm text-green-600">You saved RM{appliedDiscount.toFixed(2)}</p>
            </div>
            <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>
      )}

      {/* 可用优惠券列表 */}
      {!appliedCoupon && (
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Available Coupons:</h4>
          <div className="space-y-2">
            {getEligibleCoupons().map(coupon => (
              <div key={coupon.id} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2 py-1 rounded">
                        {coupon.code}
                      </span>
                      <span className="text-sm text-gray-500">
                        Min: RM{coupon.minOrderAmount}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{coupon.description}</p>
                    <p className="text-xs text-green-700 mt-1">Save up to RM{calculateDiscount(coupon).toFixed(2)} for current order</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Expires: {new Date(coupon.expiryDate).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setCouponCode(coupon.code);
                      applyCoupon();
                    }}
                    className="text-indigo-600 text-sm font-medium hover:text-indigo-800 transition"
                  >
                    Use
                  </button>
                </div>
              </div>
            ))}
            {getEligibleCoupons().length === 0 && (
              <p className="text-gray-500 text-sm text-center py-4">
                No coupons available for your current order
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
} 