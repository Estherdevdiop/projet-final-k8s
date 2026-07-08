# Projet Final — Déploiement Kubernetes d'une application Web

## 1. Architecture

```
Navigateur
   │  http://<IP_NOEUD>:30080
   ▼
[ Service frontend-service (NodePort 30080) ]
   │
   ▼
[ Deployment frontend-deployment (2 pods, Node.js/Express) ]
   │  appel serveur → http://backend-service (Service ClusterIP)
   ▼
[ Service backend-service (ClusterIP, port 80 → 3000) ]
   │
   ▼
[ Deployment backend-deployment (2 pods, Node.js/Express) ]
```

- Le **backend** (Node.js/Express) expose :
  - `GET /api/hello` — endpoint métier, renvoie un message JSON + le nom du pod qui répond.
  - `GET /api/items` — endpoint métier secondaire.
  - `GET /api/health` — health check utilisé par les probes Kubernetes.
- Le **frontend** (Node.js/Express) sert une page HTML et expose une route `/api/backend-hello` : c'est le **serveur** frontend qui appelle le backend (pas le navigateur), afin de toujours passer par le Service interne `backend-service` et jamais par une IP de pod.
- La configuration (port du backend, URL du backend) provient d'un **ConfigMap** (`app-config`), jamais codée en dur dans les images.

## 2. Build et push des images

```bash
# Backend
docker build -t ndieyediop/projet-final-backend:latest ./app/backend
docker push ndieyediop/projet-final-backend:latest

# Frontend
docker build -t ndieyediop/projet-final-frontend:latest ./app/frontend
docker push ndieyediop/projet-final-frontend:latest
```

Images publiées sur Docker Hub :
- https://hub.docker.com/r/ndieyediop/projet-final-backend
- https://hub.docker.com/r/ndieyediop/projet-final-frontend

## 3. Déploiement

Prérequis : un cluster Kubernetes (testé avec Minikube, driver Docker).

```bash
kubectl apply -f k8s/
```

Fichiers appliqués (ordre logique) :
1. `00-namespace.yaml`
2. `01-backend-deployment.yaml`
3. `02-backend-service.yaml`
4. `03-frontend-deployment.yaml`
5. `04-frontend-service.yaml`
6. `05-configmap.yaml`
Vérifier que tout est démarré :

```bash
kubectl get pods -n projet-final
kubectl get svc -n projet-final
```

Tous les pods doivent passer en état `Running` / `READY 1/1`.

## 4. Accéder à l'application

**Avec Minikube (driver Docker sur Windows) :**

```bash
minikube service frontend-service -n projet-final
```

Cette commande ouvre un tunnel local et affiche/ouvre automatiquement l'URL (ex : `http://127.0.0.1:<port>`), car sur Windows avec le driver Docker, l'IP interne du nœud n'est pas directement routable depuis l'hôte.

**Sur un cluster classique (cloud, bare-metal) :**

```bash
kubectl get nodes -o wide
```

Puis ouvrir dans un navigateur : `http://<IP_NOEUD>:30080`

## 5. Capture d'écran

![Application fonctionnelle](screenshot.png)

*(page affichant le message du backend, avec le nom du pod ayant répondu)*

## 6. Structure du dépôt

```
projet-final/
├── app/
│   ├── backend/    (Express : /api/hello, /api/items, /api/health)
│   └── frontend/   (Express : sert la page HTML + /api/backend-hello + /health)
├── k8s/
│   ├── 00-namespace.yaml
│   ├── 01-backend-deployment.yaml
│   ├── 02-backend-service.yaml
│   ├── 03-frontend-deployment.yaml
│   ├── 04-frontend-service.yaml
│   └── 05-configmap.yaml
└── README.md
```