// Script to help you find and organize product images
// Run with: node download-products.js

const fs = require('fs');
const path = require('path');

const imageDir = path.join(__dirname, 'public', 'images');

// Ensure directory exists
if (!fs.existsSync(imageDir)) {
  fs.mkdirSync(imageDir, { recursive: true });
}

console.log('🛒 Product Image Setup Guide\n');
console.log('=' .repeat(60));
console.log('\n📁 Images should be saved to:', imageDir);
console.log('\n' + '='.repeat(60));

const products = {
  '🥤 BEBIDAS (Drinks)': [
    { file: 'coca-cola.png', search: 'coca cola can PNG transparent' },
    { file: 'fanta.png', search: 'fanta orange can PNG transparent' },
    { file: 'sprite.png', search: 'sprite can PNG transparent' },
    { file: 'coca-zero.png', search: 'coca cola zero can PNG transparent' },
    { file: 'agua.png', search: 'water bottle PNG transparent' },
    { file: 'jugo-naranja.png', search: 'orange juice bottle PNG transparent' },
    { file: 'jugo-durazno.png', search: 'peach juice bottle PNG transparent' },
  ],
  '🥣 DESAYUNOS (Cereals)': [
    { file: 'frosted-flakes.png', search: 'frosted flakes box PNG transparent' },
    { file: 'lucky-charms.png', search: 'lucky charms box PNG transparent' },
    { file: 'cocoa-puffs.png', search: 'cocoa puffs box PNG transparent' },
    { file: 'froot-loops.png', search: 'froot loops box PNG transparent' },
    { file: 'fitness.png', search: 'fitness cereal box PNG transparent' },
    { file: 'capn-crunch.png', search: 'capn crunch box PNG transparent' },
    { file: 'granola.png', search: 'granola box PNG transparent' },
    { file: 'raisin-bran.png', search: 'raisin bran box PNG transparent' },
    { file: 'corn-flakes.png', search: 'corn flakes box PNG transparent' },
  ]
};

const recommendations = `
🌐 BEST WEBSITES FOR TRANSPARENT PNG IMAGES:

1. PNGWing.com - https://www.pngwing.com
   Search: "coca cola can" → Filter: Transparent background

2. FreePNGImg.com - https://www.freepngimg.com
   Browse: Food & Drinks / Beverages

3. CleanPNG.com - https://www.cleanpng.com
   Search with product name

4. PNGTree.com - https://pngtree.com
   Some free, some require signup

5. PNGKey.com - https://www.pngkey.com
   Good variety of products

📝 HOW TO DOWNLOAD:
1. Go to one of the websites above
2. Search for the product (use the search terms below)
3. Find a high-quality image with transparent background
4. Download and save to: ${imageDir}
5. Rename to match the filename exactly

`;

console.log(recommendations);
console.log('='.repeat(60));
console.log('\n📋 PRODUCTS TO DOWNLOAD:\n');

Object.entries(products).forEach(([category, items]) => {
  console.log(`\n${category}`);
  console.log('-'.repeat(60));
  items.forEach((item, index) => {
    const exists = fs.existsSync(path.join(imageDir, item.file));
    const status = exists ? '✅' : '❌';
    console.log(`${status} ${index + 1}. ${item.file}`);
    console.log(`   Google: "${item.search}"`);
  });
});

console.log('\n' + '='.repeat(60));

// Count missing images
const allProducts = [...products['🥤 BEBIDAS (Drinks)'], ...products['🥣 DESAYUNOS (Cereals)']];
const missing = allProducts.filter(p => !fs.existsSync(path.join(imageDir, p.file)));
const found = allProducts.length - missing.length;

console.log(`\n📊 Status: ${found}/${allProducts.length} images found`);

if (missing.length > 0) {
  console.log(`\n⚠️  Missing ${missing.length} images. Please download them.`);
} else {
  console.log('\n🎉 All images are ready!');
}

console.log('\n' + '='.repeat(60));
console.log('\n💡 TIP: For the Coca-Cola image you uploaded, save it as:');
console.log(`   ${path.join(imageDir, 'coca-cola.png')}`);
console.log('\n');
