const https = require('https');
const http = require('http');

async function testAPI() {
  console.log('🔍 测试API连接...\n');
  
  try {
    const response = await fetch('http://localhost:3001/admin/products');
    const data = await response.json();
    console.log('✅ API连接成功！');
    console.log(`📦 产品数量: ${data.products.length}`);
    console.log('前3个产品:');
    data.products.slice(0, 3).forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.name} - ¥${product.price}`);
    });
  } catch (error) {
    console.error('❌ API连接失败:', error.message);
  }
}

testAPI();







