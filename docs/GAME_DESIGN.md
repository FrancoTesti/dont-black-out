# Don't Black Out — Documento de Diseño (GDD + Arquitectura MVP)

> **Estado:** MVP jugable (backend + frontend 3D POV)  
> **Tipo:** Simulador web _sandbox_ por turnos en primera persona (POV 3D)  
> **Estética:** Escenas 3D _cel-shaded_ con contornos oscuros en **React Three Fiber / Three.js** (estilo _Telltale Games_) + efectos dinámicos de cámara y pantalla según el alcohol  
> **Tono:** Divertido, absurdo, **consumo responsable** y _safe for work_ (sin violencia sexual ni contenido turbio)  
> **Objetivo:** Arrancar la noche a las **22:00** y llegar a las **06:00** con el mayor **Hype** posible **sin quebrar** (_black out_).  
> **Plataforma:** 100% navegador (PC y celular), desplegado en **Render**.  
> **Código:** 100% en inglés (archivos, variables, entidades, rutas, tests, commits y README).  
> **Idioma del juego:** **Español e inglés (`ES | EN`)** con selector desde el día 1 (`frontend/src/i18n/es.ts`, `en.ts` + JSONB `{ es, en }` en DB).

---

## 1. Premisa y diferencia clave

No es una historia lineal: el jugador tiene **libertad total** para moverse entre zonas, decidir cuándo pasar de la previa al boliche, elegir qué tomar/comer/hacer y construir un grupo de amigos durante la noche.

Al terminar cada partida, se muestra un **resumen estilo Telltale** con estadísticas reales de todos los jugadores (_"El 31% también se pidió un agua a las 3:00 AM"_).

---

## 2. Reglas del tiempo y el turno

- **Inicio:** `22:00` en la Previa (Living).
- **Meta:** `06:00` (8 horas = ~24 a 32 turnos según acciones).
- Cada acción o cambio de zona consume entre **10 y 30 minutos** de reloj.
- Con el paso del tiempo, el **Alcohol baja levemente** de forma natural y la **Energía baja** progresivamente.
- El jugador puede decidir irse de la Previa al Boliche **en cualquier momento** (se recomienda entre `00:30` y `02:00`; ir muy temprano tiene menos hype, ir muy tarde puede tener más fila/entrada).

---

## 3. Estadísticas (5 barras + Amigos)

| Stat          |  Rango   | Cómo sube                                | Cómo baja                         | Condición crítica                                                              |
| :------------ | :------: | :--------------------------------------- | :-------------------------------- | :----------------------------------------------------------------------------- |
| **Alcohol**   | `0–100%` | Tragos, rondas, eventos                  | Agua, comida, patio/aire, tiempo  | `100%` → **Black Out (Derrota)**                                               |
| **Hype**      | `0–100+` | Bailar, charlar, tragos, amigos          | Quedarte solo, papelones, esperar | Define tu **puntaje** y tipo de final                                          |
| **Vejiga**    | `0–100%` | Tomar cualquier líquido (incluida agua)  | Ir al baño                        | `100%` → **Emergencia (Derrota / fuga)**                                       |
| **Energía**   | `0–100%` | Energizante, comida, descansar, hype     | Tiempo, bailar, caminar           | `0%` → **Te dormís (Derrota)**                                                 |
| **Plata ($)** |   `0+`   | _(fija según arquetipo + eventos raros)_ | Tragos, entrada, comida, agua     | Sin plata no podés comprar (igual podés pedir agua de la canilla / socializar) |
| **Amigos**    |   `0+`   | Charlar, bailar, ayudar a alguien        | Conflictos / alejarte             | **Multiplica el Hype** y actúa como **escudo** en peleas                       |

### Efectos visuales según el Alcohol (Frontend)

- **`0–30%`:** Imagen nítida, colores normales.
- **`31–60%`:** Colores más saturados y luces neón más vivas.
- **`61–85%`:** Ligero _blur_, cámara suavemente inclinada, botones con un mínimo "balanceo".
- **`86–99%`:** Visión túnel + alerta visual (_"¡Tomá agua o salí a tomar aire!"_).
- **`100%`:** Fade a negro → pantalla de final (_Black Out_).

---

## 4. Arquetipos jugables (MVP: 4)

Inspirado en `Class` del _Gestor de Rol_. Fomenta la rejugabilidad:

1. **The Social** — Arranca con **+2 amigos** y mejor chance al hablar con gente; menos tolerancia al alcohol.
2. **The Hype** — Gana **+20% de Hype** en acciones; arranca con más energía, pero la gasta más rápido.
3. **The Chill** — El alcohol le sube **15% menos** y desescala conflictos fácil; arranca con menos Hype.
4. **Iron Stomach** — Más energía y mejor recuperación con comida/agua; la vejiga le sube un poco más rápido.

---

## 5. Mapa (zonas libres)

### Fase 1: Previa (`22:00` en adelante)

- **Tu habitación (spawn en la cama):** arrancás acostado en tu cama y **no podés salir a la previa sin antes organizar el plan en el celular (`P`)**:
  - **Hacer previa en casa con los pibes:** habilita el living, la cocina, el baño y el patio con tus amigos.
  - **Ir directo al boliche (con amigos o solo):** salteás la previa en casa; agarrás el **DNI** de la mesita de luz, comprás la **entrada QR** ($15) y la puerta de tu cuarto te lleva directo al viaje en bondi + control del patovica.
- **NPCs con nombre, colisión sólida y sistema de Agrado (0–100%):** cada persona del juego tiene nombre sobre la cabeza, colisión física y conversación individual por tópicos (**Fútbol, Universidad, Escuela, Música, Buena onda** o **Comentario feo/irrespetuoso**). Según sus gustos sube o baja el **Agrado** (`>= 80%` suma `+1 Amigo`; comentarios irrespetuosos bajan fuerte el agrado y pueden provocar **pelea**, donde tus amigos te frenan o terminás en la guardia / afuera del boliche).
- **Living:** charlar, música, juegos tranqui, subir hype.
- **Cocina / Heladera:** servir tragos (barato/gratis), tomar agua, picar algo.
- **Baño:** bajar vejiga rápido (sin fila).
- **Patio:** tomar aire, bajar alcohol, recuperar algo de energía.
- _Puerta para salir:_ **Subir a la Combi (`combi`)** → escena 3D jugable en primera persona donde arrancás sentado, **te podés parar y caminar por el pasillo**, armar/agarrar tragos en la heladerita, tomar de a sorbos y **compartir tu vaso (`[R]`)** con los pibes (+16% agrado y menos alcohol acumulado para vos). Al llegar, te bajás a la **Entrada del Boliche (`club_entrance`)**, caminás por la vereda y las vallas y encarás a los **Patovicas Marcos y Rolo** en la puerta (control de **DNI + Entrada QR**; si los bardeás te echan directo).

### Fase 2: Boliche (hasta `06:00`)

- **Pista de baile:** salón gigante con túnel de barras LED RGB curvo y escenario de DJ escalonado; multitud animada y NPCs con nombre (Santi, Mica, Tomi, Valen, Cami, Lucho) a los que hacés click para hablar. Sube mucho el Hype y chance de hacer amigos; gasta energía.
- **Barra:** comprar tragos, agua, energizante (más caro que en la previa).
- **Baño:** baja vejiga (con chance de **fila** que suma minutos extra).
- **Patio / Sector tranqui:** baja alcohol, sube un poco la energía, charlas 1 a 1.
- **Puesto de comida (salida/patio):** pancho/hamburguesa → baja fuerte el alcohol y sube energía.

---

## 6. Acciones y consumibles (referencia MVP)

_(Valores aproximados para balancear al probar)_

| Acción / Ítem         | Tiempo |   Costo   | Alcohol | Hype  | Vejiga | Energía | Extra                     |
| :-------------------- | :----: | :-------: | :-----: | :---: | :----: | :-----: | :------------------------ |
| Agua                  |  10m   | $0 / bajo |  `-12`  | `-2`  | `+15`  |  `+5`   | —                         |
| Cerveza / Trago suave |  15m   |    `$`    |  `+14`  | `+10` | `+18`  |   `0`   | —                         |
| Trago fuerte          |  15m   |   `$$`    |  `+24`  | `+16` | `+12`  |  `-5`   | —                         |
| Energizante           |  10m   |   `$$`    |   `0`   | `+8`  | `+12`  |  `+25`  | —                         |
| Comida / Pancho       |  20m   |   `$$`    |  `-22`  | `+4`  |  `0`   |  `+20`  | —                         |
| Bailar                |  25m   |   `$0`    |  `-5`   | `+18` |  `+5`  |  `-15`  | Chance de hacer amigo     |
| Charlar / Socializar  |  20m   |   `$0`    |  `-4`   | `+12` |  `+5`  |  `-5`   | Alta chance de `+1 amigo` |
| Ir al baño            | 15–25m |   `$0`    |  `-3`   | `-2`  | `-100` |  `+5`   | Chance de fila en boliche |
| Tomar aire / Patio    |  20m   |   `$0`    |  `-12`  | `-5`  |  `0`   |  `+12`  | —                         |

---

### Bebidas, mezcla y ritmo

- Bebidas específicas: agua, cerveza, vino blanco, vino tinto, fernet, vodka, energizante.
- Mezclables (slider 0–100%): fernet+cola, vodka+jugo, vino tinto+soda, vino blanco+soda. Más porcentaje de alcohol → más pega.
- El vaso queda en la mano y se toma de a sorbos con click izquierdo. **Ritmo:** rápido (<1.5s entre sorbos) ×1.4 alcohol, lento (>3.4s) ×0.72.

---

## 7. Sistema de eventos y conflictos (el rol de los amigos)

En cada turno hay una probabilidad de disparar un **evento aleatorio** filtrado por `fase`, `zona`, `hora` y `rango de alcohol` (algunos con 2–3 opciones para elegir).

### Mecánica de conflicto / pelea

Cuando el evento de tensión aparece (ej. alguien te choca y se pudre en la pista o la barra):

- **Alcohol bajo (`< 50%`):** podés desescalar tranquilo y seguir (o incluso hacerte un amigo nuevo).
- **Alcohol alto (`>= 50%`) + CON amigos (`>= 2`):** tus amigos te frenan, te corren de ahí y te acercan un agua → **te salvan la partida** (perdés un poco de tiempo/hype).
- **Alcohol alto (`>= 50%`) + SOLO (`< 2` amigos):** riesgo alto de escalar a:
  - **Final: Te sacó el patovica** (noche terminada).
  - **Final: Guardia del hospital** (derrota dura).
  - **Escape:** te metés al baño/patio y perdés Hype + 30 min.

---

## 8. Finales desbloqueables (11)

_Nuevos: **Sin DNI** y **Sin entrada** (el patovica no te deja pasar)._

### Victorias (llegar a las `06:00`)

1. **Legend of the Night:** llegás a las 6 con Hype alto (`>= 80`) y `>= 4` amigos.
2. **Smooth Operator:** llegás a las 6 con Alcohol bajo (`<= 30%`) y buen Hype (`>= 50`).
3. **The Survivor:** llegás a las 6 raspando (energía `< 20` o alcohol `> 80%`).
4. **Quiet Night:** llegás a las 6 con Hype bajo (sano y salvo, cero drama).

### Derrotas (antes de las `06:00`)

5. **Black Out:** Alcohol llega a `100%` (te pedís un Uber antes de tiempo).
6. **Bathroom Emergency:** Vejiga llega a `100%` y tenés que abandonar.
7. **Asleep on the Couch:** Energía llega a `0%`.
8. **Bouncer / Hospital:** terminás en un conflicto estando solo y con alcohol alto _(se puede dividir en 2 finales: `Kicked Out` y `ER Visit` = 9 finales)._

---

## 9. Cuentas y modo invitado

- **Modo invitado (1 clic):** entra directo a jugar sin registrarse (clave para probar desde LinkedIn o el celular).
- **Cuenta registrada (JWT):** guarda tu historial de partidas, tu **álbum de finales desbloqueados (ej. `3 / 9`)** y tu mejor puntaje en el **ranking global**.
- _(Las decisiones anónimas igual suman a las estadísticas globales tipo Telltale)._

---

## 10. Arquitectura técnica (espejo de _Gestor de Rol_)

Se mantiene **exactamente la misma organización** de carpetas que `Gestor-de-turnos-para-partidas-de-juegos-de-Rol`:

```text
dont-black-out/
├── .github/workflows/ci.yml   # CI: build + lint + Vitest (backend & frontend)
├── docker-compose.yml         # PostgreSQL 17 local (puerto 5433)
├── e2e/                       # Tests E2E con Playwright
├── backend/                   # Node.js + Express + TS + MikroORM + Postgres
│   └── src/
│       ├── controllers/
│       ├── entities/
│       │   ├── User.entity.ts
│       │   ├── Archetype.entity.ts
│       │   ├── NightRun.entity.ts
│       │   ├── TurnLog.entity.ts
│       │   ├── Consumable.entity.ts
│       │   ├── GameEvent.entity.ts
│       │   ├── Ending.entity.ts
│       │   └── UserEnding.entity.ts
│       ├── repositories/
│       ├── routes/
│       ├── schemas/           # Validación con Zod
│       ├── security/          # scrypt, JWT, cookies HttpOnly, rate limit, headers
│       ├── services/          # Motor de reglas (todo calculado en server)
│       ├── scripts/           # Seed bilingüe ES/EN
│       ├── shared/
│       └── tests/             # Vitest
└── frontend/                  # React + Vite + TypeScript
    └── src/
        ├── assets/            # Escenas POV estilo Telltale
        ├── components/        # Hud, SceneView, ActionBar, EventModal, EndingCard
        ├── context/           # AuthContext, LanguageContext
        ├── hooks/
        ├── i18n/              # es.ts, en.ts
        ├── layouts/
        ├── pages/             # Home, Game, Endings, Leaderboard, Login
        └── services/          # Llamadas HTTP a la API
```

### Principio clave (anti-trampa)

El frontend **nunca** envía los nuevos valores de las barras. Solo envía:

- `POST /api/runs` — crear partida (elige arquetipo).
- `GET /api/runs/:id` — estado actual + acciones disponibles en la zona.
- `POST /api/runs/:id/move` — cambiar de zona o pasar al boliche.
- `POST /api/runs/:id/action` — ejecutar acción o consumir ítem.
- `POST /api/runs/:id/event-choice` — responder un evento aleatorio pendiente.
- `GET /api/runs/:id/summary` — resumen final + **porcentajes globales estilo Telltale**.
- `GET /api/leaderboard` — ranking de mejores noches.
- `GET /api/endings` — catálogo de finales (y cuáles desbloqueó el usuario).
- `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me`.

---

## 11. Roadmap (MVP vs. Futuro)

### Fase 1 — MVP jugable (~2–3 semanas)

- [ ] Estructura monorepo espejo + Postgres + MikroORM + seed inicial.
- [ ] Motor de reglas en backend (barras, reloj, zonas, conflicto/amigos, 9 finales) + tests con Vitest.
- [ ] 4 arquetipos, 9 consumibles/acciones, **15 eventos aleatorios** (incluyendo pelea/amigos y fila de baño).
- [ ] Frontend en React: Home, pantalla de juego con **escenas POV estilo Telltale** + **efectos de alcohol**, modal de eventos y resumen final con stats globales.
- [ ] Modo invitado + registro/login JWT + álbum de finales.
- [ ] CI en GitHub Actions + deploy en Render.

### Fase 2 — Ideas futuras (NO tocar antes del MVP)

- [ ] Panel admin para crear/aprobar eventos enviados por la comunidad.
- [ ] Multi-idioma (`EN` / `ES`).
- [ ] Más eventos (30–50) y mini-juegos cortos (ej. mantener equilibrio en la fila).
- [ ] Sonido ambiente / música con botón de mute.
- [ ] Escenas con 3D sutil (`React Three Fiber`) si pinta reemplazar `SceneView`.
