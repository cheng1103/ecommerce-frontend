import { products } from '../data/products';
import { getViewHistory } from './history';
import { getWishlist } from './cart';
import { searchInDescription } from './productUtils';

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
}

interface UserBehavior {
  viewedProducts: string[];
  wishlistedProducts: string[];
  purchasedProducts: string[];
  searchHistory: string[];
}

// 获取用户行为数据
export function getUserBehavior(): UserBehavior {
  const viewedProducts = getViewHistory().map(item => item.id);
  const wishlistedProducts = getWishlist().map(item => item.id);
  
  // 从localStorage获取搜索历史和购买历史
  const searchHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');
  const purchasedProducts = JSON.parse(localStorage.getItem('purchaseHistory') || '[]');
  
  return {
    viewedProducts,
    wishlistedProducts,
    purchasedProducts,
    searchHistory
  };
}

// 基于内容的推荐（根据产品相似性）
export function getContentBasedRecommendations(
  targetProductId: string,
  limit: number = 4
): Product[] {
  const targetProduct = products.find(p => p.id === targetProductId);
  if (!targetProduct) return [];

  // 计算产品相似度
  const similarities = products
    .filter(p => p.id !== targetProductId && p.stock > 0)
    .map(product => {
      let score = 0;
      
      // 相同分类加分
      if (product.category === targetProduct.category) score += 40;
      
      // 相同品牌加分
      if (product.brand && targetProduct.brand && product.brand === targetProduct.brand) score += 30;
      
      // 价格相近加分
      const priceDiff = Math.abs(product.price - targetProduct.price);
      const priceScore = Math.max(0, 20 - (priceDiff / targetProduct.price) * 20);
      score += priceScore;
      
      // 描述关键词匹配加分
      const targetKeywords = extractKeywords(targetProduct);
      const productKeywords = extractKeywords(product);
      const keywordMatch = targetKeywords.filter(k => productKeywords.includes(k)).length;
      score += keywordMatch * 5;
      
      return { product, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.product);

  return similarities;
}

// 协同过滤推荐（根据用户行为）
export function getCollaborativeRecommendations(limit: number = 4): Product[] {
  const userBehavior = getUserBehavior();
  const { viewedProducts, wishlistedProducts } = userBehavior;
  
  // 获取用户感兴趣的分类
  const interestedCategories = [...viewedProducts, ...wishlistedProducts]
    .map(productId => products.find(p => p.id === productId)?.category)
    .filter(Boolean) as string[];
  
  const categoryCount = interestedCategories.reduce((acc, category) => {
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  // 推荐用户感兴趣分类中的热门产品
  const recommendations = products
    .filter(product => 
      product.stock > 0 && 
      !viewedProducts.includes(product.id) &&
      categoryCount[product.category]
    )
    .sort((a, b) => {
      const aScore = (categoryCount[a.category] || 0) * (a.featured ? 2 : 1);
      const bScore = (categoryCount[b.category] || 0) * (b.featured ? 2 : 1);
      return bScore - aScore;
    })
    .slice(0, limit);
    
  return recommendations;
}

// 热门推荐（基于产品热度）
export function getTrendingRecommendations(limit: number = 4): Product[] {
  // 模拟热度计算：特色产品 + 折扣产品 + 库存充足的产品
  return products
    .filter(product => product.stock > 0)
    .sort((a, b) => {
      let aScore = 0;
      let bScore = 0;
      
      // 特色产品加分
      if (a.featured) aScore += 30;
      if (b.featured) bScore += 30;
      
      // 折扣产品加分
      if (a.discount) aScore += (1 - a.discount) * 20;
      if (b.discount) bScore += (1 - b.discount) * 20;
      
      // 库存充足加分
      aScore += Math.min(a.stock, 20);
      bScore += Math.min(b.stock, 20);
      
      return bScore - aScore;
    })
    .slice(0, limit);
}

// 基于搜索的推荐
export function getSearchBasedRecommendations(
  searchTerm: string,
  limit: number = 4
): Product[] {
  if (!searchTerm.trim()) return getTrendingRecommendations(limit);
  
  const searchLower = searchTerm.toLowerCase();
  
  return products
    .filter(product => product.stock > 0)
    .map(product => {
      let score = 0;
      
      // 产品名称匹配
      if (product.name.toLowerCase().includes(searchLower)) score += 50;
      
      // 分类匹配
      if (product.category.toLowerCase().includes(searchLower)) score += 30;
      
      // 品牌匹配
      if (product.brand?.toLowerCase().includes(searchLower)) score += 30;
      
      // 描述匹配
      if (searchInDescription(product.description, searchTerm)) score += 20;
      
      return { product, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.product);
}

// 混合推荐算法
export function getHybridRecommendations(
  productId?: string,
  searchTerm?: string,
  limit: number = 8
): Product[] {
  let recommendations: Product[] = [];
  
  if (searchTerm) {
    // 基于搜索的推荐
    recommendations = getSearchBasedRecommendations(searchTerm, limit);
  } else if (productId) {
    // 基于内容的推荐
    const contentBased = getContentBasedRecommendations(productId, Math.ceil(limit / 2));
    const collaborative = getCollaborativeRecommendations(Math.floor(limit / 2));
    recommendations = [...contentBased, ...collaborative];
  } else {
    // 混合推荐：协同过滤 + 热门推荐
    const collaborative = getCollaborativeRecommendations(Math.ceil(limit / 2));
    const trending = getTrendingRecommendations(Math.floor(limit / 2));
    recommendations = [...collaborative, ...trending];
  }
  
  // 去重并确保不超过限制
  const uniqueRecommendations = recommendations.filter((product, index, arr) => 
    arr.findIndex(p => p.id === product.id) === index
  );
  
  return uniqueRecommendations.slice(0, limit);
}

// 提取产品关键词（辅助函数）
function extractKeywords(product: Product): string[] {
  const keywords: string[] = [];
  
  // 从产品名称提取
  keywords.push(...product.name.toLowerCase().split(/\s+/));
  
  // 从描述提取
  let descriptionText = '';
  if (typeof product.description === 'object') {
    descriptionText = product.description.zh + ' ' + product.description.en;
  } else {
    descriptionText = product.description;
  }
  
  const descWords = descriptionText.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2);
  
  keywords.push(...descWords);
  
  // 添加分类和品牌
  keywords.push(product.category.toLowerCase());
  if (product.brand) keywords.push(product.brand.toLowerCase());
  
  // 去重
  const uniqueKeywords = keywords.filter((keyword, index) => keywords.indexOf(keyword) === index);
  return uniqueKeywords;
}

// 保存搜索历史
export function saveSearchHistory(searchTerm: string): void {
  if (!searchTerm.trim()) return;
  
  const history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
  const filteredHistory = history.filter((term: string) => term !== searchTerm);
  const newHistory = [searchTerm, ...filteredHistory].slice(0, 10); // 保留最近10次搜索
  
  localStorage.setItem('searchHistory', JSON.stringify(newHistory));
}

// 获取搜索历史
export function getSearchHistory(): string[] {
  return JSON.parse(localStorage.getItem('searchHistory') || '[]');
}

// 获取用户的个性化推荐（主要接口）
export function getPersonalizedRecommendations(
  context?: {
    currentProductId?: string;
    searchTerm?: string;
    category?: string;
  },
  limit: number = 8
): Product[] {
  const { currentProductId, searchTerm, category } = context || {};
  
  if (category) {
    // 基于分类的推荐
    return products
      .filter(p => p.category === category && p.stock > 0 && p.id !== currentProductId)
      .sort((a, b) => {
        let aScore = a.featured ? 20 : 0;
        let bScore = b.featured ? 20 : 0;
        
        if (a.discount) aScore += (1 - a.discount) * 10;
        if (b.discount) bScore += (1 - b.discount) * 10;
        
        return bScore - aScore;
      })
      .slice(0, limit);
  }
  
  return getHybridRecommendations(currentProductId, searchTerm, limit);
} 