'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import PayPalPayment from '../components/PayPalPayment';
import AddressForm from '../components/AddressForm';
import { toast, ToastContainer } from 'react-toastify';
import { useLanguage } from '../contexts/LanguageContext';
import { createOrder, saveOrder } from '../utils/orderManager';
import { User, Address, CartItem as CartItemType } from '../types';
import 'react-toastify/dist/ReactToastify.css';

// 使用导入的CartItem类型，这里只需要本地接口
interface LocalCartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  images?: string[];
}

interface CheckoutAddress {
  fullName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

export default function CheckoutPage() {
  const [cart, setCart] = useState<LocalCartItem[]>([]);
  const [shippingAddress, setShippingAddress] = useState<CheckoutAddress | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [paymentStep, setPaymentStep] = useState<'address' | 'payment'>('address');
  const [user, setUser] = useState<User | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const router = useRouter();
  const { t } = useLanguage();

  const paypalOptions = {
    clientId: "AcGq8pAzOyj3V1xAa0yYe1qDz6LiEHXXXp1OXSjIABY9wJfXDpLEk4J8z6jjK1N2F5X3Y1A3hJp8z9_",
    currency: "MYR",
    intent: "capture"
  };

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      toast.error(t('checkout.pleaseLogin'));
      router.push('/login');
      return;
    }

    const userData = JSON.parse(currentUser);
    setUser(userData);
    
    // 加载用户保存的地址
    const userAddresses = JSON.parse(localStorage.getItem(`addresses_${userData.email}`) || '[]');
    setSavedAddresses(userAddresses);
    
    // 自动选择默认地址
    const defaultAddress = userAddresses.find((addr: Address) => addr.isDefault);
    if (defaultAddress) {
      setSelectedAddressId(defaultAddress.id);
      // 转换为checkout地址格式
      const checkoutAddress: CheckoutAddress = {
        fullName: defaultAddress.name,
        address: defaultAddress.address.split(',')[0] || defaultAddress.address,
        city: defaultAddress.city,
        state: '', // 从地址字符串中提取或设为空
        zipCode: defaultAddress.postalCode,
        country: 'Malaysia', // 默认国家
        phone: defaultAddress.phone,
      };
      setShippingAddress(checkoutAddress);
      setPaymentStep('payment'); // 如果有默认地址，直接跳到支付步骤
    }
    
    const cartData = JSON.parse(localStorage.getItem('cart') || '[]');
    if (cartData.length === 0) {
      toast.error(t('checkout.cartEmpty'));
      router.push('/cart');
      return;
    }
    
