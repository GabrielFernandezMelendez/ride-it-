# Rodabola

Juego web cozy en isométrico: inclina el mapa y lleva la bola a la meta. 60 niveles en seis mundos, un mapa nuevo cada día con tabla mundial y una bola a tu gusto.

## Ponerlo en marcha

```bash
npm install
npm start       # http://localhost:4200 (sin tabla de jugadores: solo existe en Firebase)
npm test
npm run build   # sale en dist/rodabola/browser
```

## Publicar en Firebase

Al fusionar un PR, `.github/workflows/publicar.yml` pasa las pruebas y publica las reglas de Firestore y la web en `https://<id-del-proyecto>.web.app`. El proyecto se toma de la clave, así que no hay que escribirlo en ningún archivo. Solo hay que prepararlo una vez, en el plan gratuito:

1. **Proyecto.** En la [consola de Firebase](https://console.firebase.google.com) pulsa «Crear un proyecto». El ID que elijas será la dirección de la web. Google Analytics no hace falta.
2. **App web.** En la portada del proyecto pulsa el icono `</>`, ponle nombre, marca «Configurar también Firebase Hosting» y regístrala. Los pasos de instalación que salen después se pueden saltar.
3. **Base de datos.** En «Firestore Database», «Crear base de datos», ubicación `eur3` y modo de producción.
4. **Cuentas anónimas.** En «Authentication», «Comenzar», pestaña «Método de acceso», activa «Anónimo».
5. **Clave.** En ⚙ «Configuración del proyecto», «Cuentas de servicio», «Generar nueva clave privada». Se descarga un `.json`.
6. **Secreto.** En GitHub, Settings → Secrets and variables → Actions, crea `FIREBASE_SERVICE_ACCOUNT` y pega el contenido completo del archivo. Después bórralo del ordenador: es una llave, no se sube al repositorio ni se manda por chat.

Sin los pasos 2 a 4 el juego funciona, pero sin tabla de jugadores.

## Arquitectura

Hexagonal, con la interfaz en atomic design.

| Carpeta | Qué hay |
| --- | --- |
| `src/app/dominio` | Reglas del juego sin Angular ni navegador: física, generador de mapas, progreso, tabla |
| `src/app/aplicacion` | Casos de uso y `puertos` |
| `src/app/infraestructura` | Adaptadores: guardado local, Firebase y dibujo en canvas |
| `src/app/ui` | `atomos`, `moleculas`, `organismos` y `paginas` |

- **Mapas.** Salen de una semilla, así que no se guardan ni se descargan. Se descarta todo mapa sin camino a la meta y a las tres estrellas, y las pruebas juegan los 60 niveles y dos años de mapas del día. Cambiar `generador.ts` o las semillas de `mundos.ts` cambia los mapas de todos: si se hace con el juego publicado, los tiempos guardados dejan de ser comparables.
- **Física.** A paso fijo de 1/120 s y reloj medido en pasos: un móvil lento no da ventaja ni la quita.
- **Mapa del día.** Cambia a medianoche en España. Cada jugador tiene una marca por día en `dias/{fecha}/marcas/{uid}`. El puesto y la gráfica se calculan con recuentos: abrir la tabla cuesta unas 35 lecturas, sean cuantos sean los jugadores.
- **Trampas.** Las reglas impiden tocar marcas ajenas, otros días, empeorar el tiempo o bajar de 3 segundos. El tiempo lo mide el navegador, así que alguien con conocimientos podría enviar uno falso.
