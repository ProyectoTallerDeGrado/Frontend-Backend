"""DTO HTTP de notificaciones."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, model_validator

from emprendeu.modules.notifications.moods import ALLOWED_MOBILE_ROUTES, MoodId


class NotificationOut(BaseModel):
    notificacion_id: int
    tipo: str
    titulo: str
    cuerpo: str
    ruta: str | None
    leida: bool
    creada_en: datetime


class UnreadCount(BaseModel):
    no_leidas: int


class DeviceIn(BaseModel):
    token: str = Field(min_length=10, max_length=512)
    plataforma: Literal["android", "ios"]
    soporta_avatar: bool = False


class BroadcastIn(BaseModel):
    """Aviso manual enviado desde el panel web a los celulares con la cara elegida de Foki."""

    titulo: str = Field(min_length=2, max_length=120)
    cuerpo: str = Field(min_length=2, max_length=500)
    mood: MoodId = "bienvenida"
    alcance: Literal["todos", "etapa", "emprendimiento"] = "todos"
    etapa_id: int | None = None
    emprendimiento_id: int | None = None
    ruta: str | None = "/home"

    @model_validator(mode="after")
    def _validate_target(self) -> "BroadcastIn":
        if self.alcance == "etapa" and self.etapa_id is None:
            raise ValueError("Debes elegir una etapa.")
        if self.alcance == "emprendimiento" and self.emprendimiento_id is None:
            raise ValueError("Debes elegir un emprendimiento.")
        if self.ruta is not None:
            cleaned = self.ruta.strip()
            if cleaned == "":
                self.ruta = None
            elif cleaned not in ALLOWED_MOBILE_ROUTES:
                raise ValueError("Pantalla de destino no valida.")
            else:
                self.ruta = cleaned
        return self


class BroadcastOut(BaseModel):
    enviados: int
    mood: MoodId
    titulo: str
    cuerpo: str
    alcance: Literal["todos", "etapa", "emprendimiento"]


class BroadcastHistoryItem(BaseModel):
    clave: str
    mood: MoodId
    titulo: str
    cuerpo: str
    ruta: str | None
    destinatarios: int
    enviado_en: datetime


class BroadcastOverviewOut(BaseModel):
    dispositivos_registrados: int
    usuarios_con_push: int
    fcm_configurado: bool
    envios_recientes: list[BroadcastHistoryItem]
