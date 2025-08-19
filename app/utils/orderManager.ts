import { Order, OrderStatus, OrderStatusHistory, Refund, RefundStatus, RefundType, CartItem, Address } from '../types';
import { storage } from './storage';

// 生成订单号
export function generateOrderNumber(): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD${year}${month}${day}${random}`;
}

// 生成唯一ID
function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 创建订单
export function createOrder(
  userEmail: string,
  items: CartItem[],
  shippingAddress: Address,
  paymentMethod: string,
  subtotal: number,
  shippingFee: number,
  couponDiscount: number,
  notes?: string
): Order {
  const orderId = generateId();
  const orderNumber = generateOrderNumber();
  const total = subtotal + shippingFee - couponDiscount;
  const estimatedDelivery = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7天后
  
  const initialStatusHistory: OrderStatusHistory = {
    id: generateId(),
    orderId,
    status: 'pending',
    timestamp: new Date().toISOString(),
    note: '订单已创建'
  };

  const order: Order = {
    id: orderId,
    orderNumber,
    userEmail,
    items: [...items],
    subtotal,
    shippingFee,
    couponDiscount,
    total,
    status: 'pending',
    paymentStatus: 'pending',
    paymentMethod,
    estimatedDelivery,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    shippingAddress,
    notes,
    refunds: [],
    statusHistory: [initialStatusHistory]
  };

  return order;
}

// 保存订单
export function saveOrder(order: Order): boolean {
  try {
    const orders = getOrders();
    const existingIndex = orders.findIndex(o => o.id === order.id);
    
    if (existingIndex >= 0) {
      orders[existingIndex] = { ...order, updatedAt: new Date().toISOString() };
    } else {
      orders.push(order);
    }
    
    return storage.set('orders', orders);
  } catch (error) {
    console.error('保存订单失败:', error);
    return false;
  }
}

// 获取所有订单
export function getOrders(): Order[] {
  return storage.get<Order[]>('orders');
}

// 根据用户邮箱获取订单
export function getOrdersByUser(userEmail: string): Order[] {
  const orders = getOrders();
  return orders.filter(order => order.userEmail === userEmail);
}

// 根据ID获取订单
export function getOrderById(orderId: string): Order | null {
  const orders = getOrders();
  return orders.find(order => order.id === orderId) || null;
}

// 根据订单号获取订单
export function getOrderByNumber(orderNumber: string): Order | null {
  const orders = getOrders();
  return orders.find(order => order.orderNumber === orderNumber) || null;
}

// 更新订单状态
export function updateOrderStatus(
  orderId: string, 
  newStatus: OrderStatus, 
  note?: string,
  trackingNumber?: string
): boolean {
  try {
    const order = getOrderById(orderId);
    if (!order) return false;

    // 添加状态历史记录
    const statusHistory: OrderStatusHistory = {
      id: generateId(),
      orderId,
      status: newStatus,
      timestamp: new Date().toISOString(),
      note
    };

    order.status = newStatus;
    order.statusHistory.push(statusHistory);
    
    if (trackingNumber) {
      order.trackingNumber = trackingNumber;
    }

    // 如果是已送达状态，记录实际送达时间
    if (newStatus === 'delivered') {
      order.actualDelivery = new Date().toISOString();
    }

    return saveOrder(order);
  } catch (error) {
    console.error('更新订单状态失败:', error);
    return false;
  }
}

// 取消订单
export function cancelOrder(orderId: string, reason?: string): boolean {
  try {
    const order = getOrderById(orderId);
    if (!order) return false;

    // 只允许取消特定状态的订单
    const cancellableStatuses: OrderStatus[] = ['pending', 'confirmed', 'processing'];
    if (!cancellableStatuses.includes(order.status)) {
      throw new Error('该订单当前状态不允许取消');
    }

    return updateOrderStatus(orderId, 'cancelled', reason || '用户取消订单');
  } catch (error) {
    console.error('取消订单失败:', error);
    return false;
  }
}

// 创建退款申请
export function createRefund(
  orderId: string,
  amount: number,
  reason: string,
  type: RefundType = 'full'
): boolean {
  try {
    const order = getOrderById(orderId);
    if (!order) return false;

    // 检查订单状态是否允许退款
    const refundableStatuses: OrderStatus[] = ['delivered', 'shipped'];
    if (!refundableStatuses.includes(order.status)) {
      throw new Error('该订单当前状态不允许申请退款');
    }

    // 检查退款金额
    const existingRefunds = order.refunds || [];
    const totalRefunded = existingRefunds
      .filter(r => r.status === 'completed')
      .reduce((sum, r) => sum + r.amount, 0);
    
    if (totalRefunded + amount > order.total) {
      throw new Error('退款金额超出订单总金额');
    }

    const refund: Refund = {
      id: generateId(),
      orderId,
      amount,
      reason,
      status: 'requested',
      type,
      requestedAt: new Date().toISOString()
    };

    if (!order.refunds) order.refunds = [];
    order.refunds.push(refund);

    // 添加状态历史
    const statusHistory: OrderStatusHistory = {
      id: generateId(),
      orderId,
      status: order.status,
      timestamp: new Date().toISOString(),
      note: `申请退款: ${reason} (金额: RM${amount})`
    };
    order.statusHistory.push(statusHistory);

    return saveOrder(order);
  } catch (error) {
    console.error('创建退款申请失败:', error);
    return false;
  }
}

// 处理退款
export function processRefund(
  orderId: string, 
  refundId: string, 
  status: RefundStatus,
  notes?: string
): boolean {
  try {
    const order = getOrderById(orderId);
    if (!order || !order.refunds) return false;

    const refund = order.refunds.find(r => r.id === refundId);
    if (!refund) return false;

    refund.status = status;
    refund.processedAt = new Date().toISOString();
    if (notes) refund.notes = notes;

    // 如果退款完成，更新订单状态
    if (status === 'completed') {
      const isFullRefund = refund.amount >= order.total;
      if (isFullRefund) {
        order.status = 'refunded';
      }
    }

    // 添加状态历史
    const statusHistory: OrderStatusHistory = {
      id: generateId(),
      orderId,
      status: order.status,
      timestamp: new Date().toISOString(),
      note: `退款${status === 'completed' ? '已完成' : status === 'rejected' ? '被拒绝' : '处理中'}: RM${refund.amount}`
    };
    order.statusHistory.push(statusHistory);

    return saveOrder(order);
  } catch (error) {
    console.error('处理退款失败:', error);
    return false;
  }
}

// 获取订单状态的中文显示
export function getOrderStatusDisplay(status: OrderStatus, language: 'zh' | 'en' = 'zh'): string {
  const statusMap = {
    zh: {
      pending: '待付款',
      confirmed: '已确认',
      processing: '处理中',
      shipped: '配送中',
      delivered: '已完成',
      cancelled: '已取消',
      refunded: '已退款'
    },
    en: {
      pending: 'Pending Payment',
      confirmed: 'Confirmed',
      processing: 'Processing',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
      refunded: 'Refunded'
    }
  };
  
  return statusMap[language][status] || status;
}

// 获取订单状态颜色
export function getOrderStatusColor(status: OrderStatus): string {
  const colorMap: Record<OrderStatus, string> = {
    pending: 'text-yellow-600 bg-yellow-100',
    confirmed: 'text-blue-600 bg-blue-100',
    processing: 'text-purple-600 bg-purple-100',
    shipped: 'text-indigo-600 bg-indigo-100',
    delivered: 'text-green-600 bg-green-100',
    cancelled: 'text-red-600 bg-red-100',
    refunded: 'text-gray-600 bg-gray-100'
  };
  
  return colorMap[status] || 'text-gray-600 bg-gray-100';
}

// 检查订单是否可以取消
export function canCancelOrder(order: Order): boolean {
  const cancellableStatuses: OrderStatus[] = ['pending', 'confirmed', 'processing'];
  return cancellableStatuses.includes(order.status);
}

// 检查订单是否可以申请退款
export function canRequestRefund(order: Order): boolean {
  const refundableStatuses: OrderStatus[] = ['delivered', 'shipped'];
  return refundableStatuses.includes(order.status);
}

// 计算订单的退款余额
export function getRefundableAmount(order: Order): number {
  const existingRefunds = order.refunds || [];
  const totalRefunded = existingRefunds
    .filter(r => r.status === 'completed')
    .reduce((sum, r) => sum + r.amount, 0);
    
  return Math.max(0, order.total - totalRefunded);
} 