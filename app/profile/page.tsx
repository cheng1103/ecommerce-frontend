'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '../contexts/LanguageContext';
import { getWishlist } from '../utils/cart';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

interface Order {
  id: string;
  orderNumber: string;
  userEmail: string;
  items: any[];
  subtotal: number;
  shippingFee: number;
  couponDiscount: number;
  total: number;
  status: string;
  paymentStatus: string;
  trackingNumber: string;
  estimatedDelivery: string;
  createdAt: string;
}

interface Address {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
}

interface Wallet {
  balance: number;
  transactions: Array<{
    id: string;
    type: 'deposit' | 'withdrawal' | 'payment' | 'refund';
    amount: number;
    description: string;
    date: string;
  }>;
}

export default function ProfilePage() {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { t } = useLanguage();

  // 用户信息
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 订单数据
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderFilter, setOrderFilter] = useState('all');

  // 地址数据
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  // 钱包数据
  const [wallet, setWallet] = useState<Wallet>({ balance: 0, transactions: [] });

  // 愿望清单
  const [wishlist, setWishlist] = useState<any[]>([]);

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) {
      router.push('/login');
      return;
    }
    const userData = JSON.parse(currentUser);
    setUser(userData);
    loadUserData(userData.email);
  }, [router]);

  const loadUserData = (email: string) => {
    // 加载订单
    const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    const userOrders = allOrders.filter((order: Order) => order.userEmail === email);
    setOrders(userOrders);

    // 加载地址
    const userAddresses = JSON.parse(localStorage.getItem(`addresses_${email}`) || '[]');
    setAddresses(userAddresses);

    // 加载钱包
    const userWallet = JSON.parse(localStorage.getItem(`wallet_${email}`) || '{"balance": 1000, "transactions": []}');
    setWallet(userWallet);

    // 加载愿望清单
    const userWishlist = getWishlist();
    setWishlist(userWishlist);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (newPassword.length < 6) {
        toast.error(t('profile.passwordTooShort'));
        return;
      }

      if (newPassword !== confirmPassword) {
        toast.error(t('profile.passwordMismatch'));
        return;
      }

      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const userIndex = users.findIndex((u: any) => u.email === user?.email);
      
      if (userIndex === -1 || users[userIndex].password !== currentPassword) {
        toast.error(t('profile.wrongCurrentPassword'));
        return;
      }

      users[userIndex].password = newPassword;
      localStorage.setItem('users', JSON.stringify(users));
      
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      
      toast.success(t('profile.passwordChangeSuccess'));
    } catch (error) {
      toast.error(t('profile.passwordChangeFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const getOrdersByStatus = (status: string) => {
    if (status === 'all') return orders;
    return orders.filter(order => order.status.toLowerCase() === status.toLowerCase());
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAddAddress = (addressData: Omit<Address, 'id'>) => {
    const newAddress: Address = {
      ...addressData,
      id: Date.now().toString(),
    };
    
    const updatedAddresses = [...addresses, newAddress];
    setAddresses(updatedAddresses);
    localStorage.setItem(`addresses_${user?.email}`, JSON.stringify(updatedAddresses));
    setShowAddressForm(false);
    toast.success(t('profile.addressAddSuccess'));
  };

  const handleDeleteAddress = (addressId: string) => {
    const updatedAddresses = addresses.filter(addr => addr.id !== addressId);
    setAddresses(updatedAddresses);
    localStorage.setItem(`addresses_${user?.email}`, JSON.stringify(updatedAddresses));
    toast.success(t('profile.addressDeleteSuccess'));
  };

  const AddressForm = ({ onSubmit, initialData, onCancel }: any) => {
    const [formData, setFormData] = useState({
      name: initialData?.name || '',
      phone: initialData?.phone || '',
      address: initialData?.address || '',
      city: initialData?.city || '',
      postalCode: initialData?.postalCode || '',
      isDefault: initialData?.isDefault || false,
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder={t('profile.recipientName')}
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            required
          />
          <input
            type="tel"
            placeholder={t('profile.contactPhone')}
            value={formData.phone}
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>
        <input
          type="text"
          placeholder={t('profile.detailedAddress')}
          value={formData.address}
          onChange={(e) => setFormData({...formData, address: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          required
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder={t('profile.city')}
            value={formData.city}
            onChange={(e) => setFormData({...formData, city: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            required
          />
          <input
            type="text"
            placeholder={t('profile.postalCode')}
            value={formData.postalCode}
            onChange={(e) => setFormData({...formData, postalCode: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={formData.isDefault}
            onChange={(e) => setFormData({...formData, isDefault: e.target.checked})}
            className="mr-2"
          />
          {t('profile.setAsDefault')}
        </label>
        <div className="flex gap-3">
          <button
            type="submit"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            {t('profile.saveAddress')}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400"
          >
            {t('common.cancel')}
          </button>
        </div>
      </form>
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">{t('profile.pleaseLogin')}</h2>
          <button 
            onClick={() => router.push('/login')}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
          >
            {t('profile.goToLogin')}
          </button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', name: t('profile.overview'), icon: '📊' },
    { id: 'orders', name: t('profile.orders'), icon: '📦' },
    { id: 'addresses', name: t('profile.addresses'), icon: '📍' },
    { id: 'wishlist', name: t('profile.wishlist'), icon: '❤️' },
    { id: 'wallet', name: t('profile.wallet'), icon: '💰' },
    { id: 'security', name: t('profile.security'), icon: '🔒' },
  ];

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{t('profile.title')}</h1>
          <p className="text-gray-600 mt-2">{t('profile.subtitle')}</p>
        </div>

        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* 侧边栏 */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-indigo-600">
                    {user.email.charAt(0).toUpperCase()}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900">{user.email}</h3>
                <p className="text-gray-500 text-sm">{t('profile.memberUser')}</p>
              </div>
              
              <nav className="space-y-2">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-3 transition-colors ${
                      activeTab === tab.id
                        ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-500'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    {tab.name}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* 主内容区 */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm p-6">
              
              {/* 概览页面 */}
              {activeTab === 'overview' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">{t('profile.accountOverview')}</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-blue-600 text-sm font-medium">{t('profile.totalOrders')}</p>
                          <p className="text-2xl font-bold text-blue-900">{orders.length}</p>
                        </div>
                        <div className="text-blue-500">📦</div>
                      </div>
                    </div>
                    
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-600 text-sm font-medium">{t('profile.walletBalance')}</p>
                          <p className="text-2xl font-bold text-green-900">RM{wallet.balance}</p>
                        </div>
                        <div className="text-green-500">💰</div>
                      </div>
                    </div>
                    
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-purple-600 text-sm font-medium">{t('profile.wishlistItems')}</p>
                          <p className="text-2xl font-bold text-purple-900">{wishlist.length}</p>
                        </div>
                        <div className="text-purple-500">❤️</div>
                      </div>
                    </div>
                    
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-orange-600 text-sm font-medium">{t('profile.savedAddresses')}</p>
                          <p className="text-2xl font-bold text-orange-900">{addresses.length}</p>
                        </div>
                        <div className="text-orange-500">📍</div>
                      </div>
                    </div>
                  </div>

                  {/* 最近订单 */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-4">{t('profile.recentOrders')}</h3>
                    {orders.slice(0, 3).map(order => (
                      <div key={order.id} className="border rounded-lg p-4 mb-3">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-medium">{t('profile.orderNumber')}: {order.orderNumber}</p>
                            <p className="text-gray-500 text-sm">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(order.status)}`}>
                              {t(`profile.${order.status.toLowerCase()}`)}
                            </span>
                            <p className="text-lg font-bold mt-1">RM{order.total}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 订单管理 */}
              {activeTab === 'orders' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">{t('profile.orders')}</h2>
                    <select
                      value={orderFilter}
                      onChange={(e) => setOrderFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="all">{t('profile.allOrders')}</option>
                      <option value="processing">{t('profile.processing')}</option>
                      <option value="shipped">{t('profile.shipped')}</option>
                      <option value="delivered">{t('profile.delivered')}</option>
                      <option value="cancelled">{t('profile.cancelled')}</option>
                    </select>
                  </div>

                  <div className="space-y-4">
                    {getOrdersByStatus(orderFilter).map(order => (
                      <div key={order.id} className="border rounded-lg p-6">
                        <div className="flex justify-between items-center mb-4">
                          <div>
                            <h3 className="font-semibold">{t('profile.orderNumber')}: {order.orderNumber}</h3>
                            <p className="text-gray-500 text-sm">
                              {t('profile.orderDate')}: {new Date(order.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm ${getStatusColor(order.status)}`}>
                            {t(`profile.${order.status.toLowerCase()}`)}
                          </span>
                        </div>

                        <div className="border-t pt-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <h4 className="font-medium mb-2">{t('profile.orderInfo')}</h4>
                              {order.items.map((item, index) => (
                                <div key={index} className="text-sm text-gray-600">
                                  {item.name} x {item.quantity}
                                </div>
                              ))}
                            </div>
                            
                            <div>
                              <h4 className="font-medium mb-2">{t('profile.amountInfo')}</h4>
                              <div className="text-sm text-gray-600">
                                <p>{t('profile.subtotal')}: RM{order.subtotal}</p>
                                <p>{t('profile.shippingFee')}: RM{order.shippingFee}</p>
                                <p className="font-semibold text-gray-900">{t('profile.total')}: RM{order.total}</p>
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium mb-2">{t('profile.shippingInfo')}</h4>
                              <div className="text-sm text-gray-600">
                                {order.trackingNumber && (
                                  <p>{t('profile.trackingNumber')}: {order.trackingNumber}</p>
                                )}
                                <p>{t('profile.estimatedDelivery')}: {new Date(order.estimatedDelivery).toLocaleDateString()}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {getOrdersByStatus(orderFilter).length === 0 && (
                      <div className="text-center py-8">
                        <p className="text-gray-500">{t('profile.noOrders')}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 收货地址 */}
              {activeTab === 'addresses' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">{t('profile.addresses')}</h2>
                    <button
                      onClick={() => setShowAddressForm(true)}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                    >
                      {t('profile.addNewAddress')}
                    </button>
                  </div>

                  {showAddressForm && (
                    <div className="mb-6 p-4 border rounded-lg bg-gray-50">
                      <h3 className="font-semibold mb-4">{t('profile.addAddress')}</h3>
                      <AddressForm
                        onSubmit={handleAddAddress}
                        onCancel={() => setShowAddressForm(false)}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map(address => (
                      <div key={address.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold">{address.name}</h3>
                          {address.isDefault && (
                            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                              {t('profile.defaultAddress')}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 text-sm mb-1">{address.phone}</p>
                        <p className="text-gray-600 text-sm mb-3">
                          {address.address}, {address.city} {address.postalCode}
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingAddress(address)}
                            className="text-indigo-600 text-sm hover:underline"
                          >
                            {t('profile.editAddress')}
                          </button>
                          <button
                            onClick={() => handleDeleteAddress(address.id)}
                            className="text-red-600 text-sm hover:underline"
                          >
                            {t('profile.deleteAddress')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {addresses.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-gray-500">{t('profile.noAddresses')}</p>
                    </div>
                  )}
                </div>
              )}

              {/* 愿望清单 */}
              {activeTab === 'wishlist' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">{t('profile.wishlist')}</h2>
                  
                  {wishlist.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {wishlist.map(product => (
                        <div key={product.id} className="border rounded-lg p-4">
                          <h3 className="font-semibold mb-2">{product.name}</h3>
                          <p className="text-gray-600 text-sm mb-2">{product.description}</p>
                          <p className="text-lg font-bold text-indigo-600 mb-3">RM{product.price}</p>
                          <div className="flex gap-2">
                            <button className="flex-1 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700">
                              {t('profile.addToCart')}
                            </button>
                            <button className="px-3 py-2 border border-gray-300 rounded hover:bg-gray-50">
                              {t('profile.removeFromWishlist')}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500">{t('profile.noWishlistItems')}</p>
                    </div>
                  )}
                </div>
              )}

              {/* 我的钱包 */}
              {activeTab === 'wallet' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">{t('profile.walletTitle')}</h2>
                  
                  <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-6 text-white mb-6">
                    <h3 className="text-lg font-semibold mb-2">{t('profile.currentBalance')}</h3>
                    <p className="text-3xl font-bold">RM {wallet.balance.toFixed(2)}</p>
                  </div>

                  <div className="flex gap-4 mb-6">
                    <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                      {t('profile.topUp')}
                    </button>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                      {t('profile.withdraw')}
                    </button>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">{t('profile.transactionHistory')}</h3>
                    <div className="space-y-3">
                      {wallet.transactions.map(transaction => (
                        <div key={transaction.id} className="flex justify-between items-center p-3 border rounded">
                          <div>
                            <p className="font-medium">{transaction.description}</p>
                            <p className="text-gray-500 text-sm">{transaction.date}</p>
                          </div>
                          <div className={`font-semibold ${
                            transaction.type === 'deposit' || transaction.type === 'refund' 
                              ? 'text-green-600' 
                              : 'text-red-600'
                          }`}>
                            {transaction.type === 'deposit' || transaction.type === 'refund' ? '+' : '-'}
                            RM{transaction.amount.toFixed(2)}
                          </div>
                        </div>
                      ))}
                      
                      {wallet.transactions.length === 0 && (
                        <p className="text-gray-500 text-center py-4">{t('profile.noTransactions')}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 安全设置 */}
              {activeTab === 'security' && (
                <div>
                  <h2 className="text-2xl font-bold mb-6">{t('profile.securitySettings')}</h2>
                  
                  <div className="max-w-md">
                    <form onSubmit={handlePasswordChange} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {t('profile.currentPassword')}
                        </label>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {t('profile.newPassword')}
                        </label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {t('profile.confirmNewPassword')}
                        </label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          required
                        />
                      </div>
                      
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                      >
                        {isLoading ? t('profile.changingPassword') : t('profile.changePassword')}
                      </button>
                    </form>
                  </div>
                </div>
              )}
              
            </div>
          </div>
        </div>
      </div>
      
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