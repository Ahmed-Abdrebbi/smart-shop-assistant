# Notes - Express

## 1. Pourquoi séparer app.js et server.js ?
Ma réponse : Cette approche permet à `supertest` d'importer l'application (`app`) et de lui envoyer des requêtes fictives sans ouvrir de port réel. Si l'on y ajoutait `listen`, chaque test entrerait en conflit avec le serveur ainsi qu'avec les autres tests.

## 2. Pourquoi import 'dotenv/config' doit être la première ligne ?
Ma réponse : dotenv/config` lit le fichier `.env` et remplit `process.env`. Avec les modules ES, les imports sont exécutés dans l'ordre où ils apparaissent. Si un module importé avant lui lit `process.env` au moment de son chargement (secret JWT, URL de la base, clé API), il trouvera `undefined`. En le plaçant en premier, toutes les variables sont disponibles pour tous les modules importés ensuite.

## 3. Que se passe-t-il si on supprime app.use(express.json()) ?
Ma réponse : Express ne sait plus lire le corps JSON des requêtes, donc `req.body` vaut `undefined`. Les routes qui reçoivent des données (inscription, connexion, message envoyé à l'agent) ne peuvent plus lire `email`, `password` ou `message` et plantent avec une erreur du type "Cannot destructure property of undefined". La route `/api/health` continue de fonctionner car c'est un GET qui ne lit pas de corps.
