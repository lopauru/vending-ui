# Sistema de Dimensiones - Explicación

## Problema Anterior

Estábamos usando un solo valor `height` para dos cosas diferentes:
1. Escalar el sprite visualmente
2. Calcular la posición del producto

Ejemplo:
```javascript
// Coca Cola 500ml
{ height: 1.8 }  → sprite scale: [1.1, 1.8, 1]

// Coca Cola 1.5L
{ height: 2.4 }  → sprite scale: [1.1, 2.4, 1]
```

Resultado: La MISMA imagen de Coca Cola se estiraba diferente para 500ml vs 1.5L!

## Solución Correcta

### 1. JSON con dimensiones reales (en centímetros)

```json
{
  "id": "coca-500",
  "name": "Coca Cola 500ml",
  "price": 2.5,
  "image": "/images/coca-cola.png",
  "dimensions": {
    "heightCm": 20,    ← Altura REAL en la vida real
    "widthCm": 6.5,    ← Ancho REAL
    "depthCm": 6.5,    ← Profundidad REAL
    "type": "can"      ← Tipo de producto
  }
}
```

```json
{
  "id": "coca-15",
  "name": "Coca Cola 1.5L",
  "price": 3.9,
  "image": "/images/coca-cola.png",  ← MISMA IMAGEN
  "dimensions": {
    "heightCm": 32,    ← Diferente altura REAL
    "widthCm": 9,
    "depthCm": 9,
    "type": "bottle"
  }
}
```

### 2. Sistema de conversión

```javascript
const CM_TO_UNITS = 0.1  // 10cm en vida real = 1 unidad Three.js
```

### 3. Escalado consistente del sprite

```javascript
// Altura real en unidades Three.js
const heightUnits = product.dimensions.heightCm * CM_TO_UNITS
// 500ml: 20cm * 0.1 = 2.0 units
// 1.5L:  32cm * 0.1 = 3.2 units

const widthUnits = product.dimensions.widthCm * CM_TO_UNITS
// 500ml: 6.5cm * 0.1 = 0.65 units
// 1.5L:  9cm * 0.1 = 0.9 units

// Base width para todos los productos (consistente)
const SPRITE_BASE_WIDTH = 1.5

// Escalar altura proporcionalmente
const spriteWidth = SPRITE_BASE_WIDTH  // Siempre 1.5
const spriteHeight = spriteWidth * (heightUnits / widthUnits)

// 500ml: 1.5 * (2.0 / 0.65) = 1.5 * 3.08 = 4.6
// 1.5L:  1.5 * (3.2 / 0.9) = 1.5 * 3.56 = 5.3
```

### 4. Posicionamiento en el estante

```javascript
// Superficie superior del estante (calculado una vez)
const shelfTopSurface = shelfYLevel + shelfTopOffset

// Posición Y del producto = superficie + mitad de su altura real
const y = shelfTopSurface + (heightUnits / 2)

// 500ml: shelfTop + (2.0 / 2) = shelfTop + 1.0
// 1.5L:  shelfTop + (3.2 / 2) = shelfTop + 1.6
```

## Beneficios

1. ✅ **MISMA imagen** para Coca Cola 500ml y 1.5L
2. ✅ **Escalado proporcional** basado en dimensiones reales
3. ✅ **Posicionamiento correcto** - productos más altos están más arriba
4. ✅ **Fácil de mantener** - solo cambiar el JSON
5. ✅ **Listo para API** - estructura de datos limpia

## En el Futuro (API)

```javascript
// Fetch desde tu API
const response = await fetch('https://tu-api.com/products')
const data = await response.json()

// La API devuelve el mismo formato:
{
  "categories": [
    {
      "key": "bebidas",
      "products": [
        {
          "id": "coca-500",
          "dimensions": { "heightCm": 20, "widthCm": 6.5, ... }
        }
      ]
    }
  ]
}
```

Sin cambios en el código de rendering - solo cambiar la URL del fetch!
