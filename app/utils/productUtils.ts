import { Language } from '../contexts/LanguageContext';

// 获取产品描述的辅助函数
export function getProductDescription(
  description: string | { zh: string; en: string },
  language: Language
): string {
  if (typeof description === 'object') {
    return description[language] || description.zh;
  }
  return description;
}

// 搜索匹配描述的辅助函数
export function searchInDescription(
  description: string | { zh: string; en: string },
  searchTerm: string
): boolean {
  if (typeof description === 'object') {
    return description.zh.toLowerCase().includes(searchTerm.toLowerCase()) ||
           description.en.toLowerCase().includes(searchTerm.toLowerCase());
  }
  return description.toLowerCase().includes(searchTerm.toLowerCase());
} 