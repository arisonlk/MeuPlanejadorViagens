/*
 * Meu Planejador de Viagens - utilitários compartilhados.
 * Este arquivo não envia dados para servidores e não depende de bibliotecas externas.
 */
(function () {
    'use strict';

    window.PlanejadorViagens = {
        estado: {
            rota: null,
            combustivel: null
        },
        formatarMoeda: function (valor) {
            const numero = Number(valor);
            if (!Number.isFinite(numero)) return 'R$ 0,00';
            return new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL'
            }).format(numero);
        },
        formatarDecimal: function (valor, casas) {
            const numero = Number(valor);
            const casasDecimais = casas === undefined ? 2 : casas;
            if (!Number.isFinite(numero)) return '0';
            return new Intl.NumberFormat('pt-BR', {
                minimumFractionDigits: casasDecimais,
                maximumFractionDigits: casasDecimais
            }).format(numero);
        },
        lerLocal: function (chave, padrao) {
            try {
                const valor = localStorage.getItem(chave);
                return valor === null ? padrao : JSON.parse(valor);
            } catch (erro) {
                return padrao;
            }
        },
        salvarLocal: function (chave, valor) {
            try {
                localStorage.setItem(chave, JSON.stringify(valor));
                return true;
            } catch (erro) {
                return false;
            }
        }
    };
})();
