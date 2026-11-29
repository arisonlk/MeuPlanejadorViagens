/*
 * Meu Planejador de Viagens - registro do service worker e instalação PWA.
 * Nenhum cálculo, mapa ou serviço existente é alterado por este arquivo.
 */
(function () {
    'use strict';

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('./service-worker.js', { scope: './' })
                .catch(function (erro) {
                    console.warn('Service worker não registrado:', erro);
                });
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        const botao = document.getElementById('botao-instalar-pwa');
        if (!botao) return;

        const jaInstalado = window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;

        if (jaInstalado) {
            botao.hidden = true;
            return;
        }

        let eventoInstalacao = null;

        window.addEventListener('beforeinstallprompt', function (evento) {
            evento.preventDefault();
            eventoInstalacao = evento;
            botao.hidden = false;
        });

        botao.addEventListener('click', function () {
            if (!eventoInstalacao) return;

            botao.hidden = true;
            eventoInstalacao.prompt();

            eventoInstalacao.userChoice.then(function (resultado) {
                if (resultado.outcome !== 'accepted') {
                    botao.hidden = false;
                }
                eventoInstalacao = null;
            });
        });

        window.addEventListener('appinstalled', function () {
            botao.hidden = true;
            eventoInstalacao = null;
        });
    });
})();
