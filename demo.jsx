import React, { useMemo, useRef, useState, useEffect } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { Float, Html, OrbitControls } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'

/**
 * Góndola virtual 3D – Sistema de dimensiones reales
 *
 * Sistema de coordenadas:
 * - 1 unidad Three.js = 10cm en la vida real
 * - Productos tienen dimensiones reales en cm (heightCm, widthCm, depthCm)
 * - Sprites se escalan de forma consistente para buena visualización
 * - Posicionamiento automático basado en dimensiones reales
 * - Datos cargados desde JSON (simula API futura)
 */

// CONFIGURACIÓN DINÁMICA DEL SISTEMA
const SHELF_CONFIG = {
  width: 14,              // Ancho total del estante
  depth: 1.2,            // Profundidad del estante
  thickness: 0.08,       // Grosor del estante
  centerOffset: -0.55,   // Offset del centro del estante
  yLevels: [3.5, 0, -3.5], // Posiciones Y (MÁS ESPACIO VERTICAL)
  columns: 4,            // Productos por fila
  xPositions: [-5.5, -1.8, 1.8, 5.5]  // Posiciones X de columnas
}

const DISPLAY_CONFIG = {
  targetProductHeight: 2.5,  // Altura objetivo del producto en unidades (para buena visualización)
  labelOffset: 0.4,          // Distancia de la etiqueta sobre el producto
  floatAmplitude: 0.03       // Amplitud de la animación de flotación
}

// Utilidad: formateo de precio
const money = (n) => new Intl.NumberFormat('es-UY', { style: 'currency', currency: 'USD' }).format(n)

// Hook para cargar productos desde JSON (simula llamada a API)
function useProducts() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/products.json')
      .then(res => res.json())
      .then(data => {
        setCategories(data.categories)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error loading products:', err)
        setLoading(false)
      })
  }, [])

  return { categories, loading }
}

// Componente de producto 3D - SISTEMA DINÁMICO
function Product3D({ product, position = [0, 0, 0], onAdd, displayHeight }) {
  const ref = useRef()
  const [clicked, setClicked] = useState(false)

  // Cargar textura de imagen
  const texture = useLoader(THREE.TextureLoader, product.image, undefined, () => {
    console.log('Loaded:', product.name)
  })

  // Calcular aspect ratio del producto desde dimensiones reales
  const aspectRatio = product.dimensions.heightCm / product.dimensions.widthCm

  // Escala del sprite basada en altura objetivo y aspect ratio real
  const spriteHeight = displayHeight
  const spriteWidth = displayHeight / aspectRatio

  useFrame((state, delta) => {
    // Levitación MUY suave
    const t = state.clock.getElapsedTime()
    ref.current.position.y = position[1] + Math.sin(t + position[0]) * DISPLAY_CONFIG.floatAmplitude

    // Escala suave on click
    if (clicked) {
      ref.current.scale.x = ref.current.scale.y = ref.current.scale.z = 1.1
    } else {
      ref.current.scale.x = ref.current.scale.y = ref.current.scale.z = 1
    }
  })

  return (
    <Float speed={1.2} rotationIntensity={0.1} floatIntensity={0.5}>
      <group ref={ref} position={position}>
        {/* Sprite con escala dinámica */}
        <sprite
          scale={[spriteWidth, spriteHeight, 1]}
          onClick={() => {
            setClicked(true)
            onAdd(product)
            setTimeout(() => setClicked(false), 250)
          }}
        >
          <spriteMaterial
            map={texture}
            transparent={true}
            opacity={1}
            toneMapped={false}
          />
        </sprite>

        {/* Glow effect cuando clicked */}
        {clicked && (
          <sprite scale={[spriteWidth + 0.2, spriteHeight + 0.2, 1]}>
            <spriteMaterial
              map={texture}
              transparent={true}
              opacity={0.3}
              toneMapped={false}
            />
          </sprite>
        )}

        {/* Etiqueta ENCIMA del producto */}
        <Html center distanceFactor={10} position={[0, spriteHeight / 2 + DISPLAY_CONFIG.labelOffset, 0]}>
          <div
            className="bg-white/95 shadow-md rounded-lg px-2 py-1 border border-gray-200"
            style={{ minWidth: '110px', maxWidth: '150px' }}
          >
            <div className="leading-tight text-center">
              <div className="text-gray-900 font-medium text-[11px] truncate">{product.name}</div>
              <div className="text-emerald-600 font-bold text-sm">{money(product.price)}</div>
            </div>
          </div>
        </Html>
      </group>
    </Float>
  )
}

