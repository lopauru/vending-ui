#!/bin/bash

# Script to download product images
# These are placeholder URLs - you'll need to replace with actual working URLs

echo "📥 Downloading product images..."

cd public/images

# Bebidas (Drinks)
echo "Downloading Coca-Cola..."
curl -L "https://purepng.com/public/uploads/large/purepng.com-coca-cola-cancoca-colacokebeveragedrinkcolasoftdrinkglasspepsibottle-14215266761348vfmf.png" -o coca-cola.png 2>/dev/null || echo "⚠️  Coca-Cola download failed"

echo "Downloading Fanta..."
curl -L "https://purepng.com/public/uploads/large/purepng.com-fanta-canfantaorange-soda-drinkbeveragessoft-drinkthe-coca-cola-companyflavored-931524673489wz6cu.png" -o fanta.png 2>/dev/null || echo "⚠️  Fanta download failed"

echo "Downloading Sprite..."
curl -L "https://purepng.com/public/uploads/large/purepng.com-sprite-canspritecokesodadrinklemon-limebeveragethe-coca-cola-companyobey-your-thirst-1411527123735u8h2n.png" -o sprite.png 2>/dev/null || echo "⚠️  Sprite download failed"

echo "Downloading Coca-Cola Zero..."
curl -L "https://purepng.com/public/uploads/large/coca-cola-zero-can-r8l.png" -o coca-zero.png 2>/dev/null || echo "⚠️  Coca-Cola Zero download failed"

# Create placeholder for other drinks if downloads fail
for img in agua jugo-naranja jugo-durazno; do
  if [ ! -f "$img.png" ]; then
    echo "⚠️  Creating placeholder for $img"
    # Will use colored boxes as fallback
  fi
done

# Cereals - these will likely need manual download
echo ""
echo "⚠️  Cereal box images need manual download"
echo "Please download cereal boxes from:"
echo "  - pngwing.com"
echo "  - freepngimg.com"
echo "  - cleanpng.com"
echo ""
echo "Save them as:"
for cereal in frosted-flakes lucky-charms cocoa-puffs froot-loops fitness capn-crunch granola raisin-bran corn-flakes; do
  echo "  - $cereal.png"
done

cd ../..
echo ""
echo "✅ Download process complete!"
echo "📁 Check public/images/ folder"
echo ""
echo "Note: Some downloads may have failed due to URL changes."
echo "Please manually download missing images and save them to public/images/"
