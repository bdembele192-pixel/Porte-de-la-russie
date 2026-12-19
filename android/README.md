# QUANTORA pour Android

Application Android qui ouvre le site QUANTORA dans une fenêtre sans barre d'adresse (WebView).
Elle charge toujours la dernière version du site : il n'y a pas besoin de refaire l'APK à chaque mise à jour du site.

- Identifiant : `com.quantora.app`, Android 7.0 ou plus (minSdk 24), cible Android 14.
- Seules les pages du site restent dans l'app. Les autres liens s'ouvrent dans le navigateur ou l'app concernée.
- Aucune passerelle JavaScript entre la page et le code Android.
- Les exports (journal CSV, progression JSON) passent par le sélecteur de fichiers d'Android.
- Hors connexion, une page simple propose « Réessayer ». Le site garde aussi son propre cache hors ligne.
- La connexion Google et Apple est masquée dans l'app (ces services refusent les fenêtres intégrées). E-mail, mot de passe et téléphone fonctionnent.

## Refaire l'APK

Il faut un JDK 17 ou plus, Gradle 8.9 ou plus et le SDK Android (plateforme 34, build-tools 34.0.0).

```bash
export ANDROID_HOME=/chemin/vers/android-sdk
# Clé de signature : fichier .jks gardé hors du dépôt, mots de passe en variables d'environnement
export QUANTORA_KEYSTORE=/chemin/vers/quantora-release.jks
export QUANTORA_STORE_PASSWORD=...
export QUANTORA_KEY_ALIAS=quantora
export QUANTORA_KEY_PASSWORD=...
gradle assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../trading/download/QUANTORA.apk
```

La clé de signature ne doit jamais être ajoutée au dépôt (public). Elle doit rester la même pour que les téléphones puissent mettre l'app à jour sans la désinstaller. Pour une nouvelle version, augmenter `versionCode` dans `app/build.gradle`.

## Changer l'adresse du site

Modifier `START` et `HOSTS` dans `MainActivity.java` (et l'adresse dans `assets/offline.html`), augmenter `versionCode`, refaire l'APK. Tant que l'ancienne adresse redirige vers la nouvelle, les anciennes versions de l'app continuent de s'ouvrir, mais le lien de redirection sort de l'app : mieux vaut publier la nouvelle version en même temps.
