# 电商平台后端架构建议

## 🎯 **推荐技术栈**

### **Option 1: Node.js + Express (推荐新手)**
```typescript
// 依赖包
{
  "express": "^4.18.2",
  "mongoose": "^7.0.0",         // MongoDB ORM
  "jsonwebtoken": "^9.0.0",     // JWT认证
  "bcryptjs": "^2.4.3",         // 密码加密
  "multer": "^1.4.5",           // 文件上传
  "cors": "^2.8.5",             // 跨域处理
  "helmet": "^6.0.1",           // 安全中间件
  "express-rate-limit": "^6.7.0", // 限流
  "joi": "^17.8.3",             // 数据验证
  "nodemailer": "^6.9.1",       // 邮件发送
  "stripe": "^11.16.0",         // 支付集成
  "cloudinary": "^1.35.0"       // 图片云存储
}
```

### **Option 2: Python + FastAPI (推荐高性能)**
```python
# requirements.txt
fastapi==0.95.1
uvicorn==0.21.1
sqlalchemy==2.0.7
alembic==1.10.2
psycopg2-binary==2.9.5
pydantic==1.10.7
python-jose==3.3.0
passlib==1.7.4
python-multipart==0.0.6
pillow==9.5.0
redis==4.5.4
celery==5.2.7
stripe==5.4.0
```

### **Option 3: Java + Spring Boot (推荐企业级)**
```xml
<!-- Maven dependencies -->
<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security</artifactId>
    </dependency>
    <dependency>
        <groupId>mysql</groupId>
        <artifactId>mysql-connector-java</artifactId>
    </dependency>
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt</artifactId>
    </dependency>
</dependencies>
```

## 📊 **数据库设计**

