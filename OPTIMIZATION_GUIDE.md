# 项目优化指南

## 🎯 优化优先级分类

### 🔥 **高优先级 (安全性和稳定性)**
1. [数据管理和状态管理](#数据管理优化)
2. [错误处理和边界情况](#错误处理优化)
3. [类型安全](#类型安全优化)
4. [安全性问题](#安全性优化)

### 🚀 **中优先级 (性能和用户体验)**
5. [性能优化](#性能优化)
6. [代码结构和复用性](#代码结构优化)
7. [用户体验改进](#用户体验优化)

### 📋 **低优先级 (代码质量)**
8. [代码规范和一致性](#代码规范优化)
9. [文档和测试](#文档和测试)

---

## 数据管理优化

### ❌ **当前问题**
- 过度依赖 localStorage，数据分散在各个组件中
- 缺乏统一的数据管理策略
- 重复的 JSON.parse/stringify 操作
- 没有数据验证和错误恢复机制

### ✅ **优化方案**

#### 1. 创建统一的数据管理层
```typescript
// utils/storage.ts
interface StorageKeys {
  currentUser: User | null;
  cart: CartItem[];
  orders: Order[];
  wishlist: Product[];
  // ... 其他键
}

class StorageManager {
  private static instance: StorageManager;
  
  static getInstance(): StorageManager {
    if (!this.instance) {
      this.instance = new StorageManager();
    }
    return this.instance;
  }

  get<K extends keyof StorageKeys>(key: K): StorageKeys[K] {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : this.getDefaultValue(key);
    } catch (error) {
      console.error(`Error reading ${key}:`, error);
      return this.getDefaultValue(key);
    }
  }

  set<K extends keyof StorageKeys>(key: K, value: StorageKeys[K]): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      this.notifyListeners(key, value);
    } catch (error) {
      console.error(`Error saving ${key}:`, error);
    }
  }

  private getDefaultValue<K extends keyof StorageKeys>(key: K): StorageKeys[K] {
    const defaults = {
      currentUser: null,
      cart: [],
      orders: [],
      wishlist: [],
    };
    return defaults[key] as StorageKeys[K];
  }

  private notifyListeners<K extends keyof StorageKeys>(key: K, value: StorageKeys[K]): void {
    window.dispatchEvent(new CustomEvent(`storage:${key}`, { detail: value }));
  }
}

export const storage = StorageManager.getInstance();
```

#### 2. 创建 React Context 进行状态管理
```typescript
// contexts/AppStateContext.tsx
interface AppState {
  user: User | null;
  cart: CartItem[];
  wishlist: Product[];
  orders: Order[];
}

const AppStateContext = createContext<{
  state: AppState;
  actions: {
    setUser: (user: User | null) => void;
    addToCart: (product: Product) => void;
    removeFromCart: (productId: string) => void;
    // ... 其他操作
  };
} | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => ({
    user: storage.get('currentUser'),
    cart: storage.get('cart'),
    wishlist: storage.get('wishlist'),
    orders: storage.get('orders'),
  }));

  const actions = useMemo(() => ({
    setUser: (user: User | null) => {
      setState(prev => ({ ...prev, user }));
      storage.set('currentUser', user);
    },
    addToCart: (product: Product) => {
      setState(prev => {
        const existingItem = prev.cart.find(item => item.id === product.id);
        let newCart;
        
        if (existingItem) {
          newCart = prev.cart.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          newCart = [...prev.cart, { ...product, quantity: 1 }];
        }
        
        storage.set('cart', newCart);
        return { ...prev, cart: newCart };
      });
    },
    // ... 其他操作
  }), []);

  return (
    <AppStateContext.Provider value={{ state, actions }}>
      {children}
    </AppStateContext.Provider>
  );
}
```

---

## 错误处理优化

### ❌ **当前问题**
- 缺乏统一的错误处理策略
- 用户体验不友好的错误消息
- 没有错误恢复机制

### ✅ **优化方案**

#### 1. 创建错误边界组件
```typescript
// components/ErrorBoundary.tsx
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<
  PropsWithChildren<{}>,
  ErrorBoundaryState
> {
  constructor(props: PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    // 可以发送错误到监控服务
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-4">
              Oops! Something went wrong
            </h1>
            <p className="text-gray-600 mb-4">
              We're sorry for the inconvenience. Please try refreshing the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

#### 2. 改进异步操作错误处理
```typescript
// utils/asyncHandler.ts
export async function handleAsync<T>(
  asyncFn: () => Promise<T>,
  errorMessage?: string
): Promise<[T | null, Error | null]> {
  try {
    const result = await asyncFn();
    return [result, null];
  } catch (error) {
    console.error(errorMessage || 'Async operation failed:', error);
    const errorObj = error instanceof Error ? error : new Error(String(error));
    return [null, errorObj];
  }
}

// 使用示例
const [orders, error] = await handleAsync(
  () => fetch('/api/orders').then(res => res.json()),
  'Failed to load orders'
);

if (error) {
  toast.error('Unable to load orders. Please try again.');
  return;
}
```

---

## 类型安全优化

### ❌ **当前问题**
- 使用 `any` 类型太频繁
- 缺乏完整的类型定义
- localStorage 数据没有类型验证

### ✅ **优化方案**

#### 1. 创建完整的类型定义文件
```typescript
// types/index.ts
export interface User {
  id: string;
  email: string;
  name?: string;
  role: 'customer' | 'admin' | 'vendor';
  avatar?: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: ProductCategory;
  description: string | LocalizedString;
  stock: number;
  discount?: number;
  featured?: boolean;
  brand?: string;
  images: string[];
  specifications?: Record<string, string>;
  reviews?: Review[];
}

export interface CartItem extends Product {
  quantity: number;
  addedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userEmail: string;
  items: CartItem[];
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  discount: number;
  total: number;
  shippingAddress: Address;
  billingAddress?: Address;
  createdAt: string;
  updatedAt: string;
  estimatedDelivery?: string;
  trackingNumber?: string;
}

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

export type ProductCategory = 
  | 'electronics' 
  | 'fashion' 
  | 'home' 
  | 'books' 
  | 'sports' 
  | 'beauty';

export interface LocalizedString {
  zh: string;
  en: string;
}
```

#### 2. 添加运行时类型验证
```typescript
// utils/validation.ts
import { z } from 'zod';

const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().optional(),
  role: z.enum(['customer', 'admin', 'vendor']),
  avatar: z.string().optional(),
  createdAt: z.string(),
});

const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number().positive(),
  category: z.enum(['electronics', 'fashion', 'home', 'books', 'sports', 'beauty']),
  description: z.union([z.string(), z.object({ zh: z.string(), en: z.string() })]),
  stock: z.number().min(0),
  discount: z.number().min(0).max(1).optional(),
  featured: z.boolean().optional(),
  brand: z.string().optional(),
  images: z.array(z.string()),
});

export function validateUser(data: unknown): User | null {
  try {
    return UserSchema.parse(data);
  } catch (error) {
    console.error('Invalid user data:', error);
    return null;
  }
}

export function validateProduct(data: unknown): Product | null {
  try {
    return ProductSchema.parse(data);
  } catch (error) {
    console.error('Invalid product data:', error);
    return null;
  }
}
```

---

## 安全性优化

### ❌ **当前问题**
- 明文存储密码
- 缺乏输入验证
- XSS 攻击风险
- 敏感数据暴露

### ✅ **优化方案**

#### 1. 添加密码加密
```typescript
// utils/auth.ts
import bcrypt from 'bcryptjs';

export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

export function generateSecureToken(): string {
  return crypto.randomUUID();
}

// 密码强度验证
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}
```

#### 2. 输入验证和清理
```typescript
// utils/sanitize.ts
import DOMPurify from 'dompurify';

export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html);
}

export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePhoneNumber(phone: string): boolean {
  const phoneRegex = /^[\+]?[\d\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
}
```

---

## 性能优化

### ❌ **当前问题**
- 缺乏组件懒加载
- 重复的计算没有缓存
- 图片未优化
- 状态更新过于频繁

### ✅ **优化方案**

#### 1. 实现组件懒加载
```typescript
// components/LazyComponents.ts
import { lazy } from 'react';

export const LazyProductReviews = lazy(() => import('./ProductReviews'));
export const LazyAdminPanel = lazy(() => import('../admin/AdminPanel'));
export const LazyOrderHistory = lazy(() => import('./OrderHistory'));

// 使用示例
function ProductDetailPage() {
  return (
    <div>
      {/* 主要内容 */}
      <Suspense fallback={<div>Loading reviews...</div>}>
        <LazyProductReviews productId={productId} />
      </Suspense>
    </div>
  );
}
```

#### 2. 添加 React 性能优化 Hook
```typescript
// hooks/useOptimization.ts
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export function useThrottle<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): T {
  const lastCall = useRef<number>(0);
  
  return useCallback((...args: Parameters<T>) => {
    const now = Date.now();
    
    if (now - lastCall.current >= delay) {
      lastCall.current = now;
      return func(...args);
    }
  }, [func, delay]) as T;
}

export function useMemoizedCalculation<T>(
  calculateFn: () => T,
  dependencies: React.DependencyList
): T {
  return useMemo(calculateFn, dependencies);
}
```

#### 3. 图片优化组件
```typescript
// components/OptimizedImage.tsx
interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
  placeholder?: 'blur' | 'empty';
  className?: string;
}

export default function OptimizedImage({
  src,
  alt,
  width = 300,
  height = 200,
  priority = false,
  placeholder = 'empty',
  className = ''
}: OptimizedImageProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  if (imageError) {
    return (
      <div className={`bg-gray-200 flex items-center justify-center ${className}`}>
        <span className="text-gray-400">Image unavailable</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!imageLoaded && placeholder === 'blur' && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse" />
      )}
      
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        className={`transition-opacity duration-300 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        onLoad={() => setImageLoaded(true)}
        onError={() => setImageError(true)}
        loading={priority ? 'eager' : 'lazy'}
      />
    </div>
  );
}
```

---

## 代码结构优化

### ❌ **当前问题**
- 组件过大，职责不明确
- 重复代码多
- 缺乏自定义 Hook

### ✅ **优化方案**

#### 1. 创建自定义 Hook
```typescript
// hooks/useAuth.ts
export function useAuth() {
  const { state, actions } = useAppState();
  
  const login = useCallback(async (email: string, password: string) => {
    const [result, error] = await handleAsync(async () => {
      // 登录逻辑
      const hashedPassword = await hashPassword(password);
      // 验证用户
      return { user: mockUser, token: 'mock-token' };
    });
    
    if (error) {
      toast.error('Login failed. Please try again.');
      return false;
    }
    
    if (result) {
      actions.setUser(result.user);
      localStorage.setItem('authToken', result.token);
      toast.success('Login successful!');
      return true;
    }
    
    return false;
  }, [actions]);

  const logout = useCallback(() => {
    actions.setUser(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('cart');
    toast.info('Logged out successfully');
  }, [actions]);

  return {
    user: state.user,
    isAuthenticated: !!state.user,
    isAdmin: state.user?.role === 'admin',
    login,
    logout
  };
}

// hooks/useCart.ts
export function useCart() {
  const { state, actions } = useAppState();
  
  const addToCart = useCallback((product: Product, quantity = 1) => {
    if (!state.user) {
      toast.error('Please login to add items to cart');
      return false;
    }
    
    if (product.stock === 0) {
      toast.error('Product is out of stock');
      return false;
    }
    
    actions.addToCart(product, quantity);
    toast.success(`${product.name} added to cart`);
    return true;
  }, [state.user, actions]);

  const cartTotal = useMemo(() => {
    return state.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }, [state.cart]);

  const cartItemCount = useMemo(() => {
    return state.cart.reduce((count, item) => count + item.quantity, 0);
  }, [state.cart]);

  return {
    cart: state.cart,
    cartTotal,
    cartItemCount,
    addToCart,
    removeFromCart: actions.removeFromCart,
    updateQuantity: actions.updateCartQuantity,
    clearCart: actions.clearCart
  };
}
```

#### 2. 拆分大组件
```typescript
// 将大的 ProductCard 拆分为更小的组件

// components/ProductCard/ProductImage.tsx
interface ProductImageProps {
  product: Product;
  className?: string;
}

export function ProductImage({ product, className }: ProductImageProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <OptimizedImage
        src={product.images[0]}
        alt={product.name}
        width={300}
        height={200}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
      />
      
      {product.discount && (
        <div className="absolute top-2 left-2">
          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">
            {Math.round((1 - product.discount) * 100)}% OFF
          </span>
        </div>
      )}
    </div>
  );
}

// components/ProductCard/ProductInfo.tsx
interface ProductInfoProps {
  product: Product;
  showCategory?: boolean;
  showDescription?: boolean;
}

export function ProductInfo({ 
  product, 
  showCategory = true, 
  showDescription = true 
}: ProductInfoProps) {
  const { t } = useLanguage();

  return (
    <div className="space-y-2">
      <h3 className="font-semibold text-gray-900 text-lg line-clamp-2">
        {product.name}
      </h3>
      
      {showCategory && (
        <p className="text-sm text-gray-500">
          {t(`category.${product.category}`)}
        </p>
      )}
      
      {showDescription && (
        <p className="text-gray-600 text-sm line-clamp-2">
          {getProductDescription(product.description)}
        </p>
      )}
    </div>
  );
}

// components/ProductCard/index.tsx - 重新组合
export default function ProductCard({ product, className }: ProductCardProps) {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  
  return (
    <div className={`product-card ${className}`}>
      <Link href={`/products/${product.id}`}>
        <ProductImage product={product} />
        <ProductInfo product={product} />
        <ProductActions 
          product={product}
          onAddToCart={() => addToCart(product)}
          onToggleWishlist={() => toggleWishlist(product)}
          inWishlist={isInWishlist(product.id)}
        />
      </Link>
    </div>
  );
}
```

---

## 用户体验优化

### ✅ **优化方案**

#### 1. 添加加载状态
```typescript
// components/LoadingSpinner.tsx
export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className={`animate-spin rounded-full border-2 border-gray-300 border-t-indigo-600 ${sizeClasses[size]} ${className}`} />
  );
}

// hooks/useAsyncOperation.ts
export function useAsyncOperation<T>(
  asyncFn: () => Promise<T>,
  dependencies: React.DependencyList = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    const [result, err] = await handleAsync(asyncFn);
    
    if (err) {
      setError(err);
    } else {
      setData(result);
    }
    
    setLoading(false);
  }, dependencies);

  return { data, loading, error, execute };
}
```

#### 2. 添加骨架屏
```typescript
// components/ProductCardSkeleton.tsx
export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
      <div className="w-full h-48 bg-gray-200" />
      <div className="p-6 space-y-3">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
        <div className="h-3 bg-gray-200 rounded w-full" />
        <div className="flex justify-between items-center">
          <div className="h-6 bg-gray-200 rounded w-1/4" />
          <div className="h-4 bg-gray-200 rounded w-1/3" />
        </div>
      </div>
    </div>
  );
}
```

---

## 更新后的编程规范

现在让我更新 CODING_RULES.md 文件，添加这些优化内容： 