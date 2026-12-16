# Kuro · El sendero de los cedros

Abre Kuro-Santuario.html en un navegador de escritorio con WebGL 2 y aceleración gráfica. El archivo integra todo el contenido y se puede usar sin conexión. El modo inicial reproduce el encuadre del bosque. Para recorrer el sendero completo, haz clic en el torii.

| Control | Acción |
| --- | --- |
| Clic o toque | Ir a un punto del camino |
| WASD o flechas | Desplazarse según la cámara |
| Mayús | Andar despacio |
| Arrastrar y rueda | Girar la cámara y ajustar el zoom |
| C | Alternar seguimiento y vista elevada |
| Espacio | Saltar |
| J | Zarpazo o mordisco |
| R | Volver a la roca y recuperar el encuadre inicial |

Al mover el puntero o tocar la escena aparecen los botones. El recorrido está limitado al sendero y los márgenes de la entrada. Es una escena de exploración independiente, sin maniquí de entrenamiento ni enemigos.

## Edición

Desde el directorio descomprimido ejecuta `python3 bioma/build.py` para regenerar el HTML y el ZIP. Se necesita Python 3, sin dependencias externas. El archivo index.html sirve como plantilla.

- En bosque.js están el terreno, la curva y altura del sendero, la distribución de los cedros, helechos, losas de piedra, torii y farol. La escala está en metros. Y es la vertical y el sendero avanza hacia −Z.
- En motor.js se encuentran los programas GLSL ES 3.00, la cámara, la lectura del GLB y los controles. La dirección lunar está en moon, el color y la densidad de la niebla en haze y optical, y la luz local en pool. La niebla se calcula por fragmento a partir de distancia, altura, dirección y ruido animado. Las sombras de contacto usan una máscara generada al inicio y una aproximación dinámica para Kuro.
- model.js y rig.js generan la malla de Kuro y aplican el esqueleto. game.js adapta el movimiento a la pendiente y a los límites del camino.
- Sugi-LOD.glb contiene el cedro, sus raíces y texturas. Las copas lejanas usan planos cruzados con pinos.png. El generador opcional pinos.cjs requiere Node y @napi-rs/canvas. El atlas ya está incluido.
- Ejecuta `node bioma/prueba.cjs` para comprobar el desplazamiento hasta el torii, el salto y la integridad de la geometría.
