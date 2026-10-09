"""
Données de test pour Green Mauritania (personnes et organisations FICTIVES).

Utilise l'API du backend en marche : les images passent par l'envoi de fichiers de /admin.

    python scripts/donnees_test.py                 # insère les données de test
    python scripts/donnees_test.py --supprimer     # supprime tout ce que ce script a créé

Options : --url http://localhost:8080  --user admin  --password admin
Nécessite Pillow (pip install pillow) pour générer les images.
"""
import argparse
import base64
import io
import json
import math
import random
import sys
import urllib.error
import urllib.request
import uuid
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

IDS_FILE = Path(__file__).with_name('.donnees_test_ids.json')
random.seed(42)

FOREST, LEAF, GOLD, SAND, RED = (11, 77, 59), (0, 168, 107), (232, 176, 74), (247, 244, 238), (200, 16, 46)


# ---------------------------------------------------------------- API

class Api:
    def __init__(self, url, user, password):
        self.url = url.rstrip('/')
        self.auth = 'Basic ' + base64.b64encode(f'{user}:{password}'.encode()).decode()

    def _send(self, method, path, data=None, content_type='application/json; charset=utf-8', admin=True):
        req = urllib.request.Request(self.url + path, data=data, method=method)
        req.add_header('Content-Type', content_type)
        req.add_header('X-Requested-With', 'XMLHttpRequest')
        if admin:
            req.add_header('Authorization', self.auth)
        with urllib.request.urlopen(req) as r:
            raw = r.read()
            return json.loads(raw) if raw else None

    def get(self, path, admin=True):
        return self._send('GET', path, admin=admin)

    def post(self, path, body, admin=True):
        return self._send('POST', path, json.dumps(body).encode('utf-8'), admin=admin)

    def patch(self, path, body):
        return self._send('PATCH', path, json.dumps(body).encode('utf-8'))

    def delete(self, path):
        return self._send('DELETE', path)

    def upload(self, image, name):
        buffer = io.BytesIO()
        fmt = 'PNG' if name.endswith('.png') else 'JPEG'
        image.save(buffer, fmt, quality=85)
        boundary = uuid.uuid4().hex
        body = (f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{name}"\r\n'
                f'Content-Type: image/{fmt.lower()}\r\n\r\n').encode() + buffer.getvalue() + f'\r\n--{boundary}--\r\n'.encode()
        return self._send('POST', '/api/admin/uploads', body, f'multipart/form-data; boundary={boundary}')['url']


# ---------------------------------------------------------------- Images

def font(size, bold=True):
    for name in (('arialbd.ttf', 'segoeuib.ttf') if bold else ('arial.ttf', 'segoeui.ttf')):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default(size)


def portrait(initials, color):
    img = Image.new('RGB', (600, 600), color)
    d = ImageDraw.Draw(img)
    d.ellipse((150, 90, 450, 390), fill=tuple(min(255, c + 40) for c in color))
    d.ellipse((60, 380, 540, 860), fill=tuple(min(255, c + 40) for c in color))
    d.text((300, 240), initials, fill='white', font=font(120), anchor='mm')
    return img


