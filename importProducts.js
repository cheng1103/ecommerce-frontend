const axios = require('axios');
const products = [
  { name: 'iPhone 14 Pro', price: 5299, category: 'Electronics', description: 'The latest iPhone 14 Pro with advanced camera and display.', stock: 10, imageUrl: '/images/iphone-14-pro.jpg' },
  { name: 'Samsung Galaxy S23', price: 4899, category: 'Electronics', description: 'Samsung Galaxy S23 with high-resolution display and camera.', stock: 8, imageUrl: '/images/samsung-s23.jpg' },
  { name: 'Sony WH-1000XM5 Headphones', price: 1599, category: 'Electronics', description: 'Industry-leading noise canceling wireless headphones.', stock: 15, imageUrl: '/images/sony-headphones.jpg' },
  { name: 'Apple MacBook Air M2', price: 5999, category: 'Electronics', description: 'Apple MacBook Air with M2 chip, ultra-thin and lightweight.', stock: 5, imageUrl: '/images/macbook-air-m2.jpg' },
  { name: 'Nike Air Max', price: 699, category: 'Fashion', description: 'Comfortable and stylish Nike Air Max sneakers.', stock: 25, imageUrl: '/images/nike-air-max.jpg' },
  { name: 'Adidas Running Shoes', price: 499, category: 'Fashion', description: 'Lightweight Adidas running shoes for daily exercise.', stock: 15, imageUrl: '/images/adidas-running.jpg' },
  { name: "Levi's 501 Jeans", price: 299, category: 'Fashion', description: "Classic straight fit Levi's 501 jeans for all occasions.", stock: 40, imageUrl: '/images/levis-501.jpg' },
  { name: 'Uniqlo Ultra Light Down Jacket', price: 399, category: 'Fashion', description: 'Warm and lightweight down jacket for all seasons.', stock: 20, imageUrl: '/images/uniqlo-jacket.jpg' },
  { name: 'Modern Sofa', price: 1999, category: 'Home', description: 'A modern sofa that fits any living room.', stock: 5, imageUrl: '/images/modern-sofa.jpg' },
  { name: 'Wooden Dining Table', price: 2599, category: 'Home', description: 'Elegant wooden dining table for family gatherings.', stock: 3, imageUrl: '/images/dining-table.jpg' },
  { name: 'Philips Air Fryer', price: 499, category: 'Home', description: 'Healthy and convenient air fryer for oil-free cooking.', stock: 12, imageUrl: '/images/air-fryer.jpg' },
  { name: 'Dyson V11 Vacuum Cleaner', price: 2399, category: 'Home', description: 'Powerful cordless vacuum cleaner for effortless cleaning.', stock: 7, imageUrl: '/images/dyson-vacuum.jpg' },
  { name: 'Wilson Basketball', price: 259, category: 'Sports', description: 'Official size Wilson basketball for indoor and outdoor play.', stock: 30, imageUrl: '/images/basketball.jpg' },
  { name: 'Yoga Mat', price: 99, category: 'Sports', description: 'Non-slip yoga mat for all types of exercise.', stock: 50, imageUrl: '/images/yoga-mat.jpg' },
  { name: 'Yonex Badminton Racket', price: 349, category: 'Sports', description: 'Lightweight and durable badminton racket for all levels.', stock: 18, imageUrl: '/images/badminton-racket.jpg' },
  { name: 'Speedo Swimming Goggles', price: 79, category: 'Sports', description: 'Comfortable and anti-fog swimming goggles for clear vision.', stock: 60, imageUrl: '/images/swimming-goggles.jpg' },
];

const BASE_URL = 'http://localhost:3001';
const TOKEN = '';

async function importProducts() {
  for (const product of products) {
    try {
      const res = await axios.post(`${BASE_URL}/products`, product, {
        headers: TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}
      });
      console.log('导入成功:', product.name);
    } catch (err) {
      console.error('导入失败:', product.name, err.response?.data || err.message);
    }
  }
}

importProducts(); 