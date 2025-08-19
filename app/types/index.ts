// 基础类型定义
export interface User {
  id: string;
  email: string;
  password: string;
  name?: string;
  role: 'customer' | 'admin';
  avatar?: string;
  createdAt: string;
  addresses?: Address[];
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string | LocalizedString;
  stock: number;
  discount?: number;
  featured?: boolean;
  brand?: string;
  images?: string[];
}

export interface CartItem extends Product {
  quantity: number;
  addedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userEmail: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  couponDiscount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  trackingNumber?: string;
  estimatedDelivery: string;
  actualDelivery?: string;
  createdAt: string;
  updatedAt: string;
  shippingAddress?: Address;
  billingAddress?: Address;
  notes?: string;
  refunds?: Refund[];
  statusHistory: OrderStatusHistory[];
}

export interface OrderStatusHistory {
  id: string;
  orderId: string;
  status: OrderStatus;
  timestamp: string;
  note?: string;
  updatedBy?: string;
}

export interface Refund {
  id: string;
  orderId: string;
  amount: number;
  reason: string;
  status: RefundStatus;
  type: RefundType;
  requestedAt: string;
  processedAt?: string;
  processedBy?: string;
  notes?: string;
}

export interface InventoryItem {
  productId: string;
  available: number;
  reserved: number;
  sold: number;
  lastUpdated: string;
}

export interface Coupon {
  code: string;
  discount: number;
  type: 'percentage' | 'fixed';
  minAmount: number;
  expiryDate: string;
  isActive: boolean;
  usageCount: number;
  maxUsage: number;
}

// 枚举类型
export type OrderStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'processing' 
  | 'shipped' 
  | 'delivered' 
  | 'cancelled' 
  | 'refunded';

export type PaymentStatus = 
  | 'pending' 
  | 'processing' 
  | 'completed' 
  | 'failed' 
  | 'refunded';

export type UserRole = 'customer' | 'admin';

export type CouponType = 'percentage' | 'fixed';

export type Language = 'zh' | 'en';

export type RefundStatus = 
  | 'requested' 
  | 'processing' 
  | 'approved' 
  | 'rejected' 
  | 'completed';

export type RefundType = 
  | 'full' 
  | 'partial' 
  | 'return_and_refund';

// 实用类型
export interface LocalizedString {
  zh: string;
  en: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// 表单类型
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  name?: string;
}

export interface AddressForm {
  name: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
}

export interface ProductFilter {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  featured?: boolean;
  inStock?: boolean;
}

export interface CartAction {
  type: 'ADD_TO_CART' | 'REMOVE_FROM_CART' | 'UPDATE_QUANTITY' | 'CLEAR_CART';
  payload?: any;
}

export interface OrderCreateData {
  userEmail: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  couponDiscount: number;
  total: number;
  shippingAddress: Address;
  estimatedDelivery: string;
}

// 组件Props类型
export interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onAddToWishlist?: (product: Product) => void;
  className?: string;
}

export interface AddressFormProps {
  onSubmit: (address: AddressForm) => void;
  initialData?: Partial<AddressForm>;
  isLoading?: boolean;
}

export interface PayPalPaymentProps {
  amount: string;
  currency?: string;
  onSuccess: (details: any) => void;
  onError?: (error: any) => void;
  onCancel?: () => void;
}

// Hook返回类型
export interface UseAuthReturn {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  setUser: (user: User | null) => void;
}

export interface UseCartReturn {
  cart: CartItem[];
  cartTotal: number;
  cartItemCount: number;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

export interface UseWishlistReturn {
  wishlist: Product[];
  addToWishlist: (product: Product) => boolean;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
}

// 存储管理类型
export interface StorageKeys {
  currentUser: User | null;
  users: User[];
  cart: CartItem[];
  orders: Order[];
  wishlist: Product[];
  inventory: InventoryItem[];
  coupons: Coupon[];
  language: Language;
}

// 验证结果类型
export interface ValidationResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

// 错误类型
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// 事件类型
export interface StorageChangeEvent {
  key: keyof StorageKeys;
  oldValue: any;
  newValue: any;
}

// 搜索和筛选类型
export interface SearchFilters {
  query?: string;
  category?: string;
  priceRange?: {
    min: number;
    max: number;
  };
  brands?: string[];
  features?: string[];
  sortBy?: 'price' | 'name' | 'rating' | 'newest';
  sortOrder?: 'asc' | 'desc';
}

export interface SearchResult<T> {
  items: T[];
  total: number;
  filters: SearchFilters;
  facets?: {
    categories: { name: string; count: number }[];
    brands: { name: string; count: number }[];
    priceRanges: { min: number; max: number; count: number }[];
  };
}

// 统计数据类型
export interface UserStats {
  totalOrders: number;
  totalSpent: number;
  wishlistItems: number;
  addressCount: number;
}

export interface OrderStats {
  pending: number;
  confirmed: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
  refunded: number;
}

export interface InventoryStats {
  totalProducts: number;
  lowStockItems: number;
  outOfStockItems: number;
  totalValue: number;
}

// 通知类型
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

// 主题类型
export interface Theme {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  border: string;
  success: string;
  error: string;
  warning: string;
  info: string;
} 