### **用户表 (users)**
```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    email_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    role ENUM('customer', 'admin', 'vendor') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### **产品表 (products)**
```sql
CREATE TABLE products (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    compare_price DECIMAL(10,2),
    cost_price DECIMAL(10,2),
    sku VARCHAR(100) UNIQUE,
    barcode VARCHAR(100),
    stock_quantity INT DEFAULT 0,
    track_inventory BOOLEAN DEFAULT TRUE,
    weight DECIMAL(8,2),
    dimensions JSON,
    category_id BIGINT,
    brand_id BIGINT,
    vendor_id BIGINT,
    status ENUM('active', 'draft', 'archived') DEFAULT 'draft',
    featured BOOLEAN DEFAULT FALSE,
    seo_title VARCHAR(255),
    seo_description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (brand_id) REFERENCES brands(id),
    FOREIGN KEY (vendor_id) REFERENCES users(id)
);
```

### **订单表 (orders)**
```sql
CREATE TABLE orders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    user_id BIGINT NOT NULL,
    status ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded') DEFAULT 'pending',
    payment_status ENUM('pending', 'paid', 'failed', 'refunded') DEFAULT 'pending',
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    shipping_amount DECIMAL(10,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'MYR',
    shipping_address JSON,
    billing_address JSON,
    notes TEXT,
    tracking_number VARCHAR(100),
    shipped_at TIMESTAMP NULL,
    delivered_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## 🔧 **API 设计规范**

### **RESTful API 端点**
```typescript
// 用户认证
POST   /api/auth/register          // 用户注册
POST   /api/auth/login             // 用户登录
POST   /api/auth/logout            // 用户登出
POST   /api/auth/refresh           // 刷新token
POST   /api/auth/forgot-password   // 忘记密码
POST   /api/auth/reset-password    // 重置密码
GET    /api/auth/verify-email      // 邮箱验证

// 用户管理
GET    /api/users/profile          // 获取用户信息
PUT    /api/users/profile          // 更新用户信息
POST   /api/users/avatar           // 上传头像
GET    /api/users/addresses        // 获取地址列表
POST   /api/users/addresses        // 添加地址
PUT    /api/users/addresses/:id    // 更新地址
DELETE /api/users/addresses/:id    // 删除地址

// 产品管理
GET    /api/products               // 获取产品列表
GET    /api/products/:id           // 获取产品详情
POST   /api/products               // 创建产品 (admin)
PUT    /api/products/:id           // 更新产品 (admin)
DELETE /api/products/:id           // 删除产品 (admin)
GET    /api/products/search        // 搜索产品
GET    /api/products/categories/:category // 分类产品

// 购物车
GET    /api/cart                   // 获取购物车
POST   /api/cart/items             // 添加商品到购物车
PUT    /api/cart/items/:id         // 更新购物车商品
DELETE /api/cart/items/:id         // 删除购物车商品
DELETE /api/cart                   // 清空购物车

// 订单管理
GET    /api/orders                 // 获取订单列表
GET    /api/orders/:id             // 获取订单详情
POST   /api/orders                 // 创建订单
PUT    /api/orders/:id/cancel      // 取消订单
GET    /api/orders/:id/track       // 订单追踪

// 支付
POST   /api/payments/intent        // 创建支付意图
POST   /api/payments/confirm       // 确认支付
POST   /api/payments/webhook       // 支付回调

// 评价
GET    /api/reviews/product/:id    // 获取产品评价
POST   /api/reviews                // 添加评价
PUT    /api/reviews/:id            // 更新评价
DELETE /api/reviews/:id            // 删除评价

// 优惠券
GET    /api/coupons                // 获取可用优惠券
POST   /api/coupons/validate       // 验证优惠券
POST   /api/coupons                // 创建优惠券 (admin)

// 文件上传
POST   /api/upload/image           // 上传图片
POST   /api/upload/multiple        // 批量上传
DELETE /api/upload/:id             // 删除文件
```

## 🛡️ **安全措施**

### **认证与授权**
```typescript
// JWT Token 结构
interface JWTPayload {
  userId: string;
  email: string;
  role: 'customer' | 'admin' | 'vendor';
  iat: number;
  exp: number;
}

// 权限中间件
const requireAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const requireRole = (roles: string[]) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }
  next();
};
```

### **数据验证**
```typescript
// 使用 Joi 进行数据验证
const productSchema = Joi.object({
  name: Joi.string().min(3).max(255).required(),
  description: Joi.string().max(2000),
  price: Joi.number().positive().required(),
  stock: Joi.number().integer().min(0).required(),
  category_id: Joi.number().integer().positive().required(),
});
```

## 📈 **性能优化**

### **缓存策略**
```typescript
// Redis 缓存
const redis = require('redis');
const client = redis.createClient();

// 产品缓存
const getCachedProduct = async (productId) => {
  const cached = await client.get(`product:${productId}`);
  if (cached) {
    return JSON.parse(cached);
  }
  
  const product = await Product.findById(productId);
  await client.setex(`product:${productId}`, 3600, JSON.stringify(product));
  return product;
};
```

### **数据库优化**
```sql
-- 重要索引
CREATE INDEX idx_products_category ON products(category_id, status);
CREATE INDEX idx_products_featured ON products(featured, status);
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
CREATE INDEX idx_orders_created ON orders(created_at);
```

## 🔄 **第三方集成**

### **支付集成 (Stripe)**
```typescript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

const createPaymentIntent = async (amount, currency = 'myr') => {
  return await stripe.paymentIntents.create({
    amount: amount * 100, // 转换为分
    currency,
    automatic_payment_methods: {
      enabled: true,
    },
  });
};
```

### **邮件服务**
```typescript
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST,
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendOrderConfirmation = async (email, orderData) => {
  await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to: email,
    subject: `Order Confirmation - ${orderData.orderNumber}`,
    html: orderConfirmationTemplate(orderData),
  });
};
```

## 📊 **监控与日志**

### **错误处理**
```typescript
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      details: err.details,
    });
  }
  
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      error: 'Unauthorized',
    });
  }
  
  res.status(500).json({
    error: 'Internal Server Error',
    requestId: req.id,
  });
};
```

## 🚀 **部署建议**

### **云服务选择**
1. **AWS**: 完整生态系统，适合大型项目
2. **Digital Ocean**: 性价比高，适合中小型项目
3. **Vercel**: 对 Next.js 友好，适合全栈应用
4. **Railway**: 简单易用，适合快速部署

### **Docker 配置**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3001

CMD ["npm", "start"]
```

这个后端架构可以支持您的电商平台的所有功能需求，并且具有良好的扩展性和安全性。 