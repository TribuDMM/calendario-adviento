# Calendario de Adviento · De Mami a Mami

Página con 24 casillas, del 1 al 24 de diciembre. Cada día se abre una casilla con un plan para ir con peques, sacado de la agenda de [demamiamami.com](https://www.demamiamami.com/eventos-y-actividades-para-ninos/).

## De dónde salen los planes

- `herramientas/actualizar_eventos.py` lee los eventos publicados en la web y deja en `datos/eventos.json` los que caen entre el 1 de diciembre y Reyes, con su día de inicio, día de fin y hora (sacados de la ficha pública). Si la ficha no trae hora, el plan entra igual, sin hora.
- La tarea «Actualizar eventos» (`.github/workflows/actualizar-eventos.yml`) lo ejecuta cada 3 horas y sube los datos solo si han cambiado. También se puede lanzar a mano desde la pestaña Actions → «Actualizar eventos» → «Run workflow».
- Además, al abrir la página se miran los eventos publicados en la web después de la última revisión (hasta 100), así que un evento recién subido aparece enseguida. Hasta la siguiente revisión entra como plan de un día y sin hora.

Para que un plan entre en el calendario basta con publicarlo en la web como evento, con fecha, ciudad y foto. Los borradores no salen.

## Cómo se reparten los planes

Cada casilla lleva un plan principal y hasta 4 más del mismo día. Para que el calendario se vea variado:

1. Sale primero el plan que menos veces ha salido; a igualdad, el que lleva más días sin salir. Así los planes largos (un mes entero) van rotando en vez de repetirse seguidos.
2. Un plan con varias fichas (una por sesión) cuenta como un solo plan: se agrupan por título.
3. Después, el que empieza ese mismo día, y en «Todas» uno de otra ciudad distinta a la del día anterior.
4. Si un día no hay ningún plan, la casilla propone un plan en casa.

## Probar otra fecha

- `?hoy=2026-12-10` hace como si fuera ese día.
- `?vista=todo` deja abrir todas las casillas.
- `?ciudad=Valencia` elige la ciudad.
- `#dia-5` abre directamente la casilla 5.
