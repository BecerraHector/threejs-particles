# Partículas 3D — Three.js

Escena 3D interactiva con 50.000 partículas animadas en forma de onda,
construida con [Three.js](https://threejs.org/) y controlada en tiempo real
con un panel [lil-gui](https://lil-gui.georgealways.com/).

## Funcionalidad

- **Animación de onda**: las partículas se mueven en Y según una función
  `sin`, `cos`, `tan` o una combinación de ambas, configurable desde el panel.
- **Efecto de pulso**: el tamaño de las partículas oscila con el tiempo.
- **Rotación automática** opcional de todo el sistema de partículas.
- **Expansión a pantalla completa** vs. cubo compacto, con escala ajustable.
- **Controles de cámara** por mouse (OrbitControls).

### Atajos de teclado

| Tecla | Acción |
|-------|--------|
| `F`   | Pantalla completa |
| `Espacio` | Explosión momentánea (las partículas vuelven a su distribución base en 2s) |
| `R`   | Randomiza los colores una vez |

También hay checkboxes equivalentes en el panel (⌨️ Atajos de Teclado) para
activar "Modo Explosión" y "Colores Automáticos" de forma continua.

## Uso

Sin build ni dependencias que instalar — Three.js, OrbitControls y lil-gui se
cargan desde CDN. Basta con abrir `index.html` en el navegador, o servirlo
con cualquier servidor estático:

```bash
python -m http.server 8000
# abrir http://localhost:8000
```

## Estructura

```
index.html   # markup + carga de Three.js/OrbitControls/lil-gui vía CDN
style.css    # estilos del canvas a pantalla completa
script.js    # escena, partículas, animación y controles del GUI
```

## Requisitos

- Un navegador con soporte WebGL.

## Licencia

MIT