def logo(name, color):
    img = Image.new('RGBA', (480, 180), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((10, 50, 90, 130), 18, fill=color)
    d.text((50, 90), name[0], fill='white', font=font(48), anchor='mm')
    d.text((110, 90), name, fill=color, font=font(34), anchor='lm')
    return img


def landscape(kind, w=1200, h=800):
    """Illustration simple : ciel, soleil, dunes et selon le thème panneaux solaires, éoliennes ou salle."""
    img = Image.new('RGB', (w, h))
    d = ImageDraw.Draw(img)
    top, bottom = random.choice([((250, 214, 150), (232, 140, 70)), ((140, 200, 230), (240, 220, 180)), ((20, 80, 70), (0, 168, 107))])
    for y in range(h):
        t = y / h
        d.line([(0, y), (w, y)], fill=tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    d.ellipse((w * 0.68, h * 0.12, w * 0.68 + 160, h * 0.12 + 160), fill=(255, 236, 170))
    for i, shade in enumerate([(214, 170, 110), (196, 148, 90), (176, 128, 74)]):
        base = h * (0.62 + i * 0.1)
        pts = [(x, base + 40 * math.sin(x / (180 + i * 40) + i)) for x in range(0, w + 20, 20)]
        d.polygon(pts + [(w, h), (0, h)], fill=shade)
    if kind == 'solar':
        for k in range(6):
            x, y = 80 + k * 180, h * 0.66
            d.polygon([(x, y), (x + 140, y - 30), (x + 160, y + 50), (x + 20, y + 80)], fill=(20, 50, 90), outline=(200, 220, 240))
    elif kind == 'wind':
        for k in range(3):
            x, y = 250 + k * 330, h * 0.25 + k * 30
            d.line([(x, y), (x, h * 0.75)], fill='white', width=8)
            for a in (0, 120, 240):
                r = math.radians(a + k * 25)
                d.line([(x, y), (x + 130 * math.cos(r), y + 130 * math.sin(r))], fill='white', width=10)
    elif kind == 'room':
        d.rectangle((0, h * 0.55, w, h), fill=FOREST)
        d.rectangle((w * 0.25, h * 0.15, w * 0.75, h * 0.5), fill=(240, 240, 235))
        d.text((w / 2, h * 0.32), 'GREEN MAURITANIA', fill=FOREST, font=font(54), anchor='mm')
        for row in range(3):
            for col in range(12):
                cx, cy = 60 + col * 95, h * 0.68 + row * 80
                d.ellipse((cx, cy, cx + 50, cy + 50), fill=(30 + row * 20, 40 + col * 5, 50))
    return img


# ---------------------------------------------------------------- Données (fictives)

SPEAKERS = [
    # nom, fonction FR, fonction EN, organisation, pays, édition, accueil
    ('Aminetou Sidi Mohamed', 'Directrice générale', 'Chief Executive Officer', 'Sahel Solar Energy', 'Mauritanie', 2026, True),
    ('Jean-Pierre Laurent', 'Responsable des investissements Afrique', 'Head of Africa Investments', 'Atlantic Green Capital', 'France', 2026, True),
    ('Fatimetou Ahmed Salem', 'Fondatrice', 'Founder', 'EcoNouakchott Startup Lab', 'Mauritanie', 2026, True),
    ('Dr. Samuel Mensah', 'Expert hydrogène vert', 'Green Hydrogen Expert', 'West Africa Energy Institute', 'Ghana', 2026, True),
    ('Mohamed Lemine Cheikh', 'Directeur des projets', 'Projects Director', 'Banque Saharienne pour le Climat', 'Mauritanie', 2026, False),
    ('Laura Martínez', 'Chargée de programme climat', 'Climate Programme Officer', 'Fondation Horizons Verts', 'Espagne', 2026, False),
    ('Ousmane Ba', 'Chercheur en gestion de l’eau', 'Water Management Researcher', 'Université Verte de Nouadhibou', 'Mauritanie', 2026, False),
    ('Mariem Isselmou', 'Présidente', 'Chair', 'Réseau des Femmes Leaders du Climat', 'Mauritanie', 2026, False),
    ('Ahmed Vall Brahim', 'Ingénieur éolien', 'Wind Engineer', 'Nouadhibou Wind Partners', 'Mauritanie', 2025, False),
    ('Claire Dubois', 'Analyste ESG', 'ESG Analyst', 'Impact Finance Partners', 'Belgique', 2025, False),
    ('Yacoub Diallo', 'Entrepreneur agritech', 'Agritech Entrepreneur', 'Oasis Agri Solutions', 'Sénégal', 2025, False),
    ('Khadijetou Mint Ely', 'Coordinatrice jeunesse', 'Youth Coordinator', 'Green Youth Mauritania', 'Mauritanie', 2025, False),
]

PARTNERS = [
    # nom, type, niveau, édition
    ('Agence Verte Nationale', 'INSTITUTIONAL', None, 2026),
    ('Conseil Régional du Littoral', 'INSTITUTIONAL', None, 2026),
    ('Sahel Solar Energy', 'SPONSOR', 'Platinum', 2026),
    ('Atlantic Green Capital', 'SPONSOR', 'Gold', 2026),
    ('Oasis Water Tech', 'SPONSOR', 'Silver', 2026),
    ('Fondation Horizons Verts', 'PARTNER', None, 2026),
    ('West Africa Energy Institute', 'PARTNER', None, 2026),
    ('EcoNouakchott Startup Lab', 'PARTNER', None, 2026),
    ('Radio Sahara Info', 'MEDIA', None, 2026),
    ('Green Business Magazine', 'MEDIA', None, 2026),
    ('Agence Verte Nationale', 'INSTITUTIONAL', None, 2025),
    ('Nouadhibou Wind Partners', 'SPONSOR', 'Gold', 2025),
    ('Impact Finance Partners', 'PARTNER', None, 2025),
    ('Radio Sahara Info', 'MEDIA', None, 2025),
]

ARTICLES = [
    ('2026-09-15', 'Annonce', 'solar', True,
     'La 2ᵉ édition du Forum Green Mauritania annoncée', 'Second edition of the Green Mauritania Forum announced',
     'Rendez-vous à Nouakchott pour deux jours dédiés à la transition verte.',
     'See you in Nouakchott for two days dedicated to the green transition.',
     "Le Forum Green Mauritania revient pour une deuxième édition.\n\nAu programme : panels, ateliers, présentations de projets et rencontres entre investisseurs et porteurs de projets.\n\nLes inscriptions sont ouvertes dès maintenant.",
     "The Green Mauritania Forum is back for a second edition.\n\nOn the agenda: panels, workshops, project pitches and meetings between investors and project leaders.\n\nRegistration is now open."),
    ('2026-09-28', 'Communiqué', 'wind', True,
     'Appel à projets : présentez votre solution verte', 'Call for projects: present your green solution',
     'Startups et porteurs de projets peuvent candidater pour exposer pendant le Forum.',
     'Startups and project leaders can apply to exhibit during the Forum.',
     "Vous développez une solution dans l'énergie, l'eau, l'agriculture ou la mobilité durable ?\n\nCandidatez via le formulaire « Exposer un projet » avant la fin du mois.",
     "Are you developing a solution in energy, water, agriculture or sustainable mobility?\n\nApply through the “Showcase a project” form before the end of the month."),
    ('2026-10-03', 'Interview', 'room', True,
     '« La Mauritanie a tout pour devenir un hub de l’hydrogène vert »', '“Mauritania has everything it takes to become a green hydrogen hub”',
     'Entretien avec un expert de l’énergie sur les opportunités du pays.',
     'Interview with an energy expert on the country’s opportunities.',
     "Dans cet entretien, notre invité revient sur le potentiel solaire et éolien du pays et sur les conditions pour attirer les investisseurs.",
     "In this interview, our guest discusses the country’s solar and wind potential and what it takes to attract investors."),
    ('2025-12-20', 'Actualité', 'room', True,
     'Retour sur la première édition', 'Looking back at the first edition',
     'Plus de 300 participants réunis pour la première édition du Forum.',
     'More than 300 participants gathered for the first edition of the Forum.',
     "La première édition a réuni institutions, entreprises et société civile autour des enjeux de la transition verte.\n\nMerci à tous les participants et partenaires.",
     "The first edition brought together institutions, companies and civil society around the challenges of the green transition.\n\nThank you to all participants and partners."),
    ('2026-10-07', 'Annonce', 'solar', False,
     '[Brouillon] Programme détaillé', '[Draft] Detailed programme',
     'Brouillon non publié : visible uniquement dans /admin.', 'Unpublished draft.',
     'Ce brouillon sert à tester la case « Publiée ».', 'This draft is used to test the “Published” checkbox.'),
]

PHOTOS = [(2025, 'room', 'Séance plénière', 'Plenary session'), (2025, 'solar', 'Visite d’une centrale solaire', 'Solar plant visit'),
          (2025, 'wind', 'Parc éolien', 'Wind farm'), (2025, 'room', 'Panel investisseurs', 'Investors panel'),
          (2025, 'solar', 'Espace exposants', 'Exhibitors area'), (2025, 'room', 'Cérémonie de clôture', 'Closing ceremony'),
          (2026, 'solar', 'Préparation du Forum 2026', 'Preparing the 2026 Forum'), (2026, 'wind', 'Repérage du site', 'Site visit'),
          (2026, 'room', 'Réunion des partenaires', 'Partners meeting'), (2026, 'solar', 'Lancement des inscriptions', 'Registration launch')]

REGISTRATIONS = [
    # type, prénom, nom, organisation, fonction, pays, langue, statut, extra
    ('DELEGATE', 'Sidi', 'Ould Mohamed', 'Ministère fictif de l’Énergie', 'Conseiller', 'Mauritanie', 'fr', 'ACCEPTED', {}),
    ('DELEGATE', 'Emma', 'Schmidt', 'Green Invest GmbH', 'Investment Manager', 'Allemagne', 'en', 'NEW', {}),
    ('DELEGATE', 'Aïssata', 'Kane', 'Université de Nouakchott (test)', 'Étudiante', 'Mauritanie', 'fr', 'NEW', {}),
    ('DELEGATE', 'Karim', 'Benali', 'Maghreb Renewables', 'Directeur', 'Maroc', 'fr', 'ACCEPTED', {}),
    ('DELEGATE', 'John', 'Okafor', 'Lagos Climate Fund', 'Analyst', 'Nigeria', 'en', 'REJECTED', {'adminNote': 'Doublon avec une autre inscription.'}),
    ('SPEAKER', 'Nadia', 'El Amrani', 'Institut Solaire du Sahel', 'Chercheuse', 'Maroc', 'fr', 'NEW',
     {'sector': 'Énergie solaire', 'topic': 'Stockage de l’énergie solaire en zone désertique', 'message': 'Docteure en physique, 12 ans d’expérience dans le solaire.'}),
    ('SPEAKER', 'Peter', 'Hansen', 'Nordic Hydrogen', 'CTO', 'Danemark', 'en', 'ACCEPTED',
     {'sector': 'Hydrogène', 'topic': 'Exporting green hydrogen from West Africa', 'message': 'Engineer, led three hydrogen pilot projects.'}),
    ('PARTNER', 'Mariem', 'Abdallahi', 'ONG Terre Vivante', 'Présidente', 'Mauritanie', 'fr', 'NEW',
     {'message': 'Nous souhaitons co-organiser un atelier sur la reforestation.'}),
    ('SPONSOR', 'Thomas', 'Bernard', 'Atlantic Green Capital', 'Directeur marketing', 'France', 'fr', 'ACCEPTED',
     {'sponsorPackage': 'Gold', 'message': 'Intéressés par le package Gold, merci de nous envoyer la brochure.'}),
    ('SPONSOR', 'Leila', 'Haddad', 'Desert Power Co.', 'Partnerships Lead', 'Émirats arabes unis', 'en', 'NEW',
     {'sponsorPackage': 'Platinum'}),
    ('EXHIBITOR', 'Cheikh', 'Sall', 'AquaSahel', 'Fondateur', 'Sénégal', 'fr', 'NEW',
     {'sector': 'Eau', 'topic': 'AquaSahel – dessalement solaire compact', 'message': 'Nous recherchons des investisseurs pour une levée de 500 000 €.'}),
    ('EXHIBITOR', 'Vatma', 'Mint Sidi', 'GreenRide Nouakchott', 'CEO', 'Mauritanie', 'fr', 'ACCEPTED',
     {'sector': 'Mobilité', 'topic': 'Tricycles électriques pour la livraison urbaine'}),
    ('CONTACT', 'Paul', 'Martin', 'Journal Énergie Afrique', None, None, 'fr', 'NEW',
     {'message': 'Bonjour, je souhaite une accréditation presse pour le Forum.'}),
    ('CONTACT', 'Sara', 'Lopez', None, None, None, 'en', 'NEW',
     {'message': 'Hello, is there a student rate for the Forum?'}),
]

COLORS = [FOREST, LEAF, (0, 110, 105), (45, 44, 133), (150, 90, 40), (90, 60, 120), (20, 100, 140), (130, 40, 60)]


def seed(api):
    created = {'speakers': [], 'partners': [], 'articles': [], 'photos': [], 'registrations': []}

    for i, (name, job_fr, job_en, org, country, year, featured) in enumerate(SPEAKERS):
        initials = ''.join(p[0] for p in name.replace('Dr. ', '').split()[:2]).upper()
        url = api.upload(portrait(initials, COLORS[i % len(COLORS)]), 'speaker.png')
        s = api.post('/api/admin/speakers', {
            'fullName': name, 'jobTitleFr': job_fr, 'jobTitleEn': job_en, 'organization': org, 'country': country,
            'editionYear': year, 'featured': featured, 'photoUrl': url,
            'bioFr': f'{name} est {job_fr.lower()} chez {org}. (Biographie de test.)',
            'bioEn': f'{name} is {job_en} at {org}. (Test biography.)'})
        created['speakers'].append(s['id'])
    print(f"  {len(created['speakers'])} speakers")

    for i, (name, ptype, tier, year) in enumerate(PARTNERS):
        url = api.upload(logo(name if len(name) < 22 else name[:20] + '…', COLORS[i % len(COLORS)]), 'logo.png')
        p = api.post('/api/admin/partners', {'name': name, 'type': ptype, 'tier': tier, 'editionYear': year,
                                             'logoUrl': url, 'website': 'https://example.com'})
        created['partners'].append(p['id'])
    print(f"  {len(created['partners'])} partenaires")

    for date, category, kind, published, t_fr, t_en, s_fr, s_en, c_fr, c_en in ARTICLES:
        url = api.upload(landscape(kind), 'article.jpg')
        a = api.post('/api/admin/articles', {'titleFr': t_fr, 'titleEn': t_en, 'summaryFr': s_fr, 'summaryEn': s_en,
                                             'contentFr': c_fr, 'contentEn': c_en, 'category': category,
                                             'publishedAt': date, 'published': published, 'imageUrl': url})
        created['articles'].append(a['id'])
    print(f"  {len(created['articles'])} actualités")

    for year, kind, cap_fr, cap_en in PHOTOS:
        url = api.upload(landscape(kind), 'photo.jpg')
        p = api.post('/api/admin/photos', {'url': url, 'captionFr': cap_fr, 'captionEn': cap_en, 'editionYear': year})
        created['photos'].append(p['id'])
    print(f"  {len(created['photos'])} photos")

    for rtype, first, last, org, job, country, lang, status, extra in REGISTRATIONS:
        body = {'type': rtype, 'firstName': first, 'lastName': last, 'organization': org, 'jobTitle': job,
                'country': country, 'language': lang, 'consent': True,
                'email': f'{first}.{last}'.lower().replace(' ', '').replace('ï', 'i').replace('’', '') + '@example.com',
                'phone': '+222 00 00 00 00' if country == 'Mauritanie' else None,
                **{k: v for k, v in extra.items() if k != 'adminNote'}}
        r = api.post('/api/public/registrations', body, admin=False)
        if status != 'NEW' or extra.get('adminNote'):
            api.patch(f"/api/admin/registrations/{r['id']}", {'status': status, 'adminNote': extra.get('adminNote')})
        created['registrations'].append(r['id'])
    print(f"  {len(created['registrations'])} inscriptions et messages")

    previous = json.loads(IDS_FILE.read_text()) if IDS_FILE.exists() else {}
    for key, ids in created.items():
        previous.setdefault(key, []).extend(ids)
    IDS_FILE.write_text(json.dumps(previous, indent=2))


def clean(api):
    if not IDS_FILE.exists():
        print('Aucune donnée de test enregistrée.')
        return
    endpoints = {'speakers': 'speakers', 'partners': 'partners', 'articles': 'articles', 'photos': 'photos',
                 'registrations': 'registrations'}
    for key, ids in json.loads(IDS_FILE.read_text()).items():
        for i in ids:
            try:
                api.delete(f'/api/admin/{endpoints[key]}/{i}')
            except urllib.error.HTTPError:
                pass
        print(f'  {len(ids)} {key} supprimés')
    IDS_FILE.unlink()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--url', default='http://localhost:8080')
    parser.add_argument('--user', default='admin')
    parser.add_argument('--password', default='admin')
    parser.add_argument('--supprimer', action='store_true', help='supprime les données créées par ce script')
    args = parser.parse_args()
    api = Api(args.url, args.user, args.password)
    try:
        if args.supprimer:
            print('Suppression des données de test…')
            clean(api)
        else:
            print('Insertion des données de test…')
            seed(api)
        print('Terminé.')
    except urllib.error.URLError as e:
        sys.exit(f'Erreur : backend injoignable ou identifiants refusés ({e}).')
