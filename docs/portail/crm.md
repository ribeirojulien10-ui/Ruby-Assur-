# CRM Ruby Assur'

Clients et contrats issus des extranets des compagnies, dans la même base et derrière la même authentification (liste blanche + double authentification) que le portail documentaire.

- **Tables** : `crm_clients`, `crm_contracts`, `crm_imports` (`supabase/migrations/0003_crm.sql`, RLS activé, aucune politique : accès serveur uniquement).
- **Pages** : `/espace-pro/crm` (recherche, filtres, relances sous 90 jours, doublons possibles), `/espace-pro/crm/clients/[id]` (coordonnées, échéance, cotisation), `/espace-pro/crm/import`.
- **Alimentation** : export Excel de Zeolé (Portefeuille > Mes contrats en cours > Export Excel), déposé sur la page d'import. Le fichier n'est pas conservé et ses macros ne sont jamais exécutées.
- **Règles** : un contrat est identifié par son numéro, un client par son numéro compagnie. Un réimport met à jour sans doublon et n'écrase jamais la saisie manuelle. Un contrat absent d'un export est signalé, pas supprimé. Les homonymes sont signalés, jamais fusionnés.
- **Minimisation RGPD** : pas de RIB/IBAN, pièce d'identité, numéro de permis ni donnée de santé.
- **Limite connue** : l'export ne contient ni échéance, ni cotisation, ni email, ni téléphone, ni adresse. Ces champs se saisissent sur la fiche client.
