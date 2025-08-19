const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001';

async function testBackend() {
  console.log('🔍 测试后端连接...\n');
  
  try {
    // 测试基本连接
    console.log('1️⃣ 测试基本连接...');
    const response = await axios.get(`${API_BASE_URL}/`);
    console.log('✅ 后端服务器运行正常');
    
    // 测试统计数据
    console.log('\n2️⃣ 测试统计数据...');
    const statsResponse = await axios.get(`${API_BASE_URL}/admin/stats`);
    console.log('✅ 统计数据:', statsResponse.data.stats);
    
    // 测试产品列表
    console.log('\n3️⃣ 测试产品列表...');
    const productsResponse = await axios.get(`${API_BASE_URL}/admin/products`);
    console.log(`✅ 产品数量: ${productsResponse.data.products.length}`);
    
    // 测试用户列表
    console.log('\n4️⃣ 测试用户列表...');
    const usersResponse = await axios.get(`${API_BASE_URL}/admin/users`);
    console.log(`✅ 用户数量: ${usersResponse.data.users.length}`);
    
    // 测试订单列表
    console.log('\n5️⃣ 测试订单列表...');
    const ordersResponse = await axios.get(`${API_BASE_URL}/admin/orders`);
    console.log(`✅ 订单数量: ${ordersResponse.data.orders.length}`);
    
    console.log('\n🎉 所有测试通过！后端系统运行正常。');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 请确保后端服务器正在运行: npm start');
    }
  }
}

testBackend();
