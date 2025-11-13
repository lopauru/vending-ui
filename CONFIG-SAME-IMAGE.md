# Configuration for Same Image (Testing)

## Current Setup

All products now use:
- **Same image**: `/images/coca-cola.png`
- **Same dimensions**: 25cm × 25cm × 25cm (perfect square/cube)

## Why 25cm × 25cm?

Since `heightCm = widthCm = 25`:
```javascript
const heightUnits = 25 * 0.1 = 2.5
const widthUnits = 25 * 0.1 = 2.5

const spriteWidth = 1.5  // Base width
const spriteHeight = 1.5 * (2.5 / 2.5) = 1.5 * 1 = 1.5

// Result: Square sprite of 1.5 × 1.5 units
```

## Shelf Positioning

All products at **same height** on each shelf:
```javascript
const productHeightUnits = 25 * 0.1 = 2.5

// Shelf 1 (top): y = 2.2 + (-0.51) + (2.5/2) = 2.94
// Shelf 2 (mid): y = 0.0 + (-0.51) + (2.5/2) = 0.74
// Shelf 3 (bot): y = -2.2 + (-0.51) + (2.5/2) = -1.46
```

## What This Means

✅ **All products look identical** - same image, same size, same position
✅ **Perfect for testing** - ensures the system works correctly
✅ **Easy to debug** - any issues are immediately visible

## When You Have Real Images

### Option 1: Different images, same visual size
```json
{
  "id": "coca-500",
  "image": "/images/coca-cola.png",
  "dimensions": { "heightCm": 25, "widthCm": 25 }
},
{
  "id": "fanta-500",
  "image": "/images/fanta.png",
  "dimensions": { "heightCm": 25, "widthCm": 25 }
}
```
Result: Different images, identical sizes, same shelf height

### Option 2: Different images, real-world proportions
```json
{
  "id": "coca-500",
  "image": "/images/coca-cola.png",
  "dimensions": { "heightCm": 20, "widthCm": 6.5 }  // Tall & thin
},
{
  "id": "cereal-box",
  "image": "/images/cereal.png",
  "dimensions": { "heightCm": 38, "widthCm": 20 }  // Taller & wider
}
```
Result: Different images, proportional sizes, different shelf heights

### Option 3: Mixed approach (recommended)
```json
{
  "id": "coca-500",
  "image": "/images/coca-cola.png",
  "dimensions": { "heightCm": 22, "widthCm": 22 }  // Square-ish
},
{
  "id": "coca-15",
  "image": "/images/coca-cola.png",
  "dimensions": { "heightCm": 28, "widthCm": 28 }  // Bigger square
}
```
Result: Same image can appear at different sizes based on product type

## Quick Reference

### Current Values
- All dimensions: `25cm × 25cm × 25cm`
- Sprite scale: `1.5 × 1.5` (square)
- Position on shelf: Same for all products on each level

### To Make Products Different Sizes
Just change the dimensions in products.json:
```json
"dimensions": {
  "heightCm": 30,  // ← Change this
  "widthCm": 20,   // ← and this
  "depthCm": 20
}
```

The system will automatically:
1. Scale the sprite proportionally
2. Position it at the correct height on the shelf
3. Place the label above it

No code changes needed!
