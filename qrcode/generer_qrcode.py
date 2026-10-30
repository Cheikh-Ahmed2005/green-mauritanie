"""QR code du site public avec « Green Mauritania » au centre.

python generer_qrcode.py  ->  qrcode-greenmauritania.png (+ copie dans frontend/public/qrcode.png)
"""
import shutil
from pathlib import Path

import qrcode
from PIL import Image, ImageDraw, ImageFont

URL = 'https://greenmauritania.mr/'
VERT = '#0B4D3B'
OR = '#C8901E'  # or sable assombri pour rester lisible sur blanc
POLICE = 'C:/Windows/Fonts/segoeuib.ttf'
ICI = Path(__file__).parent

# Correction H (30 %) : le centre peut être masqué par le texte sans gêner la lecture.
qr = qrcode.QRCode(version=5, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=20, border=4)
qr.add_data(URL)
qr.make(fit=False)
image = qr.make_image(fill_color=VERT, back_color='white').convert('RGB')
taille = image.size[0]
dessin = ImageDraw.Draw(image)

# Zone blanche centrale : environ 42 % de la largeur sur 20 % de la hauteur.
largeur, hauteur = int(taille * 0.42), int(taille * 0.20)
x0, y0 = (taille - largeur) // 2, (taille - hauteur) // 2
dessin.rounded_rectangle((x0, y0, x0 + largeur, y0 + hauteur), radius=24, fill='white', outline=VERT, width=6)

police = ImageFont.truetype(POLICE, int(hauteur * 0.32))
lignes = [('Green', VERT), ('Mauritania', OR)]
hauteurs = [dessin.textbbox((0, 0), texte, font=police)[3] for texte, _ in lignes]
y = y0 + (hauteur - sum(hauteurs) - 6) // 2 - 4
for (texte, couleur), h in zip(lignes, hauteurs):
    l = dessin.textlength(texte, font=police)
    dessin.text(((taille - l) / 2, y), texte, font=police, fill=couleur)
    y += h + 6

sortie = ICI / 'qrcode-greenmauritania.png'
image.save(sortie)
shutil.copy(sortie, ICI.parent / 'frontend' / 'public' / 'qrcode.png')
print(sortie)
