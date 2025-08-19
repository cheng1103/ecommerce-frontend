const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001';

async function testAdmin() {
  console.log('🔍 测试管理后台系统...\n');
  
  try {
    // 测试后端连接
    console.log('1️⃣ 测试后端连接...');
    const response = await axios.get(`${API_BASE_URL}/`);
    console.log('✅ 后端服务器连接正常');
    
    // 测试产品API
    console.log('\n2️⃣ 测试产品API...');
    const productsResponse = await axios.get(`${API_BASE_URL}/admin/products`);
    console.log(`✅ 产品API正常，共 ${productsResponse.data.products.length} 个产品`);
    
    // 显示前5个产品
    console.log('前5个产品:');
    productsResponse.data.products.slice(0, 5).forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.name} - ¥${product.price} (${product.category})`);
    });
    
    // 测试统计数据
    console.log('\n3️⃣ 测试统计数据...');
    const statsResponse = await axios.get(`${API_BASE_URL}/admin/stats`);
    console.log('✅ 统计数据API正常');
    console.log(`   统计数据: ${JSON.stringify(statsResponse.data.stats, null, 2)}`);
    
    // 测试用户API
    console.log('\n4️⃣ 测试用户API...');
    const usersResponse = await axios.get(`${API_BASE_URL}/admin/users`);
    console.log(`✅ 用户API正常，共 ${usersResponse.data.users.length} 个用户`);
    
    // 测试订单API
    console.log('\n5️⃣ 测试订单API...');
    const ordersResponse = await axios.get(`${API_BASE_URL}/admin/orders`);
    console.log(`✅ 订单API正常，共 ${ordersResponse.data.orders.length} 个订单`);
    
    console.log('\n🎉 管理后台API测试完成！');
    console.log('\n📊 系统状态:');
    console.log(`   ✅ 后端服务器: http://localhost:3001`);
    console.log(`   ✅ 产品数据: ${productsResponse.data.products.length} 个电子产品`);
    console.log(`   ✅ 用户数据: ${usersResponse.data.users.length} 个用户`);
    console.log(`   ✅ 订单数据: ${ordersResponse.data.orders.length} 个订单`);
    
    console.log('\n🌐 访问地址:');
    console.log(`   📱 前端网站: http://localhost:3000`);
    console.log(`   🛠️ 前端管理: http://localhost:3000/admin`);
    console.log(`   🖥️ 后端管理: http://localhost:3001/admin-panel`);
    
    console.log('\n💡 现在请:');
    console.log('   1. 打开浏览器访问 http://localhost:3000/admin');
    console.log('   2. 检查产品管理页面是否显示20个电子产品');
    console.log('   3. 检查仪表板是否显示正确的统计数据');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 请确保后端服务器正在运行: node app.js');
    } else if (error.response) {
      console.log(`💡 HTTP错误: ${error.response.status} - ${error.response.statusText}`);
    }
  }
}

testAdmin();