    setCart(cartData);
  }, [router, t]);

  const calculateTotal = () => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    // 与购物车保持一致：满 RM100 包邮，否则 RM10
    const shipping = subtotal >= 100 ? 0 : 10;
    const tax = subtotal * 0.1; // 如需一致去掉税费，可将此行设为 0
    return {
      subtotal: subtotal.toFixed(2),
      shipping: shipping.toFixed(2),
      tax: tax.toFixed(2),
      total: (subtotal + shipping + tax).toFixed(2)
    };
  };

  const totals = calculateTotal();

  const handleAddressSubmit = (address: any) => {
    setShippingAddress(address);
    setShowAddressForm(false);
    setPaymentStep('payment');
    toast.success(t('checkout.addressSaved'));
  };

  const handleSelectSavedAddress = (addressId: string) => {
    const selectedAddress = savedAddresses.find(addr => addr.id === addressId);
    if (selectedAddress) {
      setSelectedAddressId(addressId);
      // 转换为checkout地址格式
      const checkoutAddress: CheckoutAddress = {
        fullName: selectedAddress.name,
        address: selectedAddress.address.split(',')[0] || selectedAddress.address,
        city: selectedAddress.city,
        state: '', // 可以从完整地址中解析
        zipCode: selectedAddress.postalCode,
        country: 'Malaysia',
        phone: selectedAddress.phone,
      };
      setShippingAddress(checkoutAddress);
      setPaymentStep('payment');
      toast.success(t('checkout.addressSelected'));
    }
  };

  const handlePaymentSuccess = (details: any) => {
    if (!user || !shippingAddress) {
      toast.error('缺少用户或地址信息');
      return;
    }

    try {
      // 转换地址格式
      const addressData: Address = {
        id: Date.now().toString(),
        name: shippingAddress.fullName,
        phone: shippingAddress.phone,
        address: `${shippingAddress.address}, ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zipCode}, ${shippingAddress.country}`,
        city: shippingAddress.city,
        postalCode: shippingAddress.zipCode,
        isDefault: false
      };

      // 转换购物车商品格式
      const orderItems: CartItemType[] = cart.map(item => ({
        ...item,
        category: 'Electronics', // 默认分类
        description: '',
        stock: 100,
        addedAt: new Date().toISOString()
      }));

      // 创建订单
      const newOrder = createOrder(
        user.email,
        orderItems,
        addressData,
        'PayPal',
        parseFloat(totals.subtotal),
        parseFloat(totals.shipping),
        0, // 优惠券折扣
        `PayPal付款ID: ${details.id}`
      );

      // 保存订单
      const success = saveOrder(newOrder);
      
      if (success) {
        // 清空购物车
        localStorage.setItem('cart', '[]');
        
        // 触发购物车更新事件
        window.dispatchEvent(new CustomEvent('cartStateChanged'));
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'cart',
          newValue: '[]',
        }));
        
        toast.success(`订单 ${newOrder.orderNumber} 创建成功！`);
        
        setTimeout(() => {
          router.push(`/orders/${newOrder.id}`);
        }, 2000);
      } else {
        throw new Error('保存订单失败');
      }
    } catch (error) {
      console.error('处理支付成功时出错:', error);
      toast.error('创建订单时出现错误，请联系客服');
    }
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{t('checkout.title')}</h1>
          <p className="text-gray-600 mt-2">{t('checkout.completePurchase')}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">{t('checkout.orderSummary')}</h2>
            
            <div className="space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center space-x-4 border-b pb-4">
                  {item.images && item.images[0] && (
                    <img 
                      src={item.images[0]} 
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                  )}
                  <div className="flex-1">
                    <h3 className="font-medium">{item.name}</h3>
                    <p className="text-gray-600">{t('checkout.quantity')}: {item.quantity}</p>
                    <p className="font-semibold">RM{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 mt-4 space-y-2">
              <div className="flex justify-between">
                <span>{t('checkout.subtotal')}:</span>
                <span>RM{totals.subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>{t('checkout.shipping')}:</span>
                <span>RM{totals.shipping}</span>
              </div>
              <div className="flex justify-between">
                <span>{t('checkout.tax')}:</span>
                <span>RM{totals.tax}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>{t('checkout.total')}:</span>
                <span>RM{totals.total}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            {paymentStep === 'address' ? (
              <div>
                <h2 className="text-xl font-semibold mb-4">{t('checkout.shippingAddress')}</h2>
                
                {/* 显示已保存的地址 */}
                {savedAddresses.length > 0 && !showAddressForm && (
                  <div className="mb-6">
                    <h3 className="text-md font-medium mb-3">{t('checkout.selectSavedAddress')}</h3>
                    <div className="space-y-3">
                      {savedAddresses.map((address) => (
                        <div 
                          key={address.id}
                          className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                            selectedAddressId === address.id 
                              ? 'border-indigo-500 bg-indigo-50' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => handleSelectSavedAddress(address.id)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <p className="font-medium">{address.name}</p>
                                {address.isDefault && (
                                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                                    {t('checkout.defaultAddress')}
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-600 text-sm">{address.phone}</p>
                              <p className="text-gray-600 text-sm">
                                {address.address}, {address.city} {address.postalCode}
                              </p>
                            </div>
                            <div className="ml-4">
                              <input
                                type="radio"
                                name="selectedAddress"
                                checked={selectedAddressId === address.id}
                                onChange={() => handleSelectSavedAddress(address.id)}
                                className="text-indigo-600"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t">
                      <button
                        onClick={() => setShowAddressForm(true)}
                        className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition"
                      >
                        {t('checkout.addNewAddress')}
                      </button>
                    </div>
                  </div>
                )}
                
                {/* 当前选择的地址 */}
                {shippingAddress && !showAddressForm && (
                  <div className="bg-gray-50 p-4 rounded-lg mb-4">
                    <h3 className="font-medium mb-2">{t('checkout.selectedAddress')}</h3>
                    <p className="font-medium">{shippingAddress.fullName}</p>
                    <p>{shippingAddress.address}</p>
                    <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode}</p>
                    <p>{shippingAddress.country}</p>
                    <p>{shippingAddress.phone}</p>
                    <button 
                      onClick={() => setShowAddressForm(true)}
                      className="text-indigo-600 hover:text-indigo-800 mt-2"
                    >
                      {t('checkout.changeAddress')}
                    </button>
                  </div>
                )}

                {/* 如果没有保存的地址，显示添加地址按钮 */}
                {savedAddresses.length === 0 && !shippingAddress && !showAddressForm && (
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition"
                  >
                    {t('checkout.addShippingAddress')}
                  </button>
                )}

                {/* 继续到支付按钮 */}
                {shippingAddress && !showAddressForm && (
                  <button
                    onClick={() => setPaymentStep('payment')}
                    className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition mt-4"
                  >
                    {t('checkout.continueToPayment')}
                  </button>
                )}

                {/* 地址表单 */}
                {showAddressForm && (
                  <div className="mt-4">
                    <h3 className="font-medium mb-3">{t('checkout.enterNewAddress')}</h3>
                    <AddressForm 
                      onSubmit={handleAddressSubmit}
                    />
                    <button
                      onClick={() => setShowAddressForm(false)}
                      className="mt-2 w-full bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
                    >
                      {t('common.cancel')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Payment</h2>
                  <button
                    onClick={() => setPaymentStep('address')}
                    className="text-indigo-600 hover:text-indigo-800"
                  >
                    ← Back to Address
                  </button>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    Total Amount: <span className="font-bold text-lg">RM{totals.total}</span>
                  </p>
                </div>

                <PayPalScriptProvider options={paypalOptions}>
                  <PayPalPayment
                    amount={totals.total}
                    currency="MYR"
                    onSuccess={handlePaymentSuccess}
                    onError={(error) => {
                      console.error('Payment error:', error);
                      toast.error('Payment failed. Please try again.');
                    }}
                    onCancel={() => {
                      toast.info('Payment cancelled.');
                    }}
                  />
                </PayPalScriptProvider>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <ToastContainer />
    </div>
  );
} 