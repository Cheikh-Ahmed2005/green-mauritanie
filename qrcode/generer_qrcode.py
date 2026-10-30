"""QR code du site public : logo au centre, nom « Green Mauritania » en dessous.

python generer_qrcode.py  ->  qrcode-greenmauritania.png (900 px, copié dans frontend/public/qrcode.png)
                              qrcode-greenmauritania-4k.png (3825 px, pour l'impression)
Police : Figtree (celle du site, licence OFL), fichier Figtree.ttf à côté du script.
"""
import shutil
from pathlib import Path

import qrcode
from PIL import Image, ImageDraw, ImageFont

URL = 'https://greenmauritania.mr/'
VERT = '#0B4D3B'
OR = '#C8901E'  # or sable assombri pour rester lisible sur blanc
ICI = Path(__file__).parent
LOGO = ICI.parent / 'frontend' / 'public' / 'logo.png'


def generer(box_size: int, sortie: Path) -> None:
    k = box_size / 20  # les mesures ci-dessous sont données pour box_size = 20 (900 px)

    # Correction H (30 %) : le logo peut masquer le centre sans gêner la lecture.
    qr = qrcode.QRCode(version=5, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=box_size, border=4)
    qr.add_data(URL)
    qr.make(fit=False)
    code = qr.make_image(fill_color=VERT, back_color='white').convert('RGB')
    taille = code.size[0]

    # Logo rond au centre (environ 26 % de la largeur), entouré d'un anneau blanc.
    diametre = int(taille * 0.26)
    logo = Image.open(LOGO).convert('RGB').resize((diametre, diametre), Image.LANCZOS)
    masque = Image.new('L', (diametre, diametre), 0)
    ImageDraw.Draw(masque).ellipse((0, 0, diametre - 1, diametre - 1), fill=255)
    anneau = int(14 * k)
    centre = taille // 2
    ImageDraw.Draw(code).ellipse((centre - diametre // 2 - anneau, centre - diametre // 2 - anneau,
                                  centre + diametre // 2 + anneau, centre + diametre // 2 + anneau), fill='white')
    code.paste(logo, (centre - diametre // 2, centre - diametre // 2), masque)

    # Nom sous le QR code, sur une seule ligne.
    police = ImageFont.truetype(str(ICI / 'Figtree.ttf'), int(92 * k))
    police.set_variation_by_name('ExtraBold')
    image = Image.new('RGB', (taille, taille + int(80 * k)), 'white')
    image.paste(code, (0, 0))
    dessin = ImageDraw.Draw(image)
    mots = [('Green ', VERT), ('Mauritania', OR)]
    largeur = sum(dessin.textlength(m, font=police) for m, _ in mots)
    x = (taille - largeur) / 2
    y = taille - int(60 * k)
    for mot, couleur in mots:
        dessin.text((x, y), mot, font=police, fill=couleur)
        x += dessin.textlength(mot, font=police)

    image.save(sortie, dpi=(300, 300))
    print(sortie, image.size)


generer(20, ICI / 'qrcode-greenmauritania.png')
generer(85, ICI / 'qrcode-greenmauritania-4k.png')
shutil.copy(ICI / 'qrcode-greenmauritania.png', ICI.parent / 'frontend' / 'public' / 'qrcode.png')
