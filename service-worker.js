/*
 * Meu Planejador de Viagens - service worker.
 * Apenas arquivos locais são armazenados em cache.
 * Mapas, geocodificação, rotas e qualquer outra API externa continuam online.
 */
'use strict';

const CACHE_NAME = 'mpv-pwa-v1';

const PRECACHE_URLS = [
    './',
    './index.html',
    './manifest.webmanifest',
    './css/style.css?v=12',
    './js/app.js?v=11',
    './js/mapa.js?v=11',
    './js/combustivel.js?v=11',
    './js/velocidade.js?v=11',
    './js/pwa.js?v=1',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './icons/apple-touch-icon.png',
    './icons/favicon-32.png'
];

const OFFLINE_HTML = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0f766e">
  <title>Meu Planejador de Viagens</title>
  <link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
</head>
<body style="font-family:Segoe UI,Tahoma,sans-serif;color:#172b3a;background:#f4f7fb;margin:0;padding:32px">
  <main style="max-width:520px;margin:auto;background:#fff;border-radius:20px;padding:28px;box-shadow:0 18px 45px rgba(16,45,75,.09)">
    <h1 style="font-size:22px;margin:0 0 12px">Meu Planejador de Viagens</h1>
    <p style="color:#61758a;margin:0 0 18px">Você está sem internet. Os arquivos do aplicativo foram salvos, mas mapas, busca de endereços e cálculo de rotas precisam de conexão.</p>
    <p style="margin:0"><a href="./" style="color:#0f766e;font-weight:700">Tentar novamente</a></p>
  </main>
</body>
</html>`;

self.addEventListener('install', function (evento) {
    evento.waitUntil(
        caches.open(CACHE_NAME)
            .then(function (cache) {
                return cache.addAll(PRECACHE_URLS);
            })
            .then(function () {
                return self.skipWaiting();
            })
    );
});

self.addEventListener('activate', function (evento) {
    evento.waitUntil(
        caches.keys()
            .then(function (chaves) {
                return Promise.all(
                    chaves
                        .filter(function (chave) { return chave !== CACHE_NAME; })
                        .map(function (chave) { return caches.delete(chave); })
                );
            })
            .then(function () {
                return self.clients.claim();
            })
    );
});

self.addEventListener('fetch', function (evento) {
    const requisicao = evento.request;

    if (requisicao.method !== 'GET') return;

    let url;
    try {
        url = new URL(requisicao.url);
    } catch (erro) {
        return;
    }

    if (url.origin !== self.location.origin) return;

    evento.respondWith(buscarComFallback(requisicao));
});

async function buscarComFallback(requisicao) {
    const cache = await caches.open(CACHE_NAME);

    try {
        const resposta = await fetch(requisicao);

        if (resposta && resposta.ok && resposta.type === 'basic') {
            await cache.put(requisicao, resposta.clone());
        }

        return resposta;
    } catch (erro) {
        const emCache = await cache.match(requisicao);
        if (emCache) return emCache;

        if (requisicao.mode === 'navigate') {
            const casca = await cache.match('./index.html') || await cache.match('./');
            if (casca) return casca;
        }

        return new Response(OFFLINE_HTML, {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
    }
}
