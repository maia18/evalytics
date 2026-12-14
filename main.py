import argparse
import logging
import threading
import webbrowser
import flet as ft

logger = logging.getLogger(__name__)

async def main(page: ft.Page) -> None:
    try:
        # ======================================================
        # CONFIGURAÇÃO DA APLICAÇÃO
        # ======================================================
        
        from components.core.globals import configurar_aplicacao
        configurar_aplicacao(page) 

        # ======================================================
        # FILE PICKER COMPARTILHADO
        # ======================================================

        seletor_arquivos = ft.FilePicker()
        
        page.file_picker_evidencias = seletor_arquivos
        page.services.append(seletor_arquivos)
        logger.info(
            "FilePicker de evidências registrado."
        )

        # ======================================================
        # TEMA
        # ======================================================
        
        from components.core.theme.theme_config import configurar_tema

        page.is_dark_mode = True
        configurar_tema(page, page.is_dark_mode)

        # ======================================================
        # AUTENTICAÇÃO E SESSÃO
        # ======================================================
        
        from components.core.auth.auth_state import auth_state
        from database.services.firebase_keys import FIREBASE_API_KEY

        await auth_state.inicializar_storage(page)
        sessao_restaurada = await auth_state.restaurar_sessao(
            page=page,
            api_key=FIREBASE_API_KEY,
        )

        # ======================================================
        # NAVEGAÇÃO INICIAL
        # ======================================================
        
        from components.core.navigator import Navigator
        from components.core.router.rotas_cts import ROTA_INICIAL
        
        if sessao_restaurada:
            logger.info(
                "Sessão persistida restaurada com sucesso."
            )
            Navigator(page).go("/inicio")

        else:
            logger.info(
                "Nenhuma sessão persistida encontrada."
            )
            Navigator(page).go(ROTA_INICIAL)

    except Exception:
        logger.exception(
            "Falha ao inicializar a aplicação."
        )
        raise

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    parser = argparse.ArgumentParser(description="Inicia o Evalytics.")
    parser.add_argument("--flet", action="store_true", help="Abre a versão Flet.")
    parser.add_argument("--host", default="127.0.0.1", help="Endereço do servidor web.")
    parser.add_argument("--port", type=int, default=8000, help="Porta do servidor web.")
    args = parser.parse_args()

    if args.flet:
        ft.run(main, assets_dir="assets")
    else:
        import uvicorn

        url = f"http://{args.host}:{args.port}/"
        threading.Timer(1.0, webbrowser.open, args=(url,)).start()
        uvicorn.run(
            "app.api:app",
            host=args.host,
            port=args.port,
            log_level="warning",
            access_log=False,
        )
