# Cartes cadeaux : la fonction serveur

`gift-redeem/index.ts` vérifie un code cadeau acheté sur `/gift/` et donne un an d'Artura Pro au compte qui
l'utilise sur `/redeem/`. Elle tourne comme Edge Function **gift-redeem** du projet Supabase **qg-vik**
(Vik Studios), sans vérification de JWT : le site l'appelle via `FUNNEL.giftApi` (src/config.ts).

Secrets de la fonction (Supabase › Edge Functions › Secrets) :
- `REVENUECAT_SECRET_KEY` : clé secrète **v1** du projet RevenueCat « Artura ».
- `GIFT_ALLOW_SANDBOX` : `1` seulement le temps d'un test avec une carte de test, sinon absent.

Test de bout en bout : `GIFT_ALLOW_SANDBOX=1`, puis acheter sur https://artura-app.com/gift/?test avec la carte
de test Stripe 4242 4242 4242 4242, ouvrir le code sur /redeem/, et retirer `GIFT_ALLOW_SANDBOX` après.
