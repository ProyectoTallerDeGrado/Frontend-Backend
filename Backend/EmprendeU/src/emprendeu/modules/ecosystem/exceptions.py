"""Errores de dominio del modulo ecosystem."""

from emprendeu.core.errors import ConflictError, DomainError, NotFoundError


class EcosystemItemNotFound(NotFoundError):
    code = "ecosystem_item_not_found"

    def __init__(self, item: str) -> None:
        super().__init__(f"{item} no encontrado.")


class FairClosed(DomainError):
    code = "fair_registration_closed"
    status_code = 422

    def __init__(self) -> None:
        super().__init__("Esta actividad no tiene registro abierto para ferias.")


class FairFull(ConflictError):
    code = "fair_full"

    def __init__(self) -> None:
        super().__init__("Los cupos para esta feria ya se completaron.")


class FairRegistrationDuplicate(ConflictError):
    code = "fair_registration_duplicate"

    def __init__(self) -> None:
        super().__init__(
            "Ya existe una inscripcion activa con este correo para esta feria."
        )


class InvalidDateRange(DomainError):
    code = "invalid_date_range"
    status_code = 422

    def __init__(self) -> None:
        super().__init__("La fecha de fin no puede ser anterior a la fecha de inicio.")
