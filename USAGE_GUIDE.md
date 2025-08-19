# TechStore 电商系统使用指南

## 🚀 快速开始

### 测试账号
系统已预设以下测试账号，可直接登录：

| 邮箱 | 密码 | 说明 |
|------|------|------|
| `test@techstore.com` | `123456` | 测试用户账号 |
| `demo@techstore.com` | `demo123` | 演示用户账号 |

### 启动项目
```bash
npm run dev
```
访问 `http://localhost:3000`

---

## 🛍️ 功能特性

### ✅ 已实现功能

#### 🔐 用户系统
- ✅ 用户注册/登录
- ✅ 多语言支持（中文/英文）
- ✅ 预设测试账号
- ✅ 用户个人资料管理

#### 🛒 购物功能
- ✅ 产品浏览和搜索
- ✅ 产品分类筛选
- ✅ 购物车管理
- ✅ 愿望清单功能
- ✅ 浏览历史记录

#### 💳 支付系统
- ✅ **PayPal 集成支付**
- ✅ 完整的结账流程
- ✅ 地址管理
- ✅ 订单确认

#### 📦 订单管理
- ✅ 订单创建和跟踪
- ✅ 订单状态管理
- ✅ 订单历史查看
- ✅ 订单取消功能

#### 🏪 库存管理
- ✅ 实时库存跟踪
- ✅ 库存预留机制
- ✅ 低库存警告
- ✅ 库存统计

#### 🎨 用户体验
- ✅ 响应式设计
- ✅ 现代化 UI (Tailwind CSS)
- ✅ 产品图片画廊
- ✅ 实时通知 (Toast)

---

## 🔧 技术架构

### 前端技术栈
- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **支付**: PayPal SDK
- **通知**: React Toastify
- **状态管理**: localStorage + React Context

### 项目结构
```
app/
├── components/          # 可复用组件
│   ├── ProductCard.tsx
│   ├── PayPalPayment.tsx
│   ├── AddressForm.tsx
│   └── ...
├── contexts/           # React Context
│   └── LanguageContext.tsx
├── utils/             # 工具函数
│   ├── inventory.ts   # 库存管理
│   ├── orderManager.ts # 订单管理
│   ├── cart.ts        # 购物车工具
│   └── testUsers.ts   # 测试用户
├── checkout/          # 结账页面
├── orders/           # 订单管理
├── products/         # 产品页面
└── data/            # 静态数据
    └── products.ts
```

---

## 💰 PayPal 支付配置

### 当前配置
- 使用 PayPal 沙盒环境
- 支持 MYR 货币（马来西亚林吉特）
- 专为马来西亚市场设计

### 如何配置真实 PayPal
1. 访问 [PayPal Developer](https://developer.paypal.com/)
2. 创建应用获取 Client ID
3. 在 `app/checkout/page.tsx` 中替换：
```typescript
const paypalOptions = {
  clientId: "YOUR_REAL_PAYPAL_CLIENT_ID",
  currency: "MYR",
  intent: "capture"
};
```

---

## 📋 完整功能清单

### 🛍️ 电商核心功能

#### ✅ 产品管理
- [x] 产品展示（16个预设产品）
- [x] 产品分类（Electronics, Fashion, Home）
- [x] 产品搜索和筛选
- [x] 产品详情页
- [x] 产品图片展示
- [x] 产品评价系统
- [x] 库存实时显示

#### ✅ 购物流程
- [x] 加入购物车
- [x] 购物车管理（增删改查）
- [x] 优惠券系统
- [x] 运费计算
- [x] 税费计算
- [x] 地址管理
- [x] PayPal 支付
- [x] 订单确认

#### ✅ 用户功能
- [x] 用户注册/登录
- [x] 个人资料管理
- [x] 订单历史
- [x] 愿望清单
- [x] 浏览历史
- [x] 地址簿管理

#### ✅ 订单系统
- [x] 订单创建
- [x] 订单状态跟踪
- [x] 支付状态管理
- [x] 订单取消
- [x] 物流追踪号
- [x] 订单统计

#### ✅ 库存系统
- [x] 库存实时跟踪
- [x] 购物车库存预留
- [x] 支付确认后库存扣减
- [x] 低库存警告
- [x] 缺货处理

---

## 🔍 缺失功能分析

### 📊 可能需要补充的功能

#### 🏪 高级电商功能
- [ ] 产品变体（尺寸、颜色）
- [ ] 批量折扣
- [ ] 会员等级系统
- [ ] 积分系统
- [ ] 商品推荐算法

#### 📈 分析和报告
- [ ] 销售数据分析
- [ ] 用户行为分析
- [ ] 库存报告
- [ ] 财务报表

#### 🔔 通知系统
- [ ] 邮件通知
- [ ] 短信通知
- [ ] 推送通知
- [ ] 库存警告通知

#### 🎯 营销工具
- [ ] 促销活动管理
- [ ] 邮件营销
- [ ] 社交媒体集成
- [ ] SEO 优化

#### 🛡️ 安全增强
- [ ] 密码加密 (bcrypt)
- [ ] JWT 认证
- [ ] CSRF 保护
- [ ] XSS 防护

---

## 🚀 部署建议

### 推荐部署平台
1. **Vercel** - 最适合 Next.js 项目
2. **Netlify** - 静态站点托管
3. **Railway** - 全栈应用部署
4. **AWS/Azure** - 企业级部署

### 环境变量设置
```bash
NEXT_PUBLIC_PAYPAL_CLIENT_ID=your_paypal_client_id
NEXT_PUBLIC_API_URL=your_api_url
```

---

## 🧪 测试指南

### 手动测试流程
1. **注册/登录测试**
   - 使用测试账号登录
   - 测试注册新用户

2. **购物流程测试**
   - 浏览产品 → 加入购物车 → 结账 → 支付

3. **PayPal 支付测试**
   - 使用 PayPal 沙盒账号测试支付流程

4. **订单管理测试**
   - 查看订单状态
   - 测试订单取消

---

## 📞 支持和维护

### 常见问题
1. **PayPal 支付失败**
   - 检查网络连接
   - 确认沙盒账号配置

2. **库存显示错误**
   - 清空浏览器 localStorage
   - 刷新页面重新初始化

3. **多语言切换问题**
   - 检查 localStorage 中的语言设置

### 技术支持
- 查看控制台错误信息
- 检查网络请求状态
- 验证 localStorage 数据完整性

这个电商系统已经包含了完整的核心功能，是一个功能完备的在线购物平台！🎉 