// 预设测试用户
export const testUsers = [
  {
    id: 'user_test_001',
    email: 'test@techstore.com',
    password: '123456',
    role: 'customer' as const,
    name: 'Test User',
    createdAt: '2024-01-01T00:00:00.000Z'
  },
  {
    id: 'user_demo_002',
    email: 'demo@techstore.com',
    password: 'demo123',
    role: 'customer' as const,
    name: 'Demo User',
    createdAt: '2024-01-01T00:00:00.000Z'
  }
];

// 初始化测试用户
export function initializeTestUsers() {
  if (typeof window === 'undefined') return;
  
  const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
  
  if (existingUsers.length === 0) {
    // 首次初始化测试用户
    localStorage.setItem('users', JSON.stringify(testUsers));
  } else {
    // 检查是否缺少测试用户，如果缺少则添加（但不覆盖现有用户）
    const hasTestUser = existingUsers.some((user: any) => user.email === 'test@techstore.com');
    const hasDemoUser = existingUsers.some((user: any) => user.email === 'demo@techstore.com');
    
    let needsUpdate = false;
    let updatedUsers = [...existingUsers];
    
    if (!hasTestUser) {
      updatedUsers.push(testUsers[0]);
      needsUpdate = true;
    }
    
    if (!hasDemoUser) {
      updatedUsers.push(testUsers[1]);
      needsUpdate = true;
    }
    
    if (needsUpdate) {
      localStorage.setItem('users', JSON.stringify(updatedUsers));
    }
  }
}

// 获取用户信息
export function getUserByEmail(email: string) {
  if (typeof window === 'undefined') return null;
  
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  return users.find((user: any) => user.email === email) || null;
} 