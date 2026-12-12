"""API HTTP do Evalytics.

O objeto ``app`` continua exposto em ``app.api`` para manter compatibilidade
com comandos ASGI como ``uvicorn app.api:app``.
"""

from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from database.indicadores import INDICADORES
from database.services.firebase_keys import FIREBASE_API_KEY

from .routes.evaluations import router as evaluations_router
from .routes.evidence import router as evidence_router
from .config import (
    MAX_FILE_SIZE,
    MAX_FILES_PER_EVALUATION,
    MAX_FILES_PER_INDICATOR,
    bucket,
    db,
    logger,
)

app = FastAPI(
    title="Evalytics Evidence API",
    version="1.2.0",
    description=(
        "API para avaliações institucionais e gerenciamento "
        "de evidências do Evalytics."
    ),
)

WEB_DIR = Path(__file__).resolve().parents[1] / "web"
app.mount("/static", StaticFiles(directory=WEB_DIR / "static"), name="static")
app.mount(
    "/assets",
    StaticFiles(directory=WEB_DIR.parents[1] / "assets"),
    name="assets",
)


@app.get("/", include_in_schema=False)
def landing_page():
    """Serve a interface web pública durante a migração gradual do Flet."""
    return FileResponse(WEB_DIR / "index.html", headers={"Cache-Control": "no-store"})


@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    """Serve o ícone original também no caminho padrão esperado pelos browsers."""
    return FileResponse(
        WEB_DIR.parents[1] / "assets" / "imgs" / "logo.ico",
        media_type="image/vnd.microsoft.icon",
    )


@app.get("/favicon.png", include_in_schema=False)
def favicon_png():
    """Serve o logo original em PNG para navegadores com suporte mais amplo."""
    return FileResponse(
        WEB_DIR.parents[1] / "assets" / "imgs" / "logo.png",
        media_type="image/png",
    )


@app.get("/indicadores", include_in_schema=False)
def indicadores_page():
    return FileResponse(WEB_DIR / "indicadores.html", headers={"Cache-Control": "no-store"})


@app.get("/desenvolvedores", include_in_schema=False)
def developers_page():
    return FileResponse(WEB_DIR / "desenvolvedores.html", headers={"Cache-Control": "no-store"})


@app.get("/login", include_in_schema=False)
def login_page():
    return FileResponse(WEB_DIR / "login.html", headers={"Cache-Control": "no-store"})


@app.get("/cadastro", include_in_schema=False)
def signup_page():
    return FileResponse(WEB_DIR / "login.html", headers={"Cache-Control": "no-store"})


@app.get("/inicio", include_in_schema=False)
def home_page():
    return FileResponse(WEB_DIR / "inicio.html", headers={"Cache-Control": "no-store"})


@app.get("/api/firebase-config", include_in_schema=False)
def firebase_web_config():
    return {"apiKey": FIREBASE_API_KEY}


@app.get("/api/catalogo-indicadores", include_in_schema=False)
def catalogo_indicadores():
    return INDICADORES


@app.get("/api/desenvolvedores", include_in_schema=False)
def catalogo_desenvolvedores():
    return FileResponse(
        WEB_DIR.parents[1] / "components" / "landing" / "data" / "desenvolvedores.json",
        media_type="application/json",
    )

app.include_router(evaluations_router)
app.include_router(evidence_router)

# Mantém disponíveis em ``app.api`` nomes usados por integrações existentes.
from .auth import get_user_id, require_user  # noqa: E402
from .dependencies import cleanup_partial_evaluation, get_owned_evaluation  # noqa: E402
from .routes.evaluations import create_evaluation, health, list_evaluations  # noqa: E402
from .routes.evidence import delete_evidence, get_evidence_url, list_evidence  # noqa: E402
from .schemas import EvaluationPayload, EvidenceManifestItem  # noqa: E402
from .validation import safe_filename, safe_path_segment, validate_file, validate_manifest  # noqa: E402

__all__ = [
    "MAX_FILE_SIZE",
    "MAX_FILES_PER_EVALUATION",
    "MAX_FILES_PER_INDICATOR",
    "app",
    "bucket",
    "create_evaluation",
    "delete_evidence",
    "db",
    "EvaluationPayload",
    "EvidenceManifestItem",
    "get_evidence_url",
    "get_owned_evaluation",
    "get_user_id",
    "health",
    "list_evaluations",
    "list_evidence",
    "logger",
    "require_user",
    "safe_filename",
    "safe_path_segment",
    "validate_file",
    "validate_manifest",
]
