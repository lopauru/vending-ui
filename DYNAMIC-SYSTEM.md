# Dynamic Product Display System

## What Changed - The Correct Approach

I completely rebuilt the system to be **truly dynamic** and **configuration-driven**.

## Core Philosophy

**Separation of Concerns:**
1. **Physical dimensions** (from JSON) - used only for aspect ratio calculation
2. **Display size** (from config) - controls actual visual size
3. **Shelf positioning** (from config) - determines where products sit

## Configuration System

### SHELF_CONFIG
Controls all shelf-related geometry and layout:

```javascript
const SHELF_CONFIG = {
  width: 14,              // Total shelf width
  depth: 1.2,            // Shelf depth
  thickness: 0.08,       // Shelf thickness
  centerOffset: -0.55,   // Center offset
  yLevels: [3.5, 0, -3.5], // Shelf Y positions (MORE vertical space)
  columns: 4,            // Products per row
  xPositions: [-5.5, -1.8, 1.8, 5.5]  // Column X positions
}
```

### DISPLAY_CONFIG
Controls how products are displayed:

```javascript
const DISPLAY_CONFIG = {
  targetProductHeight: 2.5,  // Visual height (controls size)
  labelOffset: 0.4,          // Label distance above product
  floatAmplitude: 0.03       // Subtle floating animation
}
```

## How It Works

### 1. Aspect Ratio Calculation
```javascript
// From JSON dimensions (e.g., 40cm × 30cm)
const aspectRatio = product.dimensions.heightCm / product.dimensions.widthCm
// aspectRatio = 40 / 30 = 1.33
```

### 2. Display Size Calculation
```javascript
// Fixed display height for ALL products
const spriteHeight = displayHeight  // 2.5 units

// Width calculated from aspect ratio
const spriteWidth = displayHeight / aspectRatio
// spriteWidth = 2.5 / 1.33 = 1.88 units
```

### 3. Shelf Surface Calculation
```javascript
// Shelf surface = yLevel + centerOffset + (thickness / 2)
const shelfTopSurface = (yLevel) =>
  yLevel + SHELF_CONFIG.centerOffset + (SHELF_CONFIG.thickness / 2)

// Example for middle shelf (yLevel = 0):
// shelfTop = 0 + (-0.55) + (0.08/2) = -0.51
```

### 4. Product Positioning
```javascript
// Product center Y = shelf surface + half of display height
const y = shelfTopSurface(shelfY) + (displayHeight / 2)

// Example:
// y = -0.51 + (2.5/2) = -0.51 + 1.25 = 0.74
// Product sits ON the shelf with bottom at -0.51
```

## Key Advantages

### ✅ Truly Dynamic
Change ONE value in config, everything adjusts:
```javascript
// Make products bigger - just change this:
targetProductHeight: 2.5  →  targetProductHeight: 3.5

// More vertical spacing - just change this:
yLevels: [3.5, 0, -3.5]  →  yLevels: [4.5, 0, -4.5]
```

### ✅ Always Correct Positioning
Products ALWAYS sit on shelves because:
- Shelf surface calculated from geometry
- Product position = surface + half height
- No manual adjustments needed

### ✅ Aspect Ratio Preserved
```javascript
// Tall thin product (20cm × 6.5cm):
aspectRatio = 20/6.5 = 3.08
spriteHeight = 2.5
spriteWidth = 2.5/3.08 = 0.81  // Narrow sprite

// Wide short product (30cm × 40cm):
aspectRatio = 30/40 = 0.75
spriteHeight = 2.5
spriteWidth = 2.5/0.75 = 3.33  // Wide sprite
```

### ✅ JSON is Source of Truth
```json
{
  "dimensions": {
    "heightCm": 40,
    "widthCm": 30
  }
}
```
This ONLY affects aspect ratio - not absolute size!

## Example Calculations

### Product: Coca Cola (40cm × 30cm)

**Step 1: Aspect Ratio**
```
aspectRatio = 40 / 30 = 1.33
```

**Step 2: Display Size**
```
spriteHeight = 2.5 units (from config)
spriteWidth = 2.5 / 1.33 = 1.88 units
```

**Step 3: Shelf Position (Top Shelf)**
```
shelfY = 3.5 (from config)
shelfTopSurface = 3.5 + (-0.55) + (0.08/2) = 2.99

productY = 2.99 + (2.5/2) = 2.99 + 1.25 = 4.24
```

**Step 4: Label Position**
```
labelY = productY + (spriteHeight/2) + labelOffset
labelY = 4.24 + (2.5/2) + 0.4 = 4.24 + 1.25 + 0.4 = 5.89
```

## Adjusting the System

### Make Products Bigger
```javascript
// In DISPLAY_CONFIG
targetProductHeight: 2.5  →  3.0  // 20% bigger
```

### More Vertical Space Between Shelves
```javascript
// In SHELF_CONFIG
yLevels: [3.5, 0, -3.5]  →  [4.5, 0, -4.5]  // More space
```

### Different Product Layout
```javascript
// In SHELF_CONFIG
columns: 4  →  3  // Fewer products per row (bigger spacing)
xPositions: [-5.5, -1.8, 1.8, 5.5]  →  [-6, 0, 6]  // 3 columns
```

### Change Label Distance
```javascript
// In DISPLAY_CONFIG
labelOffset: 0.4  →  0.6  // Labels further above
```

## Current Settings

**Products:** All 2.5 units tall (regardless of JSON dimensions)
**Shelves:** At Y positions 3.5, 0, -3.5 (7 units vertical spacing)
**Layout:** 4 columns × 3 rows
**Labels:** 0.4 units above product top

## Testing

Check **http://localhost:5173/**

You should now see:
- ✅ Products all the same size (2.5 units tall)
- ✅ Products sitting perfectly ON shelves
- ✅ More vertical space between shelves
- ✅ Labels positioned correctly above
- ✅ Clean, professional layout

## Future: Different Product Sizes

When you want different sizes per product, just pass different `displayHeight`:

```javascript
// In Scene component
const displayHeight = product.type === 'bottle' ? 3.0 : 2.5

data.push({
  product: products[idx],
  position: [x, y, 0],
  displayHeight: displayHeight  // Dynamic per product!
})
```

The system will automatically handle positioning!
