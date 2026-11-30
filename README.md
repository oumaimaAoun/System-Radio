# RadioLien

Assistant de parcours patient pour cabinet de radiologie : le patient prépare son
examen par messagerie, et le cabinet voit tout de suite les dossiers à vérifier.

![Côté patient](docs/patient.png)
![Côté cabinet](docs/cabinet.png)

## Démarrer

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # tests du moteur
```

- `/patient` : simulation de la conversation (future conversation WhatsApp)
- `/cabinet` : tableau de bord, dossiers triés par gravité

## Organisation du code

| Fichier | Rôle |
|---|---|
| `src/lib/exams.ts` | Catalogue des examens : questions de sécurité, consignes, mots-clés |
| `src/lib/rules.ts` | Calcule alertes, statut (bloquant / à vérifier / prêt) et consignes |
| `src/lib/conversation.ts` | Moteur de conversation, indépendant du canal (web, WhatsApp…) |
| `src/lib/store.ts` | Stockage en mémoire (prototype, perdu au redémarrage) |
| `src/app/` | Pages web et API (`/api/chat`, `/api/dossiers`) |

## Feuille de route

- [x] **Étape 1** : moteur métier, simulation patient, tableau de bord
- [ ] **Étape 2** : validation du contenu médical par les radiologues, base de données
- [ ] **Étape 3** : branchement sur WhatsApp Business
- [ ] **Étape 4** : photo de l'ordonnance → reconnaissance automatique de l'examen
- [ ] **Étape 5** : rappels la veille, prise de rendez-vous
- [ ] **Étape 6** : envoi du compte rendu (QR code), espace prescripteur
- [ ] **Étape 7** : suivi des contrôles recommandés (découvertes fortuites)

## Avertissement

Prototype de démonstration. Les questions et consignes médicales sont génériques
et doivent être validées par les radiologues du cabinet avant toute utilisation
avec de vrais patients. Ne pas y saisir de données de patients réels.
