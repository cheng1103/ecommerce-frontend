'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast, ToastContainer } from 'react-toastify';
import { useLanguage } from '../../contexts/LanguageContext';
import { 
  getOrderById, 
  updateOrderStatus, 
  cancelOrder, 
  createRefund, 
  getOrderStatusDisplay, 
  getOrderStatusColor,
  canCancelOrder,
  canRequestRefund,
  getRefundableAmount
} from '../../utils/orderManager';
import { Order, RefundType } from '../../types';
import 'react-toastify/dist/ReactToastify.css';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const orderId = params.id as string;
  
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [refundType, setRefundType] = useState<RefundType>('partial');

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = () => {
    const orderData = getOrderById(orderId);
    if (orderData) {
      setOrder(orderData);
    } else {
      toast.error('订单未找到');
      router.push('/orders');
    }
    setLoading(false);
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    
    if (window.confirm('确定要取消这个订单吗？')) {
      const success = cancelOrder(order.id, '用户主动取消');
      if (success) {
        toast.success('订单已取消');
        loadOrder(); // 重新加载订单数据
      } else {
        toast.error('取消订单失败');
      }
    }
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;

    const amount = parseFloat(refundAmount);
    const maxRefundable = getRefundableAmount(order);

    if (amount <= 0 || amount > maxRefundable) {
      toast.error(`退款金额必须在 0 到 RM${maxRefundable.toFixed(2)} 之间`);
      return;
    }

    if (!refundReason.trim()) {
      toast.error('请填写退款原因');
      return;
    }

    const success = createRefund(order.id, amount, refundReason, refundType);
    if (success) {
      toast.success('退款申请已提交');
      setShowRefundForm(false);
      setRefundAmount('');
      setRefundReason('');
      loadOrder();
    } else {
      toast.error('提交退款申请失败');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">加载订单信息中...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">订单不存在</h2>
          <Link href="/orders" className="text-indigo-600 hover:text-indigo-500">
            返回订单列表
          </Link>
        </div>
      </div>
    );
  }

  const maxRefundable = getRefundableAmount(order);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 页面标题和操作按钮 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">订单详情</h1>
              <p className="text-gray-600 mt-2">订单号: {order.orderNumber}</p>
            </div>
            <div className="flex space-x-4">
              {canCancelOrder(order) && (
                <button
                  onClick={handleCancelOrder}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
                >
                  取消订单
                </button>
              )}
              {canRequestRefund(order) && (
                <button
                  onClick={() => setShowRefundForm(true)}
                  className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition"
                >
                  申请退款
                </button>
              )}
              <Link
                href="/orders"
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition"
              >
                返回列表
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 订单信息 */}
          <div className="lg:col-span-2 space-y-8">
            {/* 订单状态跟踪 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">订单状态</h2>
              
              {/* 当前状态 */}
              <div className="mb-6">
                <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getOrderStatusColor(order.status)}`}>
                  {getOrderStatusDisplay(order.status)}
                </span>
                {order.trackingNumber && (
                  <p className="text-sm text-gray-600 mt-2">
                    追踪号: {order.trackingNumber}
                  </p>
                )}
              </div>

              {/* 状态历史 */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">状态历史</h3>
                <div className="space-y-3">
                  {order.statusHistory.map((history, index) => (
                    <div key={history.id} className="flex items-start space-x-3">
                      <div className={`w-3 h-3 rounded-full mt-2 ${index === 0 ? 'bg-indigo-500' : 'bg-gray-300'}`}></div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900">
                            {getOrderStatusDisplay(history.status)}
                          </span>
                          <span className="text-sm text-gray-500">
                            {new Date(history.timestamp).toLocaleString()}
                          </span>
                        </div>
                        {history.note && (
                          <p className="text-sm text-gray-600 mt-1">{history.note}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 商品列表 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">订单商品</h2>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div key={index} className="flex items-center space-x-4 py-4 border-b border-gray-200 last:border-b-0">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                      {item.images && item.images[0] ? (
                        <img 
                          src={item.images[0]} 
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{item.name}</h3>
                      <p className="text-sm text-gray-600">{item.category}</p>
                      <p className="text-sm text-gray-600">数量: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">RM{item.price.toFixed(2)}</p>
                      <p className="text-sm text-gray-600">小计: RM{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 退款信息 */}
            {order.refunds && order.refunds.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">退款记录</h2>
                <div className="space-y-4">
                  {order.refunds.map((refund, index) => (
                    <div key={refund.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">
                          退款金额: RM{refund.amount.toFixed(2)}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          refund.status === 'completed' ? 'bg-green-100 text-green-800' :
                          refund.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {refund.status === 'completed' ? '已完成' :
                           refund.status === 'rejected' ? '已拒绝' :
                           refund.status === 'requested' ? '已申请' : '处理中'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">原因: {refund.reason}</p>
                      <p className="text-sm text-gray-500">
                        申请时间: {new Date(refund.requestedAt).toLocaleString()}
                      </p>
                      {refund.processedAt && (
                        <p className="text-sm text-gray-500">
                          处理时间: {new Date(refund.processedAt).toLocaleString()}
                        </p>
                      )}
                      {refund.notes && (
                        <p className="text-sm text-gray-600 mt-2">备注: {refund.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 订单摘要 */}
          <div className="space-y-6">
            {/* 订单金额 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">订单摘要</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">商品小计</span>
                  <span className="font-medium">RM{order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">运费</span>
                  <span className="font-medium">
                    {order.shippingFee === 0 ? '免费' : `RM${order.shippingFee.toFixed(2)}`}
                  </span>
                </div>
                {order.couponDiscount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>优惠券折扣</span>
                    <span>-RM{order.couponDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">总计</span>
                    <span className="text-lg font-bold text-indigo-600">RM{order.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 配送信息 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">配送信息</h2>
              {order.shippingAddress && (
                <div className="space-y-2">
                  <p className="font-medium text-gray-900">{order.shippingAddress.name}</p>
                  <p className="text-gray-600">{order.shippingAddress.phone}</p>
                  <p className="text-gray-600">{order.shippingAddress.address}</p>
                  <p className="text-gray-600">{order.shippingAddress.city} {order.shippingAddress.postalCode}</p>
                </div>
              )}
              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600">
                  预计送达: {new Date(order.estimatedDelivery).toLocaleDateString()}
                </p>
                {order.actualDelivery && (
                  <p className="text-sm text-green-600">
                    实际送达: {new Date(order.actualDelivery).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            {/* 订单信息 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">订单信息</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">订单号</span>
                  <span className="font-mono">{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">下单时间</span>
                  <span>{new Date(order.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">支付方式</span>
                  <span>{order.paymentMethod || '未设置'}</span>
                </div>
                {order.notes && (
                  <div className="pt-2">
                    <span className="text-gray-600">备注</span>
                    <p className="text-gray-900 mt-1">{order.notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 退款申请表单弹窗 */}
        {showRefundForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">申请退款</h3>
              <form onSubmit={handleRefundSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    退款类型
                  </label>
                  <select
                    value={refundType}
                    onChange={(e) => setRefundType(e.target.value as RefundType)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="partial">部分退款</option>
                    <option value="full">全额退款</option>
                    <option value="return_and_refund">退货退款</option>
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    退款金额 (最大: RM{maxRefundable.toFixed(2)})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max={maxRefundable}
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="0.00"
                    required
                  />
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    退款原因
                  </label>
                  <textarea
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    rows={3}
                    placeholder="请详细说明退款原因..."
                    required
                  />
                </div>
                
                <div className="flex space-x-4">
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
                  >
                    提交申请
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRefundForm(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
                  >
                    取消
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
      
      <ToastContainer position="bottom-right" />
    </div>
  );
} 