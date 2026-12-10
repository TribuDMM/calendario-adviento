#!/usr/bin/env python3
"""Lee los eventos de demamiamami.com y deja datos/eventos.json para el calendario.

Solo lee la web. Guarda en datos/cache.json el detalle de cada evento para no
volver a pedirlo si no ha cambiado.
"""
import datetime as dt
import html
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

WEB = "https://www.demamiamami.com"
RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "datos" / "eventos.json"
CACHE = RAIZ / "datos" / "cache.json"
MADRID = ZoneInfo("Europe/Madrid")
AGENTE = "CalendarioAdvientoDMM/1.0 (+https://github.com/TribuDMM)"
VERSION_CACHE = 4
# Páginas de las que sacamos los planes. El calendario no enlaza nunca a ellas: si
# el enlace de entradas apunta ahí, se deja vacío y la ficha se abre en De Mami a
# Mami. Solo se guarda el enlace cuando lleva a la web oficial del sitio o a una
# venta de entradas de verdad.
AGENDAS_AJENAS = (
    "mmalaga.es", "planastico.com", "mundomenudo.com", "valenkids.com",
    "valenciaextra.com", "planomato.com", "ladiversiva.com", "agendamenuda.es",
    "yuzin.com",
)
MESES = {m: i + 1 for i, m in enumerate(
    ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
     "septiembre", "octubre", "noviembre", "diciembre"])}
# La hora puede faltar o salir a medias («00») en los eventos sin hora: entonces
# se coge igualmente el día de inicio y el de fin, y la hora se deja vacía.
HORARIO = re.compile(
    r"Hora de Comienzo\s+\w+,\s+(\w+)\s+(\d{1,2}),\s+(\d{4})(?:\s+(\d{1,2}:\d{2})|\s+\d{1,2}(?![\d:]))?\s+"
    r"Hora de Finalizaci[oó]n\s+\w+,\s+(\w+)\s+(\d{1,2}),\s+(\d{4})(?:\s+(\d{1,2}:\d{2}))?")
# Algunas fichas (las que trae Make con enlace de fuera) no muestran ese bloque
# de horario. Ahí la única fecha de fin que hay está escrita en el texto, en la
# línea «Cuándo: del 4 de diciembre al 10 de enero». Sin esto, el plan se guarda
# como de un solo día y el calendario deja casillas vacías.
CUANDO = re.compile(
    r"Cuándo:\s*del\s+(\d{1,2})(?:\s+de\s+(\w+))?\s+al\s+(\d{1,2})\s+de\s+(\w+)", re.I)


def pedir(url, intentos=4, es_json=True):
    for n in range(intentos):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": AGENTE})
            with urllib.request.urlopen(req, timeout=60) as r:
                cuerpo = r.read().decode("utf-8", "replace")
                return (json.loads(cuerpo) if es_json else cuerpo), r.headers
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
            if n == intentos - 1:
                raise
            print(f"  reintento {n + 1} {url}: {e}", file=sys.stderr)
            time.sleep(3 * (n + 1))


def fin_del_texto(pagina, inicio):
    """La fecha de fin sacada de la línea «Cuándo» del texto de la ficha.

    Devuelve None si no la pone o si no cuadra. Si el mes del final es anterior
    al del principio, es que cambia de año (del 20 de noviembre al 6 de enero).
    """
    m = CUANDO.search(pagina)
    if not m or not inicio:
        return None
    dia_fin, mes_fin = int(m.group(3)), (m.group(4) or "").lower()
    if mes_fin not in MESES:
        return None
    arranque = dt.date.fromisoformat(inicio)
    anio = arranque.year + 1 if MESES[mes_fin] < arranque.month else arranque.year
    try:
        fin = dt.date(anio, MESES[mes_fin], dia_fin)
    except ValueError:
        return None
    return fin.isoformat() if fin >= arranque else None


def horario_de_la_ficha(enlace, inicio=None):
    """La ficha pública trae «Hora de Comienzo» y «Hora de Finalización» completas."""
    pagina, _ = pedir(enlace, es_json=False)
    pagina = limpio(pagina)
    m = HORARIO.search(pagina)
    if not m:
        fin = fin_del_texto(pagina, inicio)
        return {"fin": fin, "hora": None, "hora_fin": None} if fin else None
    mi, di, ai, hi, mf, df, af, hf = m.groups()
    if mi.lower() not in MESES or mf.lower() not in MESES:
        return None
    return {
        "inicio": dt.date(int(ai), MESES[mi.lower()], int(di)).isoformat(),
        "fin": dt.date(int(af), MESES[mf.lower()], int(df)).isoformat(),
        "hora": None if not hi or hi == "00:00" else hi.zfill(5),
        "hora_fin": None if not hf or hf in ("00:00", hi) else hf.zfill(5),
    }


def todos(ruta, campos):
    pagina, salida = 1, []
    while True:
        datos, cab = pedir(f"{WEB}/wp-json/wp/v2/{ruta}?per_page=100&page={pagina}&_fields={campos}")
        salida.extend(datos)
        total = int(cab.get("X-WP-TotalPages") or 1)
        if pagina >= total:
            return salida
        pagina += 1


def foto_destacada(media_id):
    """Dirección de la imagen destacada de un evento, o "" si no se puede leer."""
    if not media_id:
        return ""
    try:
        datos, _ = pedir(f"{WEB}/wp-json/wp/v2/media/{media_id}?_fields=source_url")
        return datos.get("source_url") or ""
    except Exception as e:
        print(f"  sin foto {media_id}: {e}", file=sys.stderr)
        return ""


def limpio(texto):
    texto = html.unescape(re.sub(r"<[^>]+>", " ", texto or ""))
    return re.sub(r"\s+", " ", texto).strip()


def resumen(texto, largo=260):
    texto = limpio(texto)
    if len(texto) <= largo:
        return texto
    corte = texto[:largo].rsplit(" ", 1)[0]
    return corte.rstrip(",.;:") + "…"


def fecha(valor):
    try:
        return dt.date.fromisoformat((valor or "")[:10]).isoformat()
    except ValueError:
        return None


def enlace_entradas(url):
    """El enlace de entradas, solo si merece la pena enseñarlo.

    Tiene que ser de fuera (dentro ya está «Ver el plan») y no puede ser una de
    las agendas de las que sacamos los planes. Si no vale, devuelve "" y la ficha
    del calendario se queda sin el botón «Entradas».
    """
    url = html.unescape((url or "").strip())
    if not url or url.startswith(WEB):
        return ""
    host = (urllib.parse.urlsplit(url).hostname or "").lower()
    if any(host == d or host.endswith("." + d) for d in AGENDAS_AJENAS):
        return ""
    return url


def es_gratis(texto):
    return bool(re.search(r"\b(gratis|gratuit[oa]s?|entrada libre|sin coste)\b", texto or "", re.I))


def anio_adviento(hoy):
    return hoy.year if hoy.month >= 10 else hoy.year - 1


def main():
    hoy = dt.datetime.now(MADRID).date()
    anio = anio_adviento(hoy)
    desde, hasta = dt.date(anio, 12, 1), dt.date(anio + 1, 1, 6)

    cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    ciudades = {t["id"]: limpio(t["name"]) for t in todos("event-location", "id,name")}
    tipos = {t["id"]: limpio(t["name"]) for t in todos("event-type", "id,name")}
    lista = todos("events", "id,modified,link,title,event-location,event-type,featured_media")
    print(f"{len(lista)} eventos en la web")

    nuevos, fichas, eventos, ultimo = 0, 0, [], ""
    for ev in lista:
        det = {}
        clave = str(ev["id"])
        ultimo = max(ultimo, ev.get("modified") or "")
        guardado = cache.get(clave)
        if not guardado or guardado.get("modified") != ev.get("modified"):
            try:
                det, _ = pedir(f"{WEB}/wp-json/get_event_details/v1/data/{ev['id']}/0")
            except Exception as e:  # una ficha rota no para el resto
                print(f"  sin detalle {ev['id']}: {e}", file=sys.stderr)
                continue
            # La web devuelve false para los eventos que ya han pasado.
            if not isinstance(det, dict):
                det = {}
            if not det and guardado and guardado.get("inicio"):
                # Un plan pasado que ya teníamos: nos quedamos con lo de antes
                # y solo cogemos su foto nueva. Si no, al cambiarle la foto se
                # caería del calendario.
                guardado = dict(guardado, modified=ev.get("modified"))
                foto = foto_destacada(ev.get("featured_media"))
                if foto:
                    guardado["imagen"] = foto
                det = None
        if det is None:
            pass
        elif not guardado or guardado.get("modified") != ev.get("modified"):
            inicio = fecha(det.get("event_start_date"))
            guardado = {
                "modified": ev.get("modified"),
                "inicio": inicio,
                "fin": inicio,
                "hora": None,
                "hora_fin": None,
                "lugar": limpio(det.get("event_loc")),
                "imagen": det.get("event_img_url") or "",
                "entradas": enlace_entradas(det.get("event_tcket_url")),
                "organiza": limpio(det.get("hosted_by")),
                "texto": resumen(det.get("event_desc")),
                "gratis": es_gratis(det.get("event_desc")),
            }
            nuevos += 1
            time.sleep(0.25)

        if guardado.get("v") != VERSION_CACHE:
            if guardado.get("inicio"):
                try:
                    horario = horario_de_la_ficha(ev["link"], guardado["inicio"])
                except Exception as e:
                    print(f"  sin ficha {ev['id']}: {e}", file=sys.stderr)
                    horario = None
                guardado.update(horario or {"fin": guardado["inicio"], "hora": None, "hora_fin": None})
                fichas += 1
                time.sleep(0.25)
            guardado["v"] = VERSION_CACHE
        cache[clave] = guardado

        inicio, fin = guardado.get("inicio"), guardado.get("fin") or guardado.get("inicio")
        if not inicio:
            continue
        # Sin foto o sin título no entra: la casilla del calendario se vería coja
        # o en blanco. Lo de la foto pasa cuando el sitio de origen tampoco tiene
        # cartel; lo del título, cuando un evento se creó mal. Si esto dejara un
        # día sin plan, lo suyo es arreglar el evento en la web, no quitar el
        # filtro: el aviso de abajo dice cuál es.
        titulo = limpio(ev["title"]["rendered"])
        if not guardado.get("imagen") or not titulo:
            falta = "foto" if titulo else "título"
            print(f"  sin {falta}, fuera del calendario: {ev['id']} {titulo or ev['link']}")
            continue
        if fin < inicio:
            fin = inicio
        if dt.date.fromisoformat(fin) < desde or dt.date.fromisoformat(inicio) > hasta:
            continue
        eventos.append({
            "id": ev["id"],
            "titulo": titulo,
            "enlace": ev["link"],
            "inicio": inicio,
            "fin": fin,
            "hora": guardado.get("hora"),
            "hora_fin": guardado.get("hora_fin"),
            "lugar": guardado.get("lugar"),
            "ciudad": ", ".join(ciudades[c] for c in ev.get("event-location", []) if c in ciudades),
            "categoria": ", ".join(tipos[t] for t in ev.get("event-type", []) if t in tipos),
            "imagen": guardado.get("imagen"),
            # Otra vez por el filtro, por si el caché viene de antes de ponerlo.
            "entradas": enlace_entradas(guardado.get("entradas")),
            "organiza": guardado.get("organiza"),
            "texto": guardado.get("texto"),
            "gratis": guardado.get("gratis"),
        })

    vivos = {str(ev["id"]) for ev in lista}
    cache = {k: v for k, v in cache.items() if k in vivos}
    eventos.sort(key=lambda e: (e["inicio"], e["hora"] or "99:99", e["titulo"]))

    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=0, sort_keys=True) + "\n")
    datos = {
        "anio": anio,
        "ultimo_cambio_web": ultimo,
        "eventos": eventos,
    }
    anterior = json.loads(SALIDA.read_text()) if SALIDA.exists() else {}
    if {k: anterior.get(k) for k in datos} != datos:
        datos["actualizado"] = dt.datetime.now(MADRID).isoformat(timespec="minutes")
        SALIDA.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n")
        print(f"eventos.json al día: {len(eventos)} planes entre el 1 de diciembre y Reyes")
    else:
        print("sin cambios en los planes")
    print(f"detalles pedidos esta vez: {nuevos}, fichas leídas: {fichas}")


if __name__ == "__main__":
    main()
