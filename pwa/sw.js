/**
 * sw.js — Service worker de la PWA.
 *
 * 1. À l'installation, il met en cache tous les fichiers de l'application.
 * 2. Ensuite, pour chaque requête :
 *    - fichiers de l'application (HTML, CSS, JS, images) → d'abord le cache (rapide, marche hors ligne)
 *    - données de l'API → d'abord le réseau (données à jour),
 *      et si pas de connexion → la dernière réponse gardée en cache
 */

const CACHE = 'festivals-v1';

const FICHIERS = [
  './',
  './index.html',
  './festival.html',
  './explorer.html',
  './genre.html',
  './formulaire.html',
  './css/style.css',
  './js/api.js',
  './js/commun.js',
  './js/accueil.js',
  './js/festival.js',
  './js/explorer.js',
  './js/genre.js',
  './js/formulaire.js',
  './fonts/bowlby-one.woff2',
  './fonts/dm-sans-400.woff2',
  './fonts/dm-sans-700.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/favicon-32.png',
  './manifest.json',
];

// Installation : on enregistre tous les fichiers dans le cache
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FICHIERS)));
  self.skipWaiting();
});

// Activation : on supprime les anciens caches (si on a changé CACHE en 'festivals-v2', etc.)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((noms) =>
      Promise.all(noms.filter((nom) => nom !== CACHE).map((nom) => caches.delete(nom)))
    )
  );
  self.clients.claim();
});

// Interception de toutes les requêtes
self.addEventListener('fetch', (event) => {
  // On ne met en cache que les lectures (GET) ; POST, PUT et DELETE vont directement à l'API
  if (event.request.method !== 'GET') return;

  if (event.request.url.includes('/api/')) {
    event.respondWith(reseauDabord(event.request));
  } else {
    event.respondWith(cacheDabord(event.request));
  }
});

async function cacheDabord(requete) {
  // ignoreSearch : festival.html?id=6 utilise le fichier festival.html du cache
  const enCache = await caches.match(requete, { ignoreSearch: true });
  return enCache || fetch(requete);
}

async function reseauDabord(requete) {
  try {
    const reponse = await fetch(requete);
    const cache = await caches.open(CACHE);
    cache.put(requete, reponse.clone()); // on garde une copie pour le mode hors ligne
    return reponse;
  } catch (erreur) {
    const enCache = await caches.match(requete);
    if (enCache) return enCache;
    // Ni réseau ni cache : on renvoie une erreur JSON lisible par api.js
    return new Response(JSON.stringify({ erreur: 'Pas de connexion et aucune donnée enregistrée.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
