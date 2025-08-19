// 浏览历史管理

export interface ViewedProduct {
  id: string;
  name: string;
  price: number;
  category: string;
  viewedAt: string;
}

// 获取浏览历史
export function getViewHistory(): ViewedProduct[] {
  if (typeof window === 'undefined') return [];
  return JSON.parse(localStorage.getItem('viewHistory') || '[]');
}

// 添加到浏览历史
export function addToViewHistory(product: any) {
  if (typeof window === 'undefined') return;
  
  const history = getViewHistory();
  const viewedProduct: ViewedProduct = {
    id: product.id,
    name: product.name,
    price: product.price,
    category: product.category,
    viewedAt: new Date().toISOString(),
  };
  
  // 移除之前的相同产品
  const filtered = history.filter(item => item.id !== product.id);
  
  // 添加到最前面
  const newHistory = [viewedProduct, ...filtered];
  
  // 限制历史记录数量为20个
  const limitedHistory = newHistory.slice(0, 20);
  
  localStorage.setItem('viewHistory', JSON.stringify(limitedHistory));
}

// 清空浏览历史
export function clearViewHistory() {
  if (typeof window === 'undefined') return;
  localStorage.setItem('viewHistory', '[]');
}

// 移除特定产品从历史
export function removeFromViewHistory(productId: string) {
  if (typeof window === 'undefined') return;
  const history = getViewHistory();
  const filtered = history.filter(item => item.id !== productId);
  localStorage.setItem('viewHistory', JSON.stringify(filtered));
} 