"""Mapeo de tipos de notificacion a expresiones de Foki e URLs publicas para FCM."""

from __future__ import annotations

from typing import Literal

from emprendeu.core.config import get_settings

MoodId = Literal[
    "bienvenida",
    "feliz",
    "celebrando",
    "pensando",
    "duda",
    "esperando",
    "triste",
    "enojado",
    "descansando",
]

VALID_MOODS: tuple[MoodId, ...] = (
    "bienvenida",
    "feliz",
    "celebrando",
    "pensando",
    "duda",
    "esperando",
    "triste",
    "enojado",
    "descansando",
)

KIND_TO_MOOD: dict[str, MoodId] = {
    "sesion_agendada": "bienvenida",
    "sesion_registrada": "bienvenida",
    "sesion_realizada": "feliz",
    "sesion_cancelada": "triste",
    "recordatorio_sesion": "esperando",
    "compromiso_nuevo": "pensando",
    "recordatorio_compromiso": "duda",
    "compromiso_vencido": "triste",
    "recomendacion_nueva": "pensando",
    "capacitacion_nueva": "bienvenida",
    "capacitacion_inscrito": "feliz",
    "etapa_avanzada": "celebrando",
    "insignia_ganada": "feliz",
    "ausencia_leve": "esperando",
    "ausencia_media": "triste",
    "ausencia_alta": "enojado",
}

ALLOWED_MOBILE_ROUTES: tuple[str, ...] = (
    "/home",
    "/journey",
    "/mentoring",
    "/mentoring/tasks",
    "/training",
    "/coach",
    "/account",
)

ANUNCIO_PREFIX = "anuncio:"


def mood_for_kind(kind: str) -> MoodId:
    """Resuelve la expresion de Foki para un tipo de notificacion.

    Los anuncios manuales codifican la expresion como `anuncio:<mood>`.
    """
    if kind.startswith(ANUNCIO_PREFIX):
        candidate = kind[len(ANUNCIO_PREFIX) :]
        if candidate in VALID_MOODS:
            return candidate  # type: ignore[return-value]
    return KIND_TO_MOOD.get(kind, "bienvenida")


def image_url_for_mood(mood: str) -> str | None:
    """URL publica HTTPS del avatar 512x512 de Foki para FCM (`notification.image`).

    Solo devuelve URL cuando la base configurada usa HTTPS (Android/iOS no pueden
    descargar imagenes desde `http://localhost`).
    """
    if mood not in VALID_MOODS:
        return None
    settings = get_settings()
    base = (settings.push_assets_base_url or settings.web_url).strip().rstrip("/")
    if not base.startswith("https://"):
        return None
    return f"{base}/brand/foki/{mood}.png"
