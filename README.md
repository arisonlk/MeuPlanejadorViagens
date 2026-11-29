# Meu Planejador de Viagens

Aplicação web estática, em português, para calcular uma rota e estimar o custo de combustível. Tudo acontece no navegador: não há backend, login, banco de dados nem serviço pago.

## Tela principal

A tela principal possui apenas:

- **Origem** e **Destino**, com busca de localidades;
- botão **↑↓** para inverter a rota (a rota é recalculada automaticamente);
- **Preço do combustível (R$/litro)**;
- **Consumo do veículo (km/l)**;
- botão **Mapear →**.

Ao mapear, a tela mostra o mapa da rota, origem, destino, distância em km, tempo estimado, litros necessários e custo estimado de combustível.

Abaixo do mapa há uma seção independente **Tempo e Velocidade**, preservada da versão anterior: distância em km, botão **Usar rota**, ida e volta, velocidades de 80/120/140 km/h, **CALCULAR**, **LIMPAR CAMPOS** e comparativo de tempo. Ela não altera os cálculos de combustível nem o mapa.

Módulos removidos: Pedágios e Despesas, Resumo Financeiro, Histórico de Viagens e Painel da Viagem. Não há menu lateral, PDFs ou importação de despesas.

## Serviços utilizados

- **Leaflet + OpenStreetMap** para o mapa;
- **Nominatim** para a busca de origem e destino;
- **OSRM** para distância, duração e geometria da rota.

Esses serviços são públicos, não exigem chave de API e funcionam em HTTPS, inclusive no GitHub Pages. Eles têm limites de uso e não oferecem SLA; por isso a aplicação exibe mensagens claras quando estão indisponíveis. Nenhum dado é enviado para servidores próprios.

## Dados e privacidade

A única configuração salva é o preço do combustível e o consumo do veículo, no `LocalStorage` do navegador, na chave `mpv.combustivel`. Não há senhas, tokens ou chaves de API.

## Executar localmente

Basta abrir `index.html` no navegador. Para persistência estável do `LocalStorage`, sirva por HTTP:

```powershell
python -m http.server 8130 --bind 127.0.0.1
```

Depois acesse `http://127.0.0.1:8130/index.html`. Não é necessário PHP, Node, banco de dados ou build.

## Publicar no GitHub Pages

1. Envie para a branch principal os arquivos desta pasta: `index.html`, `css/`, `js/`, `README.md`, `.nojekyll` e `.gitignore`.
2. Em **Settings → Pages**, escolha **Deploy from a branch**, a branch principal e a pasta **/ (root)**.
3. Acesse `https://<usuario>.github.io/<nome-do-repositorio>/`.

Os caminhos internos são relativos, então funcionam tanto na raiz de um domínio quanto em um subdiretório do GitHub Pages. O arquivo `.nojekyll` evita processamento Jekyll. O site também funciona em HTTPS na Vercel.

## Instalação como aplicativo (PWA)

O projeto possui `manifest.webmanifest`, ícones em `icons/` e `service-worker.js`. No Chrome Android, ao acessar o site por HTTPS, o botão discreto **Instalar aplicativo** aparece quando o navegador oferece a instalação. Ele desaparece após a instalação.

O service worker salva apenas os arquivos locais do aplicativo. Mapas, busca de endereços e cálculo de rotas continuam dependendo de internet. Sem conexão, a estrutura básica da página é aberta com uma mensagem explicativa; os últimos dados de combustível permanecem no `LocalStorage` do navegador.

## Estrutura

```
index.html
manifest.webmanifest
service-worker.js
README.md
.nojekyll
.gitignore
css/
  style.css
icons/
  icon-192.png
  icon-512.png
  apple-touch-icon.png
  favicon-32.png
js/
  app.js
  mapa.js
  combustivel.js
  velocidade.js
  pwa.js
```
