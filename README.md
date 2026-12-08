# Dossier-M-dical-lectronique-intelligent-ia
Conception et réalisation d'une plateforme de Dossier Médical  Électronique intelligent basé sur la classification des  constantes vitales et l’intégration d’un LLM-MCP

# DME Intelligent – Dossier Médical Électronique et Intelligence Artificielle

## Présentation

Ce projet porte sur la conception et la réalisation d'une plateforme de **Dossier Médical Électronique (DME)** destinée à la centralisation et à la gestion des informations médicales des employés.

La solution intègre des outils d'intelligence artificielle pour assister les professionnels de santé dans l'exploitation des données médicales, notamment à travers la classification des constantes vitales et un assistant médical permettant l'interrogation des informations en langage naturel.

## Fonctionnalités principales

- **Gestion des dossiers médicaux :** centralisation des informations administratives et médicales des employés.
- **Suivi des consultations :** gestion des consultations, antécédents, constantes vitales, diagnostics et prescriptions.
- **Classification des constantes vitales :** utilisation d'un modèle de Machine Learning pour distinguer les observations normales des observations anormales.
- **Assistant médical intelligent :** interrogation des données médicales en langage naturel à travers un LLM connecté à la base de données via un serveur MCP.
- **Gestion des utilisateurs :** accès aux fonctionnalités selon les rôles et les permissions.

## Architecture générale

La plateforme repose sur plusieurs composants complémentaires :

- **Frontend :** interface utilisateur pour les professionnels de santé et les services administratifs.
- **Backend :** gestion de la logique métier, des utilisateurs et des données médicales.
- **Modèle de Machine Learning :** classification des constantes vitales.
- **Serveur MCP :** interface entre le modèle de langage et la base de données médicale, à travers des outils de consultation en lecture seule.
- **Base de données :** stockage centralisé des informations médicales et administratives.

## Technologies utilisées

- **Frontend :** React, Tailwind CSS, Material UI
- **Backend :** NestJS, Prisma
- **Base de données :** PostgreSQL
- **Machine Learning :** Python, Scikit-learn, FastAPI
- **IA générative :** Claude, Model Context Protocol (MCP)
- **Environnement :** Docker

## Organisation du dépôt

```text
Dossier-M-dical-lectronique-intelligent-ia/
├── AI-model/
    └── Classifications/
        └── Human_vital_signs_R.csv
        └── app.py
        └── classification-constantes-vitales.ipynb
        └── decision_tree_model.pkl
        └── requirements.txt
    └── mcp-server/
        └── node_modules/
        └── mcp.json
        └── package-lock.json
        └── package.json
        └── server.mjs
├── backend/
    └── prisma
    └── src
    └── .gitignore
    └── README.md
    └── nest-cli.json
    └── package-lock.json
    └── package.json
    └── tsconfig.json
├── frontend/
    └── public
    └── src
    └── .gitignore
    └── README.md
    └── index.html
    └── package-lock.json
    └── package.json
    └── tsconfig.json
    └── vite.config.ts
├── README.md
```

## Documentation

Les documentations techniques des différents composants sont disponibles dans leurs répertoires respectifs.

- [Documentation du backend](./backend/README.md)
## Auteur

**Mouhamed NGOM**

Ingénieur en Données et Intelligence Artificielle

- GitHub : [@Momoavatar](https://github.com/Momoavatar)
- Email : [ngommouhamed718@gmail.com](mailto\:ngommouhamed718@gmail.com)
