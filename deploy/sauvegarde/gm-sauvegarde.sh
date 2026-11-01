#!/bin/sh
# /usr/local/sbin/gm-sauvegarde.sh 30min|jour|3jours
# Sauvegarde de green_mauritania_db et du dossier uploads dans /home/greenmauritania/db/sauvegardes :
# green_mauritania_db-<type>.bak et uploads-<type>.tar.
# Chaque type n'a qu'un fichier : le nouveau remplace l'ancien, seulement si la sauvegarde a réussi.
# Mot de passe sa : /root/.gm-sauvegarde.env (SA_PASSWORD=..., droits 600).
set -eu
TYPE=$1
DOSSIER=/home/greenmauritania/db/sauvegardes
FICHIER=$DOSSIER/green_mauritania_db-$TYPE.bak
TEMP=$DOSSIER/.green_mauritania_db-$TYPE.en-cours

. /root/.gm-sauvegarde.env
SQLCMDPASSWORD=$SA_PASSWORD /opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -b -Q \
  "BACKUP DATABASE green_mauritania_db TO DISK = N'$TEMP' WITH INIT, FORMAT, CHECKSUM"
mv -f "$TEMP" "$FICHIER"
echo "sauvegarde $TYPE : $FICHIER"

# Images et vidéos envoyées depuis l'admin (déjà compressées : archive tar simple)
ARCHIVE=$DOSSIER/uploads-$TYPE.tar
nice ionice -c3 tar -cf "$DOSSIER/.uploads-$TYPE.en-cours" -C /home/greenmauritania/be uploads
mv -f "$DOSSIER/.uploads-$TYPE.en-cours" "$ARCHIVE"
echo "sauvegarde $TYPE : $ARCHIVE"
