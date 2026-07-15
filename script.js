// Imports ES6 comentados para usar CDN
// import * as THREE from 'three'
// import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
// import GUI from 'lil-gui'

/**
 * Base
 */
// Debug - Interfaz gráfica para controlar parámetros
const gui = new lil.GUI({
    title: '🌟 Control de Partículas',
    width: 300,
    closeFolders: true // Permite cerrar carpetas correctamente
})
gui.close() // Cerrar el GUI por defecto

// Canvas - Elemento HTML donde se renderizará la escena 3D
const canvas = document.querySelector('canvas.webgl')

// Scene - Contenedor principal de todos los objetos 3D
const scene = new THREE.Scene()

/**
 * Texturas
 */
// TextureLoader - Cargador de texturas para aplicar a materiales
const textureLoader = new THREE.TextureLoader()
// Crear una textura de canvas simple como fallback
const canvas2d = document.createElement('canvas')
canvas2d.width = 64
canvas2d.height = 64
const ctx = canvas2d.getContext('2d')
// Dibujar un círculo blanco con degradado
const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
gradient.addColorStop(0, 'rgba(255,255,255,1)')
gradient.addColorStop(0.5, 'rgba(255,255,255,0.5)')
gradient.addColorStop(1, 'rgba(255,255,255,0)')
ctx.fillStyle = gradient
ctx.fillRect(0, 0, 64, 64)
const particleTexture = new THREE.CanvasTexture(canvas2d)

/**
 * Partículas - Sistema de partículas para efectos visuales
 */
// Geometry - Geometría que contiene las posiciones y colores de cada partícula
const particlesGeometry = new THREE.BufferGeometry()
const count = 50000 // Número total de partículas

// Arrays para almacenar posiciones (x,y,z) y colores (r,g,b) de cada partícula
const positions = new Float32Array(count * 3) // 3 valores por partícula (x,y,z)
const colors = new Float32Array(count * 3) // 3 valores por partícula (r,g,b)

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

// Material - Configuración visual de las partículas
const particlesMaterial = new THREE.PointsMaterial()

// Tamaño de cada partícula en unidades del mundo 3D
particlesMaterial.size = 0.1
// Atenuación del tamaño según la distancia (perspective scaling)
particlesMaterial.sizeAttenuation = true

// Color base de las partículas (rosa)
particlesMaterial.color = new THREE.Color('#ff88cc')

// Configuración de transparencia para efectos de mezcla
particlesMaterial.transparent = true
// Mapa alpha para dar forma a las partículas (textura)
particlesMaterial.alphaMap = particleTexture

// Desactivar escritura en depth buffer para evitar problemas de ordenado
particlesMaterial.depthWrite = false
// Modo de mezcla aditivo para efectos de brillo e iluminación
particlesMaterial.blending = THREE.AdditiveBlending

// Usar colores por vértice (colores individuales para cada partícula)
particlesMaterial.vertexColors = true

// Points - Objeto 3D que contiene el sistema de partículas
const particles = new THREE.Points(particlesGeometry, particlesMaterial)
scene.add(particles)

/**
 * Tamaños de pantalla - Configuración responsive
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

// Event listener para redimensionamiento de ventana
window.addEventListener('resize', () =>
{
    // Actualizar tamaños
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Actualizar cámara - relación de aspecto
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Actualizar renderer - tamaño del canvas
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Cámara - Punto de vista desde el cual observamos la escena
 */
// Cámara perspectiva con campo de visión de 75 grados
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.z = 15 // Posicionar la cámara más lejos para ver la expansión por defecto
scene.add(camera)

// Controls - Controles de órbita para navegar con el mouse
const controls = new THREE.OrbitControls(camera, canvas)
controls.enableDamping = true // Suavizado en los movimientos

/**
 * GUI - Controles creativos e interactivos
 */
// Parámetros para animación avanzada
const animationParams = {
    speed: 1.0,
    amplitude: 1.0,
    waveType: 'combined', // Cambiar a 'combined' por defecto para mejor efecto
    rotationSpeed: 0.001,
    enableRotation: false,
    enablePulse: true, // Ya activado por el usuario
    pulseSpeed: 2.0
}

// Parámetros para efectos visuales
const visualParams = {
    particleSize: 0.1,
    enableGlow: true, // Activado por defecto
    backgroundColor: '#000000'
}

// Estados para los atajos de teclado
const keyboardStates = {
    fullscreenActive: false,
    explosionActive: false,
    randomColorsActive: false
}

// Parámetros adicionales para expansión
const expansionParams = {
    expandToScreen: true, // Activado por defecto
    expansionScale: 1.0
}

/**
 * Genera una nueva distribución de posiciones para las partículas, respetando
 * el estado actual de expansión (pantalla completa vs. cubo compacto) y su
 * escala. Se usa tanto en la configuración inicial como cada vez que cambian
 * esos parámetros, para no repetir la misma lógica en cada callback.
 */
function regenerateParticlePositions() {
    const [rangeX, rangeY, rangeZ] = expansionParams.expandToScreen
        ? [50, 30, 40]
        : [10, 10, 10]
    const scale = expansionParams.expandToScreen ? expansionParams.expansionScale : 1

    for (let i = 0; i < count * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * rangeX * scale
        positions[i + 1] = (Math.random() - 0.5) * rangeY * scale
        positions[i + 2] = (Math.random() - 0.5) * rangeZ * scale
    }
    particlesGeometry.attributes.position.needsUpdate = true
}

function randomizeColors() {
    for (let i = 0; i < count * 3; i++) {
        colors[i] = Math.random()
    }
    particlesGeometry.attributes.color.needsUpdate = true
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen()
    } else {
        document.exitFullscreen()
    }
}

// Configuración inicial de posiciones y colores
regenerateParticlePositions()
randomizeColors()

// Event listener para controles de teclado
window.addEventListener('keydown', (event) => {
    switch(event.code) {
        case 'KeyF':
            // Tecla F para pantalla completa
            toggleFullscreen()
            break
        case 'Space':
            // Barra espaciadora para explosión temporal
            event.preventDefault()
            for(let i = 0; i < count; i++) {
                const i3 = i * 3
                const strength = 5
                positions[i3] += (Math.random() - 0.5) * strength
                positions[i3 + 1] += (Math.random() - 0.5) * strength
                positions[i3 + 2] += (Math.random() - 0.5) * strength
            }
            particlesGeometry.attributes.position.needsUpdate = true
            // Vuelve a la distribución base (respeta expandToScreen/escala actuales)
            setTimeout(regenerateParticlePositions, 2000)
            break
        case 'KeyR':
            // Tecla R para colores aleatorios
            randomizeColors()
            break
    }
})

// Carpeta de Animación (minimizada por defecto)
const animationFolder = gui.addFolder('🌊 Animación')
animationFolder.add(animationParams, 'speed', 0.1, 5.0, 0.1).name('Velocidad Ondas')
animationFolder.add(animationParams, 'amplitude', 0.1, 3.0, 0.1).name('Amplitud Ondas')
animationFolder.add(animationParams, 'waveType', ['sin', 'cos', 'tan', 'combined']).name('Tipo de Onda')
animationFolder.add(animationParams, 'enableRotation').name('Rotación Automática')
animationFolder.add(animationParams, 'rotationSpeed', 0.0, 0.01, 0.001).name('Velocidad Rotación')
animationFolder.add(animationParams, 'enablePulse').name('Efecto Pulso')
animationFolder.add(animationParams, 'pulseSpeed', 0.5, 5.0, 0.1).name('Velocidad Pulso')

// Carpeta de Apariencia Visual (minimizada por defecto)
const visualFolder = gui.addFolder('🎨 Apariencia')
visualFolder.add(visualParams, 'particleSize', 0.01, 1.0, 0.01).name('Tamaño Partículas').onChange((value) => {
    if (!animationParams.enablePulse) {
        particlesMaterial.size = value
    }
})
visualFolder.addColor(particlesMaterial, 'color').name('Color Base')
visualFolder.add(visualParams, 'enableGlow').name('Efecto Brillo').onChange((value) => {
    particlesMaterial.blending = value ? THREE.AdditiveBlending : THREE.NormalBlending
})

// Expandir partículas por la pantalla
visualFolder.add(expansionParams, 'expandToScreen').name('📺 Expandir por Pantalla').onChange((value) => {
    regenerateParticlePositions()
    camera.position.z = value ? 15 : 3
})

visualFolder.add(expansionParams, 'expansionScale', 0.5, 3.0, 0.1).name('Escala Expansión').onChange(() => {
    if (expansionParams.expandToScreen) {
        regenerateParticlePositions()
    }
})

// Controles de atajos de teclado como checkboxes (minimizada por defecto)
const keyboardFolder = gui.addFolder('⌨️ Atajos de Teclado')

// Checkbox para pantalla completa (se mantiene sincronizado con la tecla F,
// el botón Esc del navegador, etc. gracias al listener de 'fullscreenchange')
const fullscreenController = keyboardFolder.add(keyboardStates, 'fullscreenActive').name('🖥️ Pantalla Completa').onChange((value) => {
    if (value !== Boolean(document.fullscreenElement)) {
        toggleFullscreen()
    }
})

document.addEventListener('fullscreenchange', () => {
    keyboardStates.fullscreenActive = Boolean(document.fullscreenElement)
    fullscreenController.updateDisplay()
})

// Checkbox para explosión continua con efecto de onda.
// El ID del intervalo se guarda para poder limpiarlo explícitamente al
// desactivar (o reactivar rápido) el checkbox, en vez de depender de que el
// propio intervalo se autodetenga en su siguiente tick.
let explosionIntervalId = null
keyboardFolder.add(keyboardStates, 'explosionActive').name('💥 Modo Explosión').onChange((value) => {
    if (explosionIntervalId !== null) {
        clearInterval(explosionIntervalId)
        explosionIntervalId = null
    }

    if (!value) return

    explosionIntervalId = setInterval(() => {
        const time = Date.now() * 0.001 // Tiempo para ondas

        for(let i = 0; i < count; i++) {
            const i3 = i * 3

            // Calcular distancia desde el centro para efecto radial
            const x = positions[i3]
            const y = positions[i3 + 1]
            const z = positions[i3 + 2]
            const distance = Math.sqrt(x*x + y*y + z*z)

            // Crear ondas explosivas que se propagan desde el centro
            const waveStrength = Math.sin(distance * 0.5 - time * 8) * 3
            const explosionForce = Math.cos(distance * 0.3 - time * 6) * 2

            // Aplicar fuerza radial desde el centro
            const normalizedDistance = distance > 0 ? 1 / distance : 0
            const forceX = x * normalizedDistance * (waveStrength + explosionForce)
            const forceY = y * normalizedDistance * (waveStrength + explosionForce)
            const forceZ = z * normalizedDistance * (waveStrength + explosionForce)

            // Añadir algo de aleatoriedad para hacer más orgánico
            const randomForce = 0.5
            positions[i3] += forceX * 0.02 + (Math.random() - 0.5) * randomForce
            positions[i3 + 1] += forceY * 0.02 + (Math.random() - 0.5) * randomForce
            positions[i3 + 2] += forceZ * 0.02 + (Math.random() - 0.5) * randomForce
        }
        particlesGeometry.attributes.position.needsUpdate = true
    }, 50) // Explosión más frecuente (cada 50ms) para mejor efecto
})

// Checkbox para colores aleatorios automáticos
let colorIntervalId = null
keyboardFolder.add(keyboardStates, 'randomColorsActive').name('🎨 Colores Automáticos').onChange((value) => {
    if (colorIntervalId !== null) {
        clearInterval(colorIntervalId)
        colorIntervalId = null
    }

    if (!value) return

    colorIntervalId = setInterval(randomizeColors, 500) // Cambio de colores cada 500ms
})

// Configurar fondo inicial
scene.background = new THREE.Color(visualParams.backgroundColor)

/**
 * Renderer - Motor de renderizado WebGL
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Animación - Loop principal de renderizado
 */
const clock = new THREE.Clock()

const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()

    // Actualizar partículas - Animación avanzada con parámetros del GUI
    for(let i = 0; i < count; i++)
    {
        let i3 = i * 3 // Índice para las coordenadas de cada partícula

        // Obtener posiciones originales de la partícula
        const x = particlesGeometry.attributes.position.array[i3]
        const z = particlesGeometry.attributes.position.array[i3 + 2]

        // Calcular animación según el tipo de onda seleccionado
        let waveValue = 0
        const timeSpeed = elapsedTime * animationParams.speed

        switch(animationParams.waveType) {
            case 'sin':
                waveValue = Math.sin(timeSpeed + x)
                break
            case 'cos':
                waveValue = Math.cos(timeSpeed + x)
                break
            case 'tan':
                waveValue = Math.tan(timeSpeed + x) * 0.1 // Reducir amplitud del tan
                break
            case 'combined':
                waveValue = Math.sin(timeSpeed + x) * Math.cos(timeSpeed + z)
                break
        }

        // Aplicar amplitud y asignar a coordenada Y
        particlesGeometry.attributes.position.array[i3 + 1] = waveValue * animationParams.amplitude

        // Efecto pulso en el tamaño
        if (animationParams.enablePulse) {
            const pulseValue = (Math.sin(elapsedTime * animationParams.pulseSpeed) + 1) * 0.5
            particlesMaterial.size = visualParams.particleSize * (0.5 + pulseValue)
        } else {
            particlesMaterial.size = visualParams.particleSize
        }
    }

    // Marcar que las posiciones necesitan ser actualizadas en la GPU
    particlesGeometry.attributes.position.needsUpdate = true

    // Rotación automática del sistema de partículas
    if (animationParams.enableRotation) {
        particles.rotation.y += animationParams.rotationSpeed
        particles.rotation.x += animationParams.rotationSpeed * 0.5
    }

    // Actualizar controles de cámara
    controls.update()

    // Renderizar la escena
    renderer.render(scene, camera)

    // Solicitar el siguiente frame de animación
    window.requestAnimationFrame(tick)
}

// Iniciar el loop de animación
tick()
