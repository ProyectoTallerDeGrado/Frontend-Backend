"""Pruebas de integracion del modulo ecosystem (portal publico y ferias)."""

from datetime import UTC, datetime, timedelta

from httpx import AsyncClient

from tests.conftest import MakeUser


async def test_public_portal_and_admin_crud(
    client: AsyncClient, make_user: MakeUser, login
) -> None:
    await make_user(rol="coordinador", email="coord.eco@test.com")
    headers = await login("coord.eco@test.com")

    # 1. Crear mentor, aliado, proyecto vitrina y feria desde el panel
    mentor = await client.post(
        "/api/v1/ecosystem/mentors",
        headers=headers,
        json={
            "nombre": "Lic. Ana Ríos",
            "rol": "jurado",
            "especialidad": "Marketing digital",
            "institucion": "FCEE · UAGRM",
            "linkedin_url": "https://linkedin.com/in/ana-rios",
            "orden": 1,
        },
    )
    assert mentor.status_code == 201, mentor.text
    mentor_id = mentor.json()["mentor_publico_id"]

    ally = await client.post(
        "/api/v1/ecosystem/allies",
        headers=headers,
        json={
            "nombre": "ONG Impulso Verde",
            "tipo": "ong",
            "descripcion": "Apoyo a emprendimientos sostenibles.",
            "orden": 1,
        },
    )
    assert ally.status_code == 201, ally.text

    project = await client.post(
        "/api/v1/ecosystem/showcase",
        headers=headers,
        json={
            "nombre": "Café del Campus",
            "sector": "gastronomica",
            "subsector": "Cafetería universitaria",
            "resumen": "Café artesanal preparado por estudiantes.",
            "etapa": "Incubación",
            "orden": 1,
        },
    )
    assert project.status_code == 201, project.text

    start = (datetime.now(UTC) + timedelta(days=10)).isoformat()
    fair = await client.post(
        "/api/v1/ecosystem/activities",
        headers=headers,
        json={
            "titulo": "Feria Distrito Emprende",
            "tipo": "feria",
            "alcance": "local",
            "fecha_inicio": start,
            "lugar": "Parque Urbano",
            "modalidad": "presencial",
            "registro_feria_abierto": True,
            "cupos": 2,
        },
    )
    assert fair.status_code == 201, fair.text
    fair_id = fair.json()["actividad_id"]

    # 2. El endpoint publico funciona SIN token
    pub = await client.get("/api/v1/ecosystem/public")
    assert pub.status_code == 200, pub.text
    payload = pub.json()
    assert len(payload["mentores"]) == 1
    assert payload["mentores"][0]["mentor_publico_id"] == mentor_id
    assert len(payload["aliados"]) == 1
    assert len(payload["proyectos"]) == 1
    assert payload["proyectos"][0]["sector"] == "gastronomica"
    assert len(payload["actividades"]) == 1
    assert payload["actividades"][0]["inscritos"] == 0

    # 3. Registro publico rapido a la feria (sin token)
    reg = await client.post(
        f"/api/v1/ecosystem/fairs/{fair_id}/register",
        json={
            "nombre_emprendimiento": "Café del Campus",
            "sector": "gastronomica",
            "nombre_contacto": "Luis Peña",
            "email": "luis@uagrm.edu.bo",
            "telefono": "70001234",
            "origen": "uagrm",
            "requiere_energia": True,
        },
    )
    assert reg.status_code == 201, reg.text
    reg_id = reg.json()["postulacion_feria_id"]
    assert reg.json()["codigo_registro"].startswith("FER-")

    # Correo duplicado en la misma feria → 409
    dup = await client.post(
        f"/api/v1/ecosystem/fairs/{fair_id}/register",
        json={
            "nombre_emprendimiento": "Otro Café",
            "sector": "gastronomica",
            "nombre_contacto": "Luis Peña",
            "email": "LUIS@uagrm.edu.bo",
            "origen": "uagrm",
        },
    )
    assert dup.status_code == 409
    assert dup.json()["error"]["code"] == "fair_registration_duplicate"

    # 4. Confirmar inscripcion y consultar estadisticas desde el panel
    confirmed = await client.patch(
        f"/api/v1/ecosystem/fairs/registrations/{reg_id}",
        headers=headers,
        json={"estado": "confirmada"},
    )
    assert confirmed.status_code == 200
    assert confirmed.json()["estado"] == "confirmada"

    stats = await client.get("/api/v1/ecosystem/fairs/stats", headers=headers)
    assert stats.status_code == 200
    s_data = stats.json()
    assert s_data["total_inscripciones"] == 1
    assert s_data["total_confirmadas"] == 1
    assert s_data["ferias_abiertas"] == 1
    gastro = next(x for x in s_data["por_sector"] if x["sector"] == "gastronomica")
    assert gastro["total"] == 1


async def test_fair_closed_and_permissions(
    client: AsyncClient, make_user: MakeUser, login
) -> None:
    await make_user(rol="coordinador", email="coord.eco2@test.com")
    await make_user(rol="emprendedor", email="emp.eco@test.com")
    coord_headers = await login("coord.eco2@test.com")
    emp_headers = await login("emp.eco@test.com")

    # Emprendedor no puede administrar el ecosistema
    denied = await client.get("/api/v1/ecosystem/mentors", headers=emp_headers)
    assert denied.status_code == 403

    # Actividad tipo convocatoria no acepta registro a feria
    start = (datetime.now(UTC) + timedelta(days=5)).isoformat()
    conv = await client.post(
        "/api/v1/ecosystem/activities",
        headers=coord_headers,
        json={
            "titulo": "Concurso Internacional",
            "tipo": "convocatoria",
            "alcance": "internacional",
            "fecha_inicio": start,
            "modalidad": "virtual",
            "registro_feria_abierto": True,
        },
    )
    assert conv.status_code == 201
    assert conv.json()["registro_feria_abierto"] is False

    closed = await client.post(
        f"/api/v1/ecosystem/fairs/{conv.json()['actividad_id']}/register",
        json={
            "nombre_emprendimiento": "Mi Proyecto",
            "sector": "tecnologica",
            "nombre_contacto": "Sara",
            "email": "sara@test.com",
        },
    )
    assert closed.status_code == 422
    assert closed.json()["error"]["code"] == "fair_registration_closed"
