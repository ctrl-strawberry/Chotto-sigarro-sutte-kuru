# Kuro · Claro de otoño

Abre Kuro-DPS.html en un navegador con WebGL 2. Los recursos están incluidos. La cámara arranca a 20° de la vertical. El terreno es una ilustración proyectada en perspectiva, con los dos modelos 3D sobre el claro. El maniquí de entrenamiento utiliza la geometría original completa de Male-base-mesh.blend, con un material de entrenamiento. El maniquí es inmortal. El DPS suma el daño del último segundo de juego. Cada serie alterna dos zarpazos de 14 y un mordisco de 17.

| Control | Acción |
|---|---|
| Clic en el suelo | Correr al punto marcado. Otro clic cambia el destino |
| Clic en el maniquí | Acercarse y atacar en serie hasta marcar otro destino o saltar |
| Mayús | Mantén pulsada para andar |
| Espacio | Salto vertical |
| J | Un ataque. Mantén pulsada para encadenar |
| K o clic derecho | Salto al objetivo. Pulsa J en el aire para encadenar el golpe |
| H | Huellas de los apoyos. Ámbar delante y azul detrás |
| C | Alternar entre 20° y 42° |
| Rueda | Zoom |
| V | Demostración. Haz clic en el terreno para tomar el control |
| T | Cámara lenta |
| L | Inspeccionar el paso de perfil |
| P o Escape | Pausa |
| R | Reiniciar |
| M | Silenciar el zarpazo |

En pantalla táctil toca el suelo para correr o toca al maniquí para atacar. Los botones inferiores permiten saltar, abalanzarse, atacar o andar.

## Desarrollo

El movimiento se calcula a 120 Hz. La orientación de la columna depende de la velocidad angular. La zancada interior se acorta. Durante el apoyo se guarda la posición mundial del talón y se libera cuando empieza la elevación o se necesita reposicionar la extremidad. La cola responde con retardo. Las articulaciones se aplican a la superficie continua con 31 matrices en WebGL 2.

Ejecuta `node cenital/test.cjs` para probar la locomoción y los ataques. Con `python3 cenital/build.py` puedes reconstruir el HTML y el ZIP. El archivo base.js ya contiene la malla exportada. Para volver a exportar desde el archivo de Blender original utiliza `blender -b --factory-startup --disable-autoexec ~/Male-base-mesh.blend -P cenital/exportar.py`.

El efecto Poisonous Slashes procede del paquete de CraftPix facilitado para el proyecto. El sonido de garra es 03_Claw_03.wav. El resto de acciones son silenciosas.
