/*
 * Meu Planejador de Viagens - cálculo de combustível.
 * Apenas duas configurações: preço por litro e consumo do veículo em km/l.
 * A distância usada vem da rota calculada no mapa. Nenhum valor é buscado na internet.
 */
(function () {
    'use strict';

    const CHAVE_CONFIGURACAO = 'mpv.combustivel';

    document.addEventListener('DOMContentLoaded', function () {
        const campos = {
            preco: document.getElementById('preco-combustivel'),
            consumo: document.getElementById('consumo-veiculo')
        };

        const resultados = {
            litros: document.getElementById('resultado-litros'),
            custo: document.getElementById('resultado-custo')
        };

        const aviso = document.getElementById('aviso-rota');
        if (!campos.preco || !campos.consumo) return;

        let mensagemPropria = '';
        let rotaAtual = null;

        function api() {
            if (!window.PlanejadorViagens) window.PlanejadorViagens = {};
            return window.PlanejadorViagens;
        }

        function numero(valor) {
            const texto = String(valor === null || valor === undefined ? '' : valor)
                .trim()
                .replace(/\s/g, '')
                .replace(',', '.');
            return texto === '' ? NaN : Number(texto);
        }

        function formatarDecimal(valor, casas) {
            const util = api();
            if (typeof util.formatarDecimal === 'function') return util.formatarDecimal(valor, casas);
            return new Intl.NumberFormat('pt-BR', {
                minimumFractionDigits: casas,
                maximumFractionDigits: casas
            }).format(Number(valor));
        }

        function formatarMoeda(valor) {
            const util = api();
            if (typeof util.formatarMoeda === 'function') return util.formatarMoeda(valor);
            return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(valor));
        }

        function estado() {
            const util = api();
            if (!util.estado) util.estado = {};
            return util.estado;
        }

        function definirAviso(mensagem, tipo) {
            if (!aviso) return;
            aviso.textContent = mensagem;
            aviso.className = 'aviso-rota ' + tipo;
            aviso.hidden = false;
            mensagemPropria = mensagem;
        }

        function limparAviso() {
            if (!aviso || aviso.textContent !== mensagemPropria) return;
            aviso.textContent = '';
            aviso.hidden = true;
            aviso.className = 'aviso-rota';
            mensagemPropria = '';
        }

        function salvarConfiguracao() {
            const util = api();
            const dados = {
                precoPorLitro: campos.preco.value.trim(),
                consumoKmPorLitro: campos.consumo.value.trim()
            };
            if (typeof util.salvarLocal === 'function') util.salvarLocal(CHAVE_CONFIGURACAO, dados);
            else {
                try {
                    localStorage.setItem(CHAVE_CONFIGURACAO, JSON.stringify(dados));
                } catch (erro) { /* armazenamento indisponível */ }
            }
        }

        function carregarConfiguracao() {
            const util = api();
            const ler = function (chave) {
                if (typeof util.lerLocal === 'function') return util.lerLocal(chave, null);
                try {
                    const bruto = localStorage.getItem(chave);
                    return bruto ? JSON.parse(bruto) : null;
                } catch (erro) {
                    return null;
                }
            };

            const dados = ler(CHAVE_CONFIGURACAO);
            if (dados && typeof dados === 'object') {
                if (dados.precoPorLitro !== undefined && dados.precoPorLitro !== null) {
                    campos.preco.value = String(dados.precoPorLitro).replace(',', '.');
                }
                if (dados.consumoKmPorLitro !== undefined && dados.consumoKmPorLitro !== null) {
                    campos.consumo.value = String(dados.consumoKmPorLitro).replace(',', '.');
                }
            }
        }

        function limparResultados() {
            if (resultados.litros) resultados.litros.textContent = '—';
            if (resultados.custo) resultados.custo.textContent = '—';
        }

        function calcular() {
            const distanciaKm = rotaAtual ? Number(rotaAtual.distanciaKm) : NaN;
            if (!Number.isFinite(distanciaKm) || distanciaKm <= 0) {
                limparResultados();
                return false;
            }

            const preco = numero(campos.preco.value);
            const consumo = numero(campos.consumo.value);

            if (campos.preco.value.trim() === '' || !Number.isFinite(preco) || preco < 0) {
                definirAviso('Informe o preço do combustível por litro.', 'erro');
                limparResultados();
                return false;
            }
            if (campos.consumo.value.trim() === '' || !Number.isFinite(consumo) || consumo <= 0) {
                definirAviso('Informe o consumo do veículo em km/l.', 'erro');
                limparResultados();
                return false;
            }

            const litros = distanciaKm / consumo;
            const custo = litros * preco;
            if (resultados.litros) resultados.litros.textContent = formatarDecimal(litros, 1) + ' L';
            if (resultados.custo) resultados.custo.textContent = formatarMoeda(custo);
            limparAviso();

            const detalhes = {
                distanciaKm: distanciaKm,
                consumoKmPorLitro: consumo,
                precoPorLitro: preco,
                litros: litros,
                custoTotal: custo
            };
            estado().combustivel = detalhes;
            document.dispatchEvent(new CustomEvent('combustivel:calculado', { detail: detalhes }));
            return true;
        }

        [campos.preco, campos.consumo].forEach(function (campo) {
            campo.addEventListener('input', function () {
                salvarConfiguracao();
                calcular();
            });
        });

        document.addEventListener('rota:calculada', function (evento) {
            rotaAtual = evento.detail;
            calcular();
        });

        document.addEventListener('rota:invalidada', function () {
            rotaAtual = null;
            estado().combustivel = null;
            limparResultados();
        });

        carregarConfiguracao();
        limparResultados();
    });
})();
