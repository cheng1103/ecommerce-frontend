import { 
  User, 
  Product, 
  CartItem, 
  Order, 
  Address, 
  InventoryItem, 
  Coupon,
  ValidationResult,
  LoginForm,
  RegisterForm,
  AddressForm
} from '../types';

// 基础验证函数
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[\+]?[\d\s\-\(\)]{10,}$/;
  return phoneRegex.test(phone);
}

export function isValidPostalCode(postalCode: string): boolean {
  return postalCode.length >= 5;
}

// 数据验证函数
export function validateUser(data: any): ValidationResult<User> {
  if (!data || typeof data !== 'object') {
    return { success: false, error: '无效的用户数据' };
  }

  const errors: string[] = [];

  if (!data.id || typeof data.id !== 'string') {
    errors.push('用户ID不能为空');
  }

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('请输入有效的邮箱地址');
  }

  if (!data.password || !isValidPassword(data.password)) {
    errors.push('密码至少需要6个字符');
  }

  if (!['customer', 'admin'].includes(data.role)) {
    errors.push('用户角色必须是customer或admin');
  }

  if (!data.createdAt || !isValidDate(data.createdAt)) {
    errors.push('创建时间格式不正确');
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join(', ') };
  }

  return { success: true, data: data as User };
}

export function validateProduct(data: any): ValidationResult<Product> {
  if (!data || typeof data !== 'object') {
    return { success: false, error: '无效的产品数据' };
  }

  const errors: string[] = [];

  if (!data.id || typeof data.id !== 'string') {
    errors.push('产品ID不能为空');
  }

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.push('产品名称不能为空');
  }

  if (typeof data.price !== 'number' || data.price <= 0) {
    errors.push('价格必须大于0');
  }

  if (!data.category || typeof data.category !== 'string') {
    errors.push('产品分类不能为空');
  }

  if (typeof data.stock !== 'number' || data.stock < 0) {
    errors.push('库存不能小于0');
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join(', ') };
  }

  return { success: true, data: data as Product };
}

export function validateCartItem(data: any): ValidationResult<CartItem> {
  const productValidation = validateProduct(data);
  if (!productValidation.success) {
    return { success: false, error: productValidation.error };
  }

  const errors: string[] = [];

  if (typeof data.quantity !== 'number' || data.quantity <= 0) {
    errors.push('数量必须大于0');
  }

  if (!data.addedAt || !isValidDate(data.addedAt)) {
    errors.push('添加时间格式不正确');
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join(', ') };
  }

  return { success: true, data: data as CartItem };
}

export function validateOrder(data: any): ValidationResult<Order> {
  if (!data || typeof data !== 'object') {
    return { success: false, error: '无效的订单数据' };
  }

  const errors: string[] = [];

  if (!data.id || typeof data.id !== 'string') {
    errors.push('订单ID不能为空');
  }

  if (!data.orderNumber || typeof data.orderNumber !== 'string') {
    errors.push('订单号不能为空');
  }

  if (!data.userEmail || !isValidEmail(data.userEmail)) {
    errors.push('用户邮箱格式不正确');
  }

  if (!Array.isArray(data.items) || data.items.length === 0) {
    errors.push('订单必须包含至少一个商品');
  }

  if (typeof data.total !== 'number' || data.total <= 0) {
    errors.push('总金额必须大于0');
  }

  if (!data.createdAt || !isValidDate(data.createdAt)) {
    errors.push('创建时间格式不正确');
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join(', ') };
  }

  return { success: true, data: data as Order };
}

export function validateAddress(data: any): ValidationResult<Address> {
  if (!data || typeof data !== 'object') {
    return { success: false, error: '无效的地址数据' };
  }

  const errors: string[] = [];

  if (!data.id || typeof data.id !== 'string') {
    errors.push('地址ID不能为空');
  }

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.push('收货人姓名不能为空');
  }

  if (!data.phone || !isValidPhone(data.phone)) {
    errors.push('请输入有效的手机号码');
  }

  if (!data.address || typeof data.address !== 'string' || data.address.trim().length < 5) {
    errors.push('详细地址至少需要5个字符');
  }

  if (!data.city || typeof data.city !== 'string' || data.city.trim().length === 0) {
    errors.push('城市不能为空');
  }

  if (!data.postalCode || !isValidPostalCode(data.postalCode)) {
    errors.push('邮政编码至少需要5位');
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join(', ') };
  }

  return { success: true, data: data as Address };
}

export function validateLoginForm(data: any): ValidationResult<LoginForm> {
  if (!data || typeof data !== 'object') {
    return { success: false, error: '无效的登录数据' };
  }

  const errors: string[] = [];

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('请输入有效的邮箱地址');
  }

  if (!data.password || typeof data.password !== 'string' || data.password.length === 0) {
    errors.push('密码不能为空');
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join(', ') };
  }

  return { success: true, data: data as LoginForm };
}

export function validateRegisterForm(data: any): ValidationResult<RegisterForm> {
  if (!data || typeof data !== 'object') {
    return { success: false, error: '无效的注册数据' };
  }

  const errors: string[] = [];

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('请输入有效的邮箱地址');
  }

  if (!data.password || !isValidPassword(data.password)) {
    errors.push('密码至少需要6个字符');
  }

  if (data.password !== data.confirmPassword) {
    errors.push('两次输入的密码不一致');
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join(', ') };
  }

  return { success: true, data: data as RegisterForm };
}

export function validateAddressForm(data: any): ValidationResult<AddressForm> {
  if (!data || typeof data !== 'object') {
    return { success: false, error: '无效的地址表单数据' };
  }

  const errors: string[] = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.push('收货人姓名不能为空');
  }

  if (!data.phone || !isValidPhone(data.phone)) {
    errors.push('请输入有效的手机号码');
  }

  if (!data.address || typeof data.address !== 'string' || data.address.trim().length < 5) {
    errors.push('详细地址至少需要5个字符');
  }

  if (!data.city || typeof data.city !== 'string' || data.city.trim().length === 0) {
    errors.push('城市不能为空');
  }

  if (!data.postalCode || !isValidPostalCode(data.postalCode)) {
    errors.push('邮政编码至少需要5位');
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join(', ') };
  }

  return { success: true, data: data as AddressForm };
}

// 数据清理函数
export function sanitizeString(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}

export function sanitizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// 密码强度验证
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  score: number;
  feedback: string[];
} {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push('密码至少需要8个字符');
  }

  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('至少包含一个大写字母');
  }

  if (/[a-z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('至少包含一个小写字母');
  }

  if (/\d/.test(password)) {
    score += 1;
  } else {
    feedback.push('至少包含一个数字');
  }

  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    score += 1;
  } else {
    feedback.push('至少包含一个特殊字符');
  }

  return {
    isValid: score >= 4,
    score,
    feedback,
  };
}

// 辅助函数
function isValidDate(dateString: string): boolean {
  const date = new Date(dateString);
  return !isNaN(date.getTime());
}

// 数组验证函数
export function validateArray<T>(
  data: any[], 
  validator: (item: any) => ValidationResult<T>
): ValidationResult<T[]> {
  if (!Array.isArray(data)) {
    return { success: false, error: '数据必须是数组' };
  }

  const validatedItems: T[] = [];
  const errors: string[] = [];

  for (let i = 0; i < data.length; i++) {
    const result = validator(data[i]);
    if (result.success && result.data) {
      validatedItems.push(result.data);
    } else {
      errors.push(`项目 ${i + 1}: ${result.error}`);
    }
  }

  if (errors.length > 0) {
    return { success: false, error: errors.join('; ') };
  }

  return { success: true, data: validatedItems };
} 