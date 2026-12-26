# KUZ: maelekezo

APK inafungua tovuti https://msakuzihub-sudo.github.io/kuz/ . Vipengele viko kwenye tovuti, kwa hiyo fanya hatua zote tatu.

## 1. Supabase
SQL Editor > New query > bandika `kuz-all.sql` yote > Run (mara moja).

## 2. Tovuti (repo `kuz`)
Extract `kuz-fixed.zip`, kisha pakia mafaili yaliyo ndani ya `kuz-main` kwenye https://github.com/msakuzihub-sudo/kuz/upload/main > Commit.

## 3. APK (repo `kuz-apk`, iwe Private)
1. Pakia `kuz-apk-final.zip` bila kuifungua.
2. Kwenye `.github/workflows/build.yml` mstari wa 8 uwe: `- run: unzip -o kuz-apk-final.zip` (usibadili nafasi za mwanzo) > Commit.
3. Actions > subiri kijani > Artifacts > KUZ-APK > extract > install.

## Kujaribu
- Login, funga app, fungua tena.
- Upload video, ongeza music, tag @jina.
- Share / shikilia screen > Download.
- Admin: https://msakuzihub-sudo.github.io/kuz/admin.html (likes, nyimbo, maoni, refresh).

## Mipaka
- Notification hazifiki app ikiwa imefungwa kabisa (zinahitaji Firebase).
- Download inachukua muda wa video; huenda ikawa .webm.
- Privacy haizuii mtu mwenye link ya moja kwa moja ya video.
- Hii ni APK ya debug: kwa Play Store itahitaji build ya release.
- Usiweke `kuz.keystore` kwenye repo ya public.
