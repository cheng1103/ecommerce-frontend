# 项目编程规范与语法规则

## 📋 目录
- [TypeScript/JavaScript 规则](#typescript--javascript-规则)
- [React/JSX 规则](#reactjsx-规则)
- [CSS/Tailwind 规则](#csstailwind-规则)
- [文件和目录结构规则](#文件和目录结构规则)
- [命名规范](#命名规范)
- [代码格式化规则](#代码格式化规则)
- [导入和导出规则](#导入和导出规则)

---

## TypeScript / JavaScript 规则

### 🔧 基本语法规则

#### 1. 变量声明
```typescript
// ✅ 推荐：使用 const 和 let
const products = [...];
let isLoading = false;

// ❌ 避免：使用 var
var oldStyle = "avoid this";
```

#### 2. 函数声明
```typescript
// ✅ 推荐：箭头函数 (组件内部函数)
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  // 处理逻辑
};

// ✅ 推荐：function 声明 (主要函数/组件)
export default function ProductCard({ product }: ProductCardProps) {
  return <div>...</div>;
}

// ✅ 推荐：异步函数
const fetchProducts = async () => {
  try {
    const response = await api.get('/products');
    return response.data;
  } catch (error) {
    console.error('Error fetching products:', error);
  }
};
```

#### 3. 类型定义
```typescript
// ✅ 推荐：接口定义
interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string | { zh: string; en: string };
  stock: number;
  discount?: number;
  featured?: boolean;
  brand?: string;
  images?: string[];
}

// ✅ 推荐：Props 接口
interface ProductCardProps {
  product: Product;
  className?: string;
  showCategory?: boolean;
  showDescription?: boolean;
}
```

#### 4. 错误处理
```typescript
// ✅ 推荐：try-catch 处理
try {
  // 异步操作
  const result = await someAsyncOperation();
  return result;
} catch (error) {
  console.error('Operation failed:', error);
  toast.error('操作失败，请重试');
}
```

---

## React/JSX 规则

### 🎯 组件结构规则

#### 1. 'use client' 指令
```typescript
// ✅ 必须：客户端组件在文件顶部声明
'use client';

import React, { useState } from 'react';
```

#### 2. 导入顺序
```typescript
// ✅ 推荐的导入顺序
'use client';

// 1. React 和 Next.js 核心
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

// 2. 第三方库
import { toast } from 'react-toastify';

// 3. 项目内部工具
import { addToCart, isInWishlist } from '../utils/cart';
import { useLanguage } from '../contexts/LanguageContext';

// 4. 类型定义
interface ComponentProps {
  // ...
}
```

#### 3. Hook 使用规则
```typescript
export default function MyComponent() {
  // ✅ 推荐：状态声明在组件顶部
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState<Product[]>([]);
  const { language, t } = useLanguage();

  // ✅ 推荐：useEffect 紧随状态声明
  useEffect(() => {
    // 副作用逻辑
  }, [dependency]);

  // ✅ 推荐：事件处理函数
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // 处理逻辑
  };

  return (
    // JSX 内容
  );
}
```

#### 4. 条件渲染
```tsx
// ✅ 推荐：使用三元运算符
{product.discount ? (
  <span className="text-red-500">
    {Math.round((1 - product.discount) * 100)}% {t('product.off')}
  </span>
) : null}

// ✅ 推荐：使用 && 操作符
{showCategory && (
  <p className="text-sm text-gray-500">
    {t(`category.${product.category}`)}
  </p>
)}
```

#### 5. 事件处理
```tsx
// ✅ 推荐：明确的事件类型
const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  // 处理提交
};

const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  e.stopPropagation();
  // 处理点击
};
```

---

## CSS/Tailwind 规则

### 🎨 Tailwind CSS 使用规范

#### 1. 类名组织
```tsx
// ✅ 推荐：按功能分组类名
<div className={`
  bg-white rounded-xl shadow-sm           // 背景和边框
  hover:shadow-lg transition-all duration-300   // 悬停效果
  border border-gray-100 overflow-hidden        // 边框和溢出
  group ${className}                            // 组合和动态类名
`}>

// ✅ 推荐：响应式设计
<div className="w-full h-48 bg-gray-100 rounded-lg overflow-hidden mb-4 group-hover:bg-gray-200 transition">

// ✅ 推荐：状态类名
<span className={`text-xs px-2 py-1 rounded-full font-medium ${
  product.stock > 10 
    ? 'bg-green-100 text-green-800' 
    : product.stock > 0 
      ? 'bg-yellow-100 text-yellow-800' 
      : 'bg-red-100 text-red-800'
}`}>
```

#### 2. 全局样式
```css
/* ✅ 推荐：globals.css 结构 */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* 自定义工具类 */
@layer utilities {
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}
```

---

## 文件和目录结构规则

### 📁 目录组织
```
app/
├── components/          # 可复用组件
│   ├── ProductCard.tsx
│   ├── Navbar.tsx
│   └── ...
├── contexts/           # React Context
│   └── LanguageContext.tsx
├── data/              # 静态数据
│   └── products.ts
├── utils/             # 工具函数
│   ├── api.ts
│   ├── cart.ts
│   └── ...
├── (pages)/           # 页面目录
│   ├── page.tsx       # 首页
│   ├── products/
│   │   └── page.tsx
│   └── ...
└── globals.css        # 全局样式
```

### 📝 文件命名规则
```
✅ 推荐的文件命名：
- ProductCard.tsx      (React 组件：PascalCase)
- useLanguage.tsx      (自定义 Hook：camelCase)
- api.ts              (工具函数：camelCase)
- products.ts         (数据文件：camelCase)
- globals.css         (样式文件：kebab-case)

❌ 避免的命名：
- productcard.tsx
- Product-Card.tsx
- PRODUCTCARD.tsx
```

---

## 命名规范

### 🏷️ 变量和函数命名
```typescript
// ✅ 推荐：descriptive camelCase
const isLoading = false;
const productList = [];
const handleSubmit = () => {};
const getCurrentUser = () => {};

// ✅ 推荐：布尔值使用 is/has/can 前缀
const isVisible = true;
const hasPermission = false;
const canEdit = true;

// ✅ 推荐：事件处理函数使用 handle 前缀
const handleClick = () => {};
const handleSubmit = () => {};
const handleToggle = () => {};
```

### 🎯 组件和接口命名
```typescript
// ✅ 推荐：组件使用 PascalCase
export default function ProductCard() {}
export function LanguageToggle() {}

// ✅ 推荐：接口使用 PascalCase
interface Product {}
interface ProductCardProps {}
interface ApiResponse<T> {}

// ✅ 推荐：类型别名
export type Language = 'zh' | 'en';
export type SortOption = 'name' | 'price-low' | 'price-high';
```

---

## 代码格式化规则

### ⚙️ 基本格式化
```typescript
// ✅ 推荐：适当的空行分隔
export default function Component() {
  const [state, setState] = useState(false);
  const { language, t } = useLanguage();

  useEffect(() => {
    // effect logic
  }, []);

  const handleAction = () => {
    // action logic
  };

  return (
    <div>
      {/* JSX content */}
    </div>
  );
}
```

### 📐 缩进和空格
```typescript
// ✅ 推荐：2空格缩进
if (condition) {
  doSomething();
}

// ✅ 推荐：对象和数组格式化
const config = {
  name: 'value',
  items: [
    'item1',
    'item2',
  ],
};
```

---

## 导入和导出规则

### 📦 导入规范
```typescript
// ✅ 推荐：默认导入
import React from 'react';
import Link from 'next/link';

// ✅ 推荐：命名导入
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

// ✅ 推荐：类型导入
import type { Metadata } from 'next';
import type { Product } from '../types';
```

### 📤 导出规范
```typescript
// ✅ 推荐：默认导出 (组件)
export default function ProductCard() {}

// ✅ 推荐：命名导出 (工具函数)
export const addToCart = () => {};
export const removeFromCart = () => {};

// ✅ 推荐：类型导出
export type { Product, ProductCardProps };
export interface ApiResponse<T> {
  data: T;
  status: number;
}
```

---

## 🚀 最佳实践总结

### 核心原则
1. **始终使用 TypeScript** - 所有 `.js` 文件应该是 `.ts` 或 `.tsx`
2. **'use client' 指令** - 客户端组件必须声明
3. **错误处理** - 所有异步操作都要有 try-catch
4. **类型安全** - 为所有 props 和状态定义类型
5. **多语言支持** - 使用 `t()` 函数进行文本翻译
6. **响应式设计** - 使用 Tailwind 响应式类名
7. **可访问性** - 添加适当的 aria 标签和语义化 HTML

### 性能原则
8. **组件优化** - 使用 React.memo、useMemo、useCallback 避免不必要的重渲染
9. **懒加载** - 大型组件使用 React.lazy 进行代码分割
10. **图片优化** - 使用 Next.js Image 组件，添加 loading="lazy"
11. **状态管理** - 避免过深的状态嵌套，使用专门的状态管理工具

### 安全原则
12. **输入验证** - 所有用户输入都要进行验证和清理
13. **密码安全** - 使用 bcrypt 等库进行密码哈希
14. **XSS 防护** - 对 HTML 内容进行清理
15. **数据验证** - 使用 Zod 等库进行运行时类型检查

### 代码质量原则
16. **单一职责** - 每个组件只负责一个功能
17. **DRY 原则** - 避免重复代码，提取公共逻辑到 hooks
18. **错误边界** - 使用 ErrorBoundary 组件捕获和处理错误
19. **测试覆盖** - 为关键功能编写单元测试和集成测试

这份规范基于您项目的现有代码风格制定，结合了现代 React 和 Next.js 最佳实践，可以确保团队代码的一致性、性能和可维护性。 