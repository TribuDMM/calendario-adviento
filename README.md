# Calendario de Adviento · De Mami a Mami

Página con 24 casillas, del 1 al 24 de diciembre. Cada día se abre una casilla con un plan para ir con peques, sacado de la agenda de [demamiamami.com](https://www.demamiamami.com/eventos-y-actividades-para-ninos/).

## De dónde salen los planes

- `herramientas/actualizar_eventos.py` lee los eventos publicados en la web y deja en `datos/eventos.json` los que caen entre el 1 de diciembre y Reyes.
- La tarea «Actualizar eventos» lo ejecuta cada 3 horas. También se puede lanzar a mano desde la pestaña Actions.
- Además, al abrir la página se miran los eventos publicados en la web después de la última revisión, así que un evento recién subido aparece enseguida.

Para que un plan entre en el calendario basta con publicarlo en la web como evento, con fecha, ciudad y foto.

## Probar otra fecha

- `?hoy=2026-12-10` hace como si fuera ese día.
- `?vista=todo` deja abrir todas las casillas.
- `?ciudad=Valencia` elige la ciudad.
- `#dia-5` abre directamente la casilla 5.