function Shelves() {
  return (
    <group>
      {SHELF_CONFIG.yLevels.map((y, i) => (
        <group key={i}>
          {/* Superficie principal de la repisa */}
          <mesh position={[0, y + SHELF_CONFIG.centerOffset, -0.2]} receiveShadow castShadow>
            <boxGeometry args={[SHELF_CONFIG.width, SHELF_CONFIG.thickness, SHELF_CONFIG.depth]} />
            <meshStandardMaterial
              color="#d4d4d4"
              roughness={0.6}
              metalness={0.4}
            />
          </mesh>
          {/* Borde frontal de la repisa */}
          <mesh position={[0, y + SHELF_CONFIG.centerOffset - 0.05, SHELF_CONFIG.depth / 2 - 0.04]} receiveShadow castShadow>
            <boxGeometry args={[SHELF_CONFIG.width, 0.04, 0.08]} />
            <meshStandardMaterial
              color="#a3a3a3"
              roughness={0.5}
              metalness={0.5}
            />
          </mesh>
          {/* Sombra sutil debajo de la repisa */}
          <mesh position={[0, y + SHELF_CONFIG.centerOffset - 0.1, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[SHELF_CONFIG.width - 0.2, SHELF_CONFIG.depth - 0.1]} />
            <meshBasicMaterial color="#000000" transparent opacity={0.1} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 5, 5]} intensity={1} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-5, 3, -3]} intensity={0.4} />
      <pointLight position={[0, 2, 3]} intensity={0.6} color="#ffffff" />
      <spotLight position={[0, 5, 0]} angle={0.8} penumbra={0.5} intensity={0.5} castShadow color="#f0f0f0" />
    </>
  )
}

function Scene({ category, onAdd }) {
  const products = category.products

  // SISTEMA DINÁMICO: Calcular posiciones y escalas
  const productData = useMemo(() => {
    const data = []

    // Superficie superior del estante = yLevel + centerOffset + (thickness/2)
    const shelfTopSurface = (yLevel) =>
      yLevel + SHELF_CONFIG.centerOffset + (SHELF_CONFIG.thickness / 2)

    // Altura de visualización constante para todos los productos
    const displayHeight = DISPLAY_CONFIG.targetProductHeight

    let idx = 0

    for (let shelfIndex = 0; shelfIndex < SHELF_CONFIG.yLevels.length; shelfIndex++) {
      for (let colIndex = 0; colIndex < SHELF_CONFIG.columns; colIndex++) {
        if (idx < products.length) {
          const x = SHELF_CONFIG.xPositions[colIndex]
          const shelfY = SHELF_CONFIG.yLevels[shelfIndex]

          // Posición Y = superficie del estante + mitad de la altura de visualización
          const y = shelfTopSurface(shelfY) + (displayHeight / 2)

          data.push({
            product: products[idx],
            position: [x, y, 0],
            displayHeight: displayHeight
          })
        }
        idx++
      }
    }
    return data
  }, [products])

  return (
    <Canvas camera={{ position: [0, 0, 13], fov: 60 }} shadows>
      <color attach="background" args={["#0b0f15"]} />
      <fog attach="fog" args={["#0b0f15", 18, 28]} />
      <Lights />
      <Shelves />

      {productData.map((data) => (
        <Product3D
          key={data.product.id}
          product={data.product}
          position={data.position}
          displayHeight={data.displayHeight}
          onAdd={onAdd}
        />
      ))}

      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 2.8} maxPolarAngle={Math.PI / 2.2} />
    </Canvas>
  )
}

// CART REDESIGNED AS BOTTOM BAR (BASKET STYLE)
function Cart({ items, onRemove }) {
  const total = items.reduce((a, b) => a + b.price, 0)
  const itemCount = items.length

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 bg-white/98 backdrop-blur-xl border-t-2 border-gray-200 shadow-2xl z-50"
      style={{ marginBottom: '20px', marginLeft: '20px', marginRight: '20px', borderRadius: '16px' }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center gap-4">
          {/* Cart Icon + Count */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 grid place-items-center text-2xl shadow-lg relative">
              🛒
              {itemCount > 0 && (
                <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {itemCount}
                </div>
              )}
            </div>
            <div>
              <div className="text-gray-900 font-bold text-sm">Carrito</div>
              <div className="text-gray-500 text-xs">
                {itemCount === 0 ? 'Vacío' : `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
              </div>
            </div>
          </div>

          {/* Items Scroll Area */}
          <div className="flex-1 overflow-x-auto overflow-y-hidden custom-scroll-horizontal">
            <div className="flex gap-2 min-w-max">
              <AnimatePresence>
                {items.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-gray-400 text-sm py-3 px-4"
                  >
                    Toca un producto para agregarlo al carrito
                  </motion.div>
                )}
                {items.map((it, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8, x: -20 }}
                    className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 border border-gray-200 flex-shrink-0"
                  >
                    <div>
                      <div className="text-gray-900 text-xs font-semibold whitespace-nowrap">{it.name}</div>
                      <div className="text-emerald-600 font-bold text-[11px]">{money(it.price)}</div>
                    </div>
                    <button
                      className="ml-1 w-6 h-6 rounded-md bg-red-50 hover:bg-red-100 text-red-600 font-bold text-sm flex items-center justify-center border border-red-200 flex-shrink-0"
                      onClick={() => onRemove(idx)}
                    >
                      ✕
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Total + Checkout */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="text-right">
              <div className="text-gray-500 text-xs">Total</div>
              <div className="text-emerald-600 font-bold text-xl">{money(total)}</div>
            </div>
            <button
              disabled={itemCount === 0}
              className={`px-6 py-3 rounded-xl font-bold text-base shadow-lg transition-all ${
                itemCount > 0
                  ? 'bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white hover:scale-105 active:scale-95'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              Pedir
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function CategoryTabs({ categories, activeKey, onChange }) {
  return (
    <div className="flex gap-3 flex-wrap">
      {categories.map((c) => (
        <button
          key={c.key}
          className={`px-5 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all transform ${
            c.key === activeKey
              ? 'bg-white text-gray-900 border-white shadow-lg scale-105'
              : 'bg-white/10 text-white border-white/20 hover:border-white/40 hover:bg-white/20 hover:scale-105'
          }`}
          onClick={() => onChange(c.key)}
        >
          {c.name}
        </button>
      ))}
    </div>
  )
}

export default function App() {
  const { categories, loading } = useProducts()
  const [activeKey, setActiveKey] = useState('')
  const [cart, setCart] = useState([])

  // Set first category as active once loaded
  useEffect(() => {
    if (categories.length > 0 && !activeKey) {
      setActiveKey(categories[0].key)
    }
  }, [categories, activeKey])

  const category = useMemo(() =>
    categories.find((c) => c.key === activeKey),
    [categories, activeKey]
  )

  const addToCart = (p) => setCart((old) => [...old, p])
  const removeFromCart = (idx) => setCart((old) => old.filter((_, i) => i !== idx))

  // Bump animation on cart total change
  const [bump, setBump] = useState(false)
  useEffect(() => {
    if (cart.length === 0) return
    setBump(true)
    const t = setTimeout(() => setBump(false), 250)
    return () => clearTimeout(t)
  }, [cart.length])

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-b from-[#0b0f15] to-[#0a0d12] text-white flex items-center justify-center">
        <div className="text-xl">Cargando productos...</div>
      </div>
    )
  }

  if (!category) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-b from-[#0b0f15] to-[#0a0d12] text-white flex items-center justify-center">
        <div className="text-xl">No hay productos disponibles</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#0b0f15] to-[#0a0d12] text-white pb-32">
      <div className="max-w-full mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg grid place-items-center text-2xl">
              🛒
            </div>
            <div>
              <div className="text-xl font-bold text-white">Góndola Virtual 3D</div>
              <div className="text-sm text-gray-400">Toca un producto para agregarlo al carrito</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`text-sm text-gray-300 px-4 py-2 rounded-xl bg-white/10 border border-white/20 backdrop-blur transition-all ${bump ? 'scale-110 border-emerald-400' : ''}`}>
              <span className="text-gray-400">Categoría:</span> <span className="font-bold text-white">{category.name}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 max-w-7xl mx-auto">
          <CategoryTabs categories={categories} activeKey={activeKey} onChange={setActiveKey} />
        </div>

        {/* 3D Scene - FULL WIDTH */}
        <div className="w-full">
          <div className="rounded-2xl overflow-hidden border-2 border-white/10 bg-gradient-to-b from-neutral-950/60 to-neutral-950/80 shadow-2xl">
            <div className="h-[calc(100vh-280px)] min-h-[600px]">
              <Scene category={category} onAdd={addToCart} />
            </div>
          </div>
        </div>
      </div>

      {/* Cart Bottom Bar */}
      <Cart items={cart} onRemove={removeFromCart} />

      <style>{`
        .custom-scroll {
          scrollbar-width: thin;
          scrollbar-color: #d1d5db #f3f4f6;
        }
        .custom-scroll::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: #f3f4f6;
          border-radius: 999px;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 999px;
        }
        .custom-scroll::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
        .custom-scroll-horizontal {
          scrollbar-width: thin;
          scrollbar-color: #d1d5db transparent;
        }
        .custom-scroll-horizontal::-webkit-scrollbar {
          height: 6px;
        }
        .custom-scroll-horizontal::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scroll-horizontal::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 999px;
        }
        .custom-scroll-horizontal::-webkit-scrollbar-thumb:hover {
          background: #9ca3af;
        }
      `}</style>
    </div>
  )
}
