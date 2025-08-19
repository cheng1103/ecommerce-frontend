export const products = [
  {
    id: '1',
    name: 'iPhone 15 Pro Max',
    price: 8999,
    category: 'Smartphones',
    description: {
      zh: 'Apple iPhone 15 Pro Max features A17 Pro chip, 6.7-inch Super Retina XDR display, triple camera system, and 5G connectivity. Titanium design delivers exceptional performance and battery life.',
      en: 'Apple iPhone 15 Pro Max features A17 Pro chip, 6.7-inch Super Retina XDR display, triple camera system, and 5G connectivity. Titanium design delivers exceptional performance and battery life.'
    },
    stock: 15,
    discount: 0.92,
    featured: true,
    brand: 'Apple',
    images: [
      '/images/products/iphone-15-pro-max-official.jpg'
    ]
  },
  {
    id: '2',
    name: 'Samsung Galaxy S24 Ultra',
    price: 7999,
    category: 'Smartphones',
    description: {
      zh: 'Samsung Galaxy S24 Ultra powered by Snapdragon 8 Gen 3, 6.8-inch Dynamic AMOLED 2X display, built-in S Pen. Features AI photography and 200MP ultra-high pixel main camera.',
      en: 'Samsung Galaxy S24 Ultra powered by Snapdragon 8 Gen 3, 6.8-inch Dynamic AMOLED 2X display, built-in S Pen. Features AI photography and 200MP ultra-high pixel main camera.'
    },
    stock: 12,
    discount: 0.88,
    featured: true,
    brand: 'Samsung',
    images: [
      '/images/products/samsung-galaxy-s24-ultra-official-3.jpg'
    ]
  },
  {
    id: '3',
    name: 'Google Pixel 8 Pro',
    price: 6999,
    category: 'Smartphones',
    description: {
      zh: 'Google Pixel 8 Pro features Google Tensor G3 chip, 6.7-inch LTPO OLED display, powerful AI photography capabilities. Includes 7 years of software update support.',
      en: 'Google Pixel 8 Pro features Google Tensor G3 chip, 6.7-inch LTPO OLED display, powerful AI photography capabilities. Includes 7 years of software update support.'
    },
    stock: 8,
    brand: 'Google',
    images: [
      '/images/products/google-pixel-8-pro-official.png'
    ]
  },
  {
    id: '4',
    name: 'MacBook Pro 16" M3 Max',
    price: 18999,
    category: 'Laptops',
    description: {
      zh: 'Apple MacBook Pro 16-inch with M3 Max chip, 36GB unified memory, 1TB SSD storage, Liquid Retina XDR display. Designed for professional creators.',
      en: 'Apple MacBook Pro 16-inch with M3 Max chip, 36GB unified memory, 1TB SSD storage, Liquid Retina XDR display. Designed for professional creators.'
    },
    stock: 6,
    featured: true,
    brand: 'Apple',
    images: [
      '/images/products/macbook-pro-16-m3-max-official.jpg'
    ]
  },
  {
    id: '5',
    name: 'Dell XPS 15 OLED',
    price: 15999,
    category: 'Laptops',
    description: {
      zh: 'Dell XPS 15 with Intel Core i7-13700H processor, 32GB DDR5 memory, RTX 4060 graphics, 15.6-inch 3.5K OLED touchscreen. Thin and portable creative powerhouse.',
      en: 'Dell XPS 15 with Intel Core i7-13700H processor, 32GB DDR5 memory, RTX 4060 graphics, 15.6-inch 3.5K OLED touchscreen. Thin and portable creative powerhouse.'
    },
    stock: 4,
    discount: 0.9,
    brand: 'Dell',
    images: [
      '/images/products/dell-xps-15-oled-official.png'
    ]
  },
  {
    id: '6',
    name: 'ASUS ROG Zephyrus G16',
    price: 16999,
    category: 'Laptops',
    description: {
      zh: 'ASUS ROG Zephyrus G16 gaming laptop with AMD Ryzen 9 7940HS processor, RTX 4070 graphics, 16-inch 240Hz display. Powerful performance built for gaming.',
      en: 'ASUS ROG Zephyrus G16 gaming laptop with AMD Ryzen 9 7940HS processor, RTX 4070 graphics, 16-inch 240Hz display. Powerful performance built for gaming.'
    },
    stock: 3,
    featured: true,
    brand: 'ASUS',
    images: [
      '/images/products/asus-rog-zephyrus-g16.png'
    ]
  },

  // 平板电脑
  {
    id: '7',
    name: 'iPad Pro 12.9" M2',
    price: 8999,
    category: 'Tablets',
    description: {
      zh: 'Apple iPad Pro 12.9-inch with M2 chip, Liquid Retina XDR display, supports Apple Pencil 2 and Magic Keyboard. Perfect choice for mobile productivity.',
      en: 'Apple iPad Pro 12.9-inch with M2 chip, Liquid Retina XDR display, supports Apple Pencil 2 and Magic Keyboard. Perfect choice for mobile productivity.'
    },
    stock: 10,
    discount: 0.85, // 15% 折扣
    featured: true,
    brand: 'Apple',
    images: [
      '/images/products/ipad-pro-12-9-m2.png'
    ]
  },
  {
    id: '8',
    name: 'Samsung Galaxy Tab S9 Ultra',
    price: 7999,
    category: 'Tablets',
    description: {
      zh: 'Samsung Galaxy Tab S9 Ultra with 14.6-inch Dynamic AMOLED 2X display, Snapdragon 8 Gen 2 processor, built-in S Pen. Perfect for entertainment and creation.',
      en: 'Samsung Galaxy Tab S9 Ultra with 14.6-inch Dynamic AMOLED 2X display, Snapdragon 8 Gen 2 processor, built-in S Pen. Perfect for entertainment and creation.'
    },
    stock: 7,
    brand: 'Samsung',
    images: [
      '/images/products/samsung-galaxy-tab-s9-ultra-official-2.jpg'
    ]
  },

  // 音频设备
  {
    id: '9',
    name: 'AirPods Pro 2',
    price: 1899,
    category: 'Audio',
    description: {
      zh: 'Apple AirPods Pro 2nd generation with H2 chip, active noise cancellation, spatial audio, MagSafe charging case, up to 30 hours battery life. Clear sound, comfortable fit.',
      en: 'Apple AirPods Pro 2nd generation with H2 chip, active noise cancellation, spatial audio, MagSafe charging case, up to 30 hours battery life. Clear sound, comfortable fit.'
    },
    stock: 25,
    discount: 0.9,
    featured: true,
    brand: 'Apple',
    images: [
      '/images/products/airpods-pro-2.png'
    ]
  },
  {
    id: '10',
    name: 'Sony WH-1000XM5',
    price: 2299,
    category: 'Audio',
    description: {
      zh: 'Sony WH-1000XM5 wireless noise-canceling headphones, 30-hour battery life, V1+V2 dual chip processor, Hi-Res audio support. Industry-leading noise cancellation technology.',
      en: 'Sony WH-1000XM5 wireless noise-canceling headphones, 30-hour battery life, V1+V2 dual chip processor, Hi-Res audio support. Industry-leading noise cancellation technology.'
    },
    stock: 18,
    featured: true,
    brand: 'Sony',
    images: [
      '/images/products/sony-wh-1000xm5.jpg'
    ]
  },
  {
    id: '11',
    name: 'Bose QuietComfort Ultra',
    price: 2699,
    category: 'Audio',
    description: {
      zh: 'Bose QuietComfort Ultra headphones with world-class noise cancellation technology, immersive audio experience, 24-hour battery life. Comfortable fit, outstanding sound quality.',
      en: 'Bose QuietComfort Ultra headphones with world-class noise cancellation technology, immersive audio experience, 24-hour battery life. Comfortable fit, outstanding sound quality.'
    },
    stock: 12,
    brand: 'Bose',
    images: [
      '/images/products/bose-quietcomfort-ultra.jpg'
    ]
  },

  // 智能手表
  {
    id: '12',
    name: 'Apple Watch Ultra 2',
    price: 6299,
    category: 'Wearables',
    description: {
      zh: 'Apple Watch Ultra 2 with S9 chip, 49mm titanium case, dual-frequency GPS, up to 36-hour battery life, designed for extreme sports. Rugged and powerful.',
      en: 'Apple Watch Ultra 2 with S9 chip, 49mm titanium case, dual-frequency GPS, up to 36-hour battery life, designed for extreme sports. Rugged and powerful.'
    },
    stock: 14,
    featured: true,
    brand: 'Apple',
    images: [
      '/images/products/apple-watch-ultra-2.png'
    ]
  },
  {
    id: '13',
    name: 'Samsung Galaxy Watch 6 Classic',
    price: 2999,
    category: 'Wearables',
    description: {
      zh: 'Samsung Galaxy Watch 6 Classic with Exynos W930 processor, rotating bezel operation, sleep monitoring, 47mm stainless steel case. Classic design, smart experience.',
      en: 'Samsung Galaxy Watch 6 Classic with Exynos W930 processor, rotating bezel operation, sleep monitoring, 47mm stainless steel case. Classic design, smart experience.'
    },
    stock: 16,
    brand: 'Samsung',
    images: [
      '/images/products/samsung-galaxy-watch-6-classic.jpg'
    ]
  },

  // 游戏设备
  {
    id: '14',
    name: 'PlayStation 5',
    price: 3999,
    category: 'Gaming',
    description: {
      zh: 'Sony PlayStation 5 gaming console with custom AMD Zen 2 CPU, 825GB SSD storage, supports 4K gaming and ray tracing. The beginning of next-generation gaming experience.',
      en: 'Sony PlayStation 5 gaming console with custom AMD Zen 2 CPU, 825GB SSD storage, supports 4K gaming and ray tracing. The beginning of next-generation gaming experience.'
    },
    stock: 5,
    discount: 0.95, // 5% 折扣
    featured: true,
    brand: 'Sony',
    images: [
      '/images/products/playstation-5.png'
    ]
  },
  {
    id: '15',
    name: 'Xbox Series X',
    price: 3799,
    category: 'Gaming',
    description: {
      zh: 'Microsoft Xbox Series X gaming console with custom AMD Zen 2 processor, 1TB NVMe SSD, backward compatible with Xbox game library. Powerful performance, vast game collection.',
      en: 'Microsoft Xbox Series X gaming console with custom AMD Zen 2 processor, 1TB NVMe SSD, backward compatible with Xbox game library. Powerful performance, vast game collection.'
    },
    stock: 6,
    brand: 'Microsoft',
    images: [
      '/images/products/xbox-series-x.jpg'
    ]
  },

  // 相机
  {
    id: '16',
    name: 'Canon EOS R5',
    price: 25999,
    category: 'Cameras',
    description: {
      zh: 'Canon EOS R5 full-frame mirrorless camera with 45MP CMOS sensor, 8K video recording, 5-axis in-body stabilization, dual card slots. Preferred tool for professional photographers.',
      en: 'Canon EOS R5 full-frame mirrorless camera with 45MP CMOS sensor, 8K video recording, 5-axis in-body stabilization, dual card slots. Preferred tool for professional photographers.'
    },
    stock: 3,
    featured: true,
    brand: 'Canon',
    images: [
      '/images/products/canon-eos-r5.jpg'
    ]
  },
  {
    id: '17',
    name: 'Sony Alpha 7R V',
    price: 28999,
    category: 'Cameras',
    description: {
      zh: 'Sony Alpha 7R V full-frame mirrorless camera with 61MP back-illuminated sensor, AI intelligent autofocus, 8K video recording, 5-axis stabilization. High-resolution creative tool.',
      en: 'Sony Alpha 7R V full-frame mirrorless camera with 61MP back-illuminated sensor, AI intelligent autofocus, 8K video recording, 5-axis stabilization. High-resolution creative tool.'
    },
    stock: 2,
    brand: 'Sony',
    images: [
      '/images/products/sony-alpha-7r-v.jpg'
    ]
  },

  // 智能家居
  {
    id: '18',
    name: 'Amazon Echo Studio',
    price: 1999,
    category: 'Smart Home',
    description: {
      zh: 'Amazon Echo Studio smart speaker with 360-degree surround sound, Dolby Atmos support, built-in Zigbee smart home hub. Make your home smarter.',
      en: 'Amazon Echo Studio smart speaker with 360-degree surround sound, Dolby Atmos support, built-in Zigbee smart home hub. Make your home smarter.'
    },
    stock: 20,
    discount: 0.8, // 20% 折扣
    brand: 'Amazon',
    images: [
      '/images/products/amazon-echo-studio-official-2.jpg'
    ]
  },
  {
    id: '19',
    name: 'Google Nest Hub Max',
    price: 1599,
    category: 'Smart Home',
    description: {
      zh: 'Google Nest Hub Max smart display with 10-inch HD touchscreen, built-in camera, supports video calls and smart home control. The center of your digital home.',
      en: 'Google Nest Hub Max smart display with 10-inch HD touchscreen, built-in camera, supports video calls and smart home control. The center of your digital home.'
    },
    stock: 15,
    brand: 'Google',
    images: [
      '/images/products/google-nest-hub-max-official-3.jpg'
    ]
  },

  // 充电配件
  {
    id: '20',
    name: 'Anker PowerBank 737',
    price: 899,
    category: 'Accessories',
    description: {
      zh: 'Anker PowerBank 737 portable power bank with 24000mAh high capacity, 140W bidirectional fast charging, supports laptop charging, LED digital display. Keep your devices powered anywhere.',
      en: 'Anker PowerBank 737 portable power bank with 24000mAh high capacity, 140W bidirectional fast charging, supports laptop charging, LED digital display. Keep your devices powered anywhere.'
    },
    stock: 30,
    featured: true,
    brand: 'Anker',
    images: [
      '/images/products/anker-powerbank-737.png'
    ]
  }
];

// 电子产品分类
export const categories = [
  'Smartphones',
  'Laptops', 
  'Tablets',
  'Audio',
  'Wearables',
  'Gaming',
  'Cameras',
  'Smart Home',
  'Accessories'
];

// 电子产品品牌
export const brands = [
  'Apple',
  'Samsung',
  'Google',
  'Dell',
  'ASUS',
  'Sony',
  'Bose',
  'Microsoft',
  'Canon',
  'Amazon',
  'Anker'
]; 
