# 🚀 Guide de Déploiement Coolify VPS - Facturator

Ce guide vous explique pas à pas comment publier votre application **Facturator** sur votre VPS avec **Coolify**.

---

## 🛠️ Présentation de la configuration

L'application utilise un **Dockerfile multi-stage** optimisé :
1. **Stage 1 (Node.js 20)** : Compile le frontend React + Vite en fichiers statiques dans `/dist`.
2. **Stage 2 (PHP 8.2 FPM + Nginx)** : Sert le frontend avec Nginx et traite l'API PHP avec PHP-FPM et SQLite/MySQL.

---

## 📦 Option 1 : Déploiement via GitHub / Git Repository (Recommandé)

1. **Poussez votre projet sur GitHub / GitLab** :
   ```bash
   git add .
   git commit -m "Coolify production setup"
   git push origin main
   ```

2. **Dans votre tableau de bord Coolify** :
   - Allez dans **Projects** -> Votre projet -> **+ Add Resource**.
   - Choisissez **Public Repository** ou **Private Repository**.
   - Entrez l'URL de votre repository (ex: `https://github.com/votre-user/facturation.git`).
   - Sélectionnez la branche `main`.

3. **Configuration du Build dans Coolify** :
   - **Build Pack** : Choisissez **Dockerfile**.
   - **Dockerfile Location** : `/Dockerfile` (par défaut).
   - **Port** : `80`.

4. **Configuration du Stockage Persistant (Volumes)** :
   Afin de conserver la base de données SQLite et les logos envoyés lors des redémarrages ou mises à jour du conteneur :
   - Allez dans la section **Storages** dans Coolify.
   - Ajoutez le volume 1 :
     - **Source** : `facturator_db`
     - **Destination** : `/var/www/html/database`
   - Ajoutez le volume 2 :
     - **Source** : `facturator_uploads`
     - **Destination** : `/var/www/html/api/uploads`

5. **Déploiement** :
   - Cliquez sur **Deploy**.
   - Une fois le build terminé, Coolify génère automatiquement votre SSL HTTPS (Let's Encrypt).

---

## 🐳 Option 2 : Déploiement via Docker Compose dans Coolify

1. **Créer une ressource Docker Compose** :
   - Dans Coolify, sélectionnez **+ Add Resource** -> **Docker Compose**.
   - Collez le contenu de `docker-compose.yml` :

   ```yaml
   version: '3.8'

   services:
     facturator:
       build:
         context: .
         dockerfile: Dockerfile
       ports:
         - "80:80"
       volumes:
         - facturator_db:/var/www/html/database
         - facturator_uploads:/var/www/html/api/uploads
       restart: always

   volumes:
     facturator_db:
     facturator_uploads:
   ```

2. **Lancer le déploiement**.

---

## 🔑 Identifiants d'Administration par Défaut

Lors du tout premier lancement, la base de données SQLite est initialisée automatiquement :
- **Nom d'utilisateur** : `Admin`
- **Mot de passe** : `Admin2026`

*💡 Nous vous recommandons de changer ce mot de passe ou d'inviter vos collaborateurs directement depuis l'onglet **Paramètres** de l'application.*

---

## 🔍 Vérification & Résolution des Problèmes

- **Vérifier les logs du conteneur** : Dans Coolify, consultez l'onglet **Logs** de l'application.
- **Droits sur SQLite** : Le conteneur configure automatiquement les permissions `www-data:www-data` avec chmod `775` sur le dossier `/var/www/html/database`.
