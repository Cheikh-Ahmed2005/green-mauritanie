from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, PageBreak, Image,
)
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY, TA_RIGHT

LOGO_PATH = r"C:/Users/HP/Downloads/vid/WhatsApp Image 2026-10-16 at 10.20.00.jpeg"

# ── Palette ────────────────────────────────────────────────────────────────
GREEN_DARK  = colors.HexColor('#1a5c2a')
GREEN_MED   = colors.HexColor('#2d8a45')
GREEN_LIGHT = colors.HexColor('#e8f5ec')
SAND        = colors.HexColor('#f5f0e8')
GREY_TEXT   = colors.HexColor('#3d3d3d')
GREY_LIGHT  = colors.HexColor('#e0e0e0')
WHITE       = colors.white

# ── Document ───────────────────────────────────────────────────────────────
doc = SimpleDocTemplate(
    'Note_Conceptuelle_Green_Mauritania.pdf',
    pagesize=A4,
    leftMargin=2.5*cm, rightMargin=2.5*cm,
    topMargin=2.8*cm, bottomMargin=2.5*cm,
    title='Note Conceptuelle — Plateforme Green Mauritania',
    author='Green Mauritania',
    subject='Note conceptuelle de la plateforme Green Mauritania',
)

W = A4[0] - 5*cm   # largeur utile


def sty(name, **kw):
    return ParagraphStyle(name, **kw)


# Styles texte
h1      = sty('H1', fontSize=14, leading=20, textColor=WHITE,
               fontName='Helvetica-Bold')
h2      = sty('H2', fontSize=11, leading=15, textColor=GREEN_DARK,
               fontName='Helvetica-Bold', spaceBefore=10, spaceAfter=4)
body    = sty('Body', fontSize=10, leading=15, textColor=GREY_TEXT,
               fontName='Helvetica', alignment=TA_JUSTIFY,
               spaceBefore=4, spaceAfter=4)
bul     = sty('Bul', fontSize=10, leading=15, textColor=GREY_TEXT,
               fontName='Helvetica', leftIndent=16, spaceBefore=2, spaceAfter=2)
label_s = sty('LabelS', fontSize=9, leading=12, textColor=WHITE,
               fontName='Helvetica-Bold', alignment=TA_CENTER)
tag_s   = sty('TagS',   fontSize=9, leading=13, textColor=GREY_TEXT,
               fontName='Helvetica')
code_s  = sty('CodeS',  fontSize=8.5, leading=12, textColor=colors.HexColor('#333333'),
               fontName='Courier', backColor=colors.HexColor('#f5f5f5'),
               leftIndent=8, spaceAfter=6)
info_s  = sty('InfoS',  fontSize=9.5, leading=14, textColor=colors.HexColor('#145014'),
               fontName='Helvetica-Oblique', leftIndent=6)
toc_s   = sty('TocS',   fontSize=10, leading=16, textColor=GREY_TEXT,
               fontName='Helvetica')
toc_num = sty('TocNum', fontSize=10, leading=16, textColor=GREEN_DARK,
               fontName='Helvetica-Bold')


def sp(h=6):
    return Spacer(1, h)


def section_header(number, title):
    data = [[Paragraph(f'{number}.  {title}', h1)]]
    t = Table(data, colWidths=[W])
    t.setStyle(TableStyle([
        ('BACKGROUND',    (0, 0), (-1, -1), GREEN_DARK),
        ('TOPPADDING',    (0, 0), (-1, -1), 9),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 9),
        ('LEFTPADDING',   (0, 0), (-1, -1), 12),
    ]))
    return t


def data_table(headers, rows, col_widths=None):
    if col_widths is None:
        n = len(headers)
        col_widths = [W / n] * n
    header_row = [Paragraph(h, label_s) for h in headers]
    data_rows  = [[Paragraph(str(c), tag_s) for c in row] for row in rows]
    data = [header_row] + data_rows
    t = Table(data, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ('BACKGROUND',    (0, 0), (-1, 0),  GREEN_MED),
        ('ROWBACKGROUNDS',(0, 1), (-1, -1), [WHITE, GREEN_LIGHT]),
        ('GRID',          (0, 0), (-1, -1), 0.4, GREY_LIGHT),
        ('TOPPADDING',    (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING',   (0, 0), (-1, -1), 7),
        ('RIGHTPADDING',  (0, 0), (-1, -1), 7),
        ('VALIGN',        (0, 0), (-1, -1), 'TOP'),
    ]))
    return t


def info_box(text):
    data = [[Paragraph(text, info_s)]]
    t = Table(data, colWidths=[W])
    t.setStyle(TableStyle([
        ('BACKGROUND',   (0, 0), (-1, -1), GREEN_LIGHT),
        ('LINEAFTER',    (0, 0), (0, -1),  3, GREEN_MED),
        ('TOPPADDING',   (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING',(0, 0), (-1, -1), 10),
        ('LEFTPADDING',  (0, 0), (-1, -1), 12),
    ]))
    return t


# ── Story ──────────────────────────────────────────────────────────────────
story = []

# ── COUVERTURE ─────────────────────────────────────────────────────────────
logo_img = Image(LOGO_PATH, width=3.8*cm, height=3.8*cm)
logo_img.hAlign = 'CENTER'

cover_rows = [
    [logo_img],
    [Paragraph('NOTE CONCEPTUELLE', sty('ct0', fontSize=11, leading=14,
               textColor=colors.HexColor('#a5d6a7'), fontName='Helvetica',
               alignment=TA_CENTER))],
    [Paragraph('Plateforme Green Mauritania', sty('ct1', fontSize=26, leading=32,
               textColor=WHITE, fontName='Helvetica-Bold', alignment=TA_CENTER))],
    [Paragraph('Forum annuel — Transition Ecologique &amp; Developpement Durable en Mauritanie',
               sty('ct2', fontSize=13, leading=18,
               textColor=colors.HexColor('#c8e6cc'), fontName='Helvetica',
               alignment=TA_CENTER))],
]
cover_tbl = Table(cover_rows, colWidths=[W])
cover_tbl.setStyle(TableStyle([
    ('BACKGROUND',    (0, 0), (-1, -1), GREEN_DARK),
    ('TOPPADDING',    (0, 0), (0, 0),   20),
    ('BOTTOMPADDING', (0, 0), (0, 0),   6),
    ('ALIGN',         (0, 0), (0, 0),   'CENTER'),
    ('TOPPADDING',    (0, 1), (0, 1),   4),
    ('BOTTOMPADDING', (0, 1), (0, 1),   2),
    ('TOPPADDING',    (0, 2), (0, 2),   4),
    ('BOTTOMPADDING', (0, 2), (0, 2),   6),
    ('TOPPADDING',    (0, 3), (0, 3),   0),
    ('BOTTOMPADDING', (0, 3), (0, 3),   22),
    ('LEFTPADDING',   (0, 0), (-1, -1), 18),
    ('RIGHTPADDING',  (0, 0), (-1, -1), 18),
]))
story.append(cover_tbl)
story.append(sp(16))

# Resume executif
resume_tbl = Table([[Paragraph(
    '<b>Green Mauritania</b> est une plateforme numerique dediee a l\'organisation et a la '
    'communication autour du <b>Forum Green Mauritania</b>, evenement annuel centre sur la '
    'transition ecologique et le developpement durable en Mauritanie et dans la region. '
    'Elle combine un <b>site public</b> multilingue (FR / EN / AR) et un '
    '<b>back-office d\'administration</b> complet permettant a l\'equipe organisatrice '
    'de piloter integralement le contenu sans intervention technique.',
    body)]], colWidths=[W])
resume_tbl.setStyle(TableStyle([
    ('BACKGROUND',    (0, 0), (-1, -1), SAND),
    ('TOPPADDING',    (0, 0), (-1, -1), 14),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 14),
    ('LEFTPADDING',   (0, 0), (-1, -1), 16),
    ('RIGHTPADDING',  (0, 0), (-1, -1), 16),
]))
story.append(resume_tbl)
story.append(sp(14))

# Metadonnees
meta = [
    ['Date',    '03-04 Novembre 2026'],
    ['Version', '1.0'],
    ['Statut',  'Document de reference'],
    ['Contact', '+222 20359104'],
]
meta_tbl = Table(meta, colWidths=[W * 0.3, W * 0.7])
meta_tbl.setStyle(TableStyle([
    ('FONTNAME',      (0, 0), (-1, -1), 'Helvetica'),
    ('FONTSIZE',      (0, 0), (-1, -1), 9),
    ('TEXTCOLOR',     (0, 0), (0, -1),  GREEN_DARK),
    ('FONTNAME',      (0, 0), (0, -1),  'Helvetica-Bold'),
    ('TEXTCOLOR',     (1, 0), (1, -1),  GREY_TEXT),
    ('TOPPADDING',    (0, 0), (-1, -1), 4),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ('LINEBELOW',     (0, 0), (-1, -2), 0.3, GREY_LIGHT),
]))
story.append(meta_tbl)
story.append(HRFlowable(width=W, thickness=2, color=GREEN_MED,
                        spaceBefore=14, spaceAfter=16))

# Sommaire
story.append(Paragraph('Sommaire', h2))
sommaire = [
    ('1.', 'Presentation generale'),
    ('2.', 'Objectifs de la plateforme'),
    ('3.', 'Architecture technique'),
    ('4.', 'Structure du site public'),
    ('5.', 'Gestion de la participation'),
    ("6.", "Back-office d'administration"),
    ('7.', 'API publique'),
    ('8.', 'Internationalisation'),
    ('9.', 'Modele de contenu'),
    ('10.', 'Points forts de la plateforme'),
]
for num, titre in sommaire:
    toc_row = Table([[Paragraph(num, toc_num), Paragraph(titre, toc_s)]],
                    colWidths=[W * 0.08, W * 0.92])
    toc_row.setStyle(TableStyle([
        ('TOPPADDING',    (0, 0), (-1, -1), 2),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 2),
        ('LEFTPADDING',   (0, 0), (-1, -1), 0),
    ]))
    story.append(toc_row)

story.append(sp(14))

# ── 1. Presentation ────────────────────────────────────────────────────────
story.append(section_header('1', 'Presentation generale'))
story.append(sp(10))
story.append(Paragraph(
    'La plateforme remplit deux fonctions complementaires et indissociables :', body))
story.append(sp(4))
for txt in [
    '<b>Site public</b> — a destination des participants, partenaires, medias et grand public ; '
    'il presente le forum, son programme, ses intervenants et offre un acces aux inscriptions en ligne.',
    "<b>Back-office d'administration</b> — espace reserve a l'equipe organisatrice pour gerer "
    'integralement le contenu (textes, medias, speakers, partenaires, inscriptions) sans aucune '
    'intervention technique sur le code.',
]:
    story.append(Paragraph(f'• {txt}', bul))
story.append(sp(8))
story.append(info_box(
    "Principe cle : tout le contenu editorial (textes, dates, intervenants, partenaires, actualites) "
    "est modifiable en temps reel depuis l'interface d'administration, sans redeploi de l'application."
))
story.append(sp(14))

# ── 2. Objectifs ───────────────────────────────────────────────────────────
story.append(section_header('2', 'Objectifs de la plateforme'))
story.append(sp(10))
objectifs = [
    ['Informer',  'Presenter le forum, son programme, ses intervenants, ses thematiques et son historique par edition.'],
    ['Mobiliser', "Permettre a tout acteur interesse (delegue, speaker, sponsor, partenaire, exposant) de soumettre sa candidature directement en ligne."],
    ['Valoriser', "Mettre en avant les partenaires institutionnels, medias et sponsors, ainsi que la galerie photo et les articles de presse."],
    ['Gerer',     "Offrir a l'organisateur un outil de pilotage complet : suivi des inscriptions, gestion du contenu, parametrage de chaque edition."],
]
story.append(data_table(['Objectif', 'Description'],
                        objectifs, col_widths=[W * 0.20, W * 0.80]))
story.append(sp(14))

# ── 3. Architecture ────────────────────────────────────────────────────────
story.append(section_header('3', 'Architecture technique'))
story.append(sp(10))
arch_rows = [
    ['Frontend',             'Angular 22 — application unique (site public + back-office), Tailwind CSS'],
    ['Internationalisation', 'ngx-translate — Francais / Anglais / Arabe (RTL)'],
    ['Backend / API',        'Spring Boot 4, Java 21, Maven'],
    ['Base de donnees',      'SQL Server (Express en developpement)'],
    ['Deploiement',          'Un seul fichier .jar (Spring Boot sert les assets Angular compiles)'],
]
story.append(data_table(['Couche', 'Technologie'],
                        arch_rows, col_widths=[W * 0.34, W * 0.66]))
story.append(sp(8))
story.append(info_box(
    "Architecture monolithique et autonome : un seul artefact deployable contient l'integralite "
    "du site, de l'API REST et du back-office d'administration."
))
story.append(sp(14))

# ── 4. Site public ─────────────────────────────────────────────────────────
story.append(section_header('4', 'Structure du site public'))
story.append(sp(10))
story.append(Paragraph('<b>Pages accessibles</b>', h2))
routes = [
    ['/ (Accueil)',      'Hero video/image, chiffres cles, thematiques, intervenants vedettes, facons de participer, partenaires, derniere actualite'],
    ['/a-propos',        'Vision, mission, parcours du forum (etapes chronologiques)'],
    ['/programme',       "Programme detaille de l'edition en cours"],
    ['/participer',      "Formulaire unique d'inscription (delegue, speaker, partenaire, sponsor, exposant)"],
    ['/partenaires',     'Logos et fiches des partenaires par type'],
    ['/medias',          "Liste des articles ; detail d'article (/medias/:id)"],
    ['/editions/:year',  "Retrospective d'une edition passee (speakers, photos)"],
    ['/contact',         'Formulaire de contact'],
]
story.append(data_table(['Route', 'Contenu'],
                        routes, col_widths=[W * 0.27, W * 0.73]))
story.append(sp(10))
story.append(Paragraph('<b>Composants cles</b>', h2))
composants = [
    '<b>Hero dynamique</b> — video en lecture automatique silencieuse avec image de repli, titre et sous-titre configurables.',
    "<b>Countdown</b> — decompte en temps reel jusqu'a la date d'ouverture du forum.",
    '<b>Count-up</b> — animation des chiffres cles au defilement de la page.',
    '<b>Galerie photo</b> — organisee par edition, avec legende trilingue.',
    '<b>Grille speakers</b> — intervenants avec photo, biographie et organisation, filtrables par edition.',
    '<b>Logos partenaires</b> — classes par type (institutionnel, partenaire, sponsor, media) et par tier.',
]
for c in composants:
    story.append(Paragraph(f'• {c}', bul))
story.append(sp(14))

# ── 5. Participation ───────────────────────────────────────────────────────
story.append(section_header('5', 'Gestion de la participation'))
story.append(sp(10))
story.append(Paragraph(
    "Le formulaire <b>/participer</b> est adaptatif : les champs affiches varient selon le "
    "type de participation selectionne. L'administrateur peut ouvrir ou fermer chaque type "
    "depuis le back-office en temps reel.",
    body))
story.append(sp(8))
parti_rows = [
    ['DELEGATE',  'Participant standard',                   "Secteur d'activite"],
    ['SPEAKER',   'Intervenant / conferencier',             "Sujet de l'intervention"],
    ['PARTNER',   'Partenaire institutionnel ou associatif','Organisation, poste'],
    ['SPONSOR',   'Sponsor financier',                      'Package sponsor choisi'],
    ['EXHIBITOR', 'Exposant',                               'Organisation, pays'],
]
story.append(data_table(
    ['Type', 'Profil cible', 'Champs specifiques'],
    parti_rows,
    col_widths=[W * 0.22, W * 0.40, W * 0.38]))
story.append(sp(14))

# ── 6. Back-office ─────────────────────────────────────────────────────────
story.append(section_header('6', "Back-office d'administration (/admin)"))
story.append(sp(10))
story.append(Paragraph(
    "L'acces est protege par authentification HTTP Basic (identifiants configures "
    "via variables d'environnement). L'administrateur dispose de 13 modules de gestion :",
    body))
story.append(sp(8))
bo_rows = [
    ['Tableau de bord',      'Vue synthetique des inscriptions et statistiques'],
    ['Parametres du forum',  'Dates, lieu, textes hero, intro, vision/mission, reseaux sociaux, image/video'],
    ['Chiffres cles',        'CRUD des indicateurs chiffres affiches en accueil'],
    ['Thematiques',          'CRUD des axes thematiques avec icone et image'],
    ['Pourquoi participer',  'CRUD des arguments et benefices mis en avant'],
    ['Facons de participer', "Ouverture/fermeture et libelles des types d'inscription"],
    ['Packages sponsor',     'CRUD des offres de sponsoring avec prix et avantages'],
    ['Speakers',             'CRUD par edition (photo, biographie, pays, mise en avant)'],
    ['Partenaires',          'CRUD par type et par edition'],
    ['Actualites',           'CRUD des articles avec publication/depublication'],
    ['Photos',               'CRUD de la galerie par edition'],
    ['Inscriptions',         'Consultation, filtrage par type, mise a jour du statut, note interne, export CSV'],
    ['Medias / uploads',     "Televersement d'images et de fichiers PDF"],
]
story.append(data_table(['Module', 'Fonctionnalites'],
                        bo_rows, col_widths=[W * 0.32, W * 0.68]))
story.append(sp(10))
story.append(Paragraph(
    'Tous les champs editoriaux existent en <b>trois langues</b> (Francais, Anglais, Arabe). '
    "L'affichage public selectionne automatiquement la version correspondant a la langue choisie.",
    body))
story.append(sp(14))

# ── 7. API publique ────────────────────────────────────────────────────────
story.append(section_header('7', 'API publique'))
story.append(sp(10))
story.append(Paragraph(
    "L'API REST expose des endpoints sans authentification pour alimenter le site public :", body))
story.append(sp(8))
api_rows = [
    ['GET /api/public/site-content',    'Parametres, chiffres cles, thematiques, options de participation, packages sponsor'],
    ['GET /api/public/speakers?year=',  "Intervenants d'une edition"],
    ['GET /api/public/partners?year=',  "Partenaires d'une edition"],
    ['GET /api/public/articles',        'Articles publies'],
    ['GET /api/public/photos?year=',    "Photos d'une edition"],
    ['POST /api/public/registrations',  "Soumission d'une inscription ou d'un message de contact"],
]
story.append(data_table(['Endpoint', 'Description'],
                        api_rows, col_widths=[W * 0.44, W * 0.56]))
story.append(sp(8))
story.append(Paragraph(
    "Les endpoints d'administration (/api/admin/**) requierent une authentification HTTP Basic "
    "et couvrent le CRUD complet de toutes les entites ainsi que l'export CSV des inscriptions.",
    body))
story.append(sp(14))

# ── 8. Internationalisation ────────────────────────────────────────────────
story.append(section_header('8', 'Internationalisation'))
story.append(sp(10))
story.append(Paragraph(
    'La plateforme est entierement <b>trilingue</b> (FR / EN / AR) selon deux niveaux :', body))
story.append(sp(4))
for txt in [
    "Libelles de l'interface (menus, boutons, messages) geres via des fichiers JSON (<i>/public/i18n/</i>).",
    'Contenus editoriaux (titres, textes, biographies) saisis en trois langues dans le back-office.',
    'Pipe <b>LocPipe</b> — selectionne automatiquement le champ linguistique correspondant a la langue active.',
    "Prise en charge de l'arabe avec affichage RTL natif.",
]:
    story.append(Paragraph(f'• {txt}', bul))
story.append(sp(8))
story.append(info_box(
    "Principe : aucune traduction n'est codee en dur dans le frontend. "
    "Tout le contenu est pilotable depuis le back-office, dans les trois langues, "
    "sans modification du code."
))
story.append(sp(14))

# ── 9. Modele de contenu ───────────────────────────────────────────────────
story.append(section_header('9', 'Modele de contenu — synthese'))
story.append(sp(10))
story.append(Paragraph(
    "L'ensemble du contenu est organise autour d'une edition annuelle du forum :", body))
story.append(sp(6))

code_lines = [
    'Forum (edition annuelle)',
    '|-- Parametres (dates, lieu, textes, hero, reseaux sociaux)',
    '|-- Chiffres cles',
    '|-- Thematiques',
    '|-- Benefices / Arguments de participation',
    '|-- Options de participation (ouvert/ferme)',
    '|-- Packages sponsor',
    '|-- Speakers            [par edition]',
    '|-- Partenaires         [par edition, par type : INSTITUTIONAL / PARTNER / SPONSOR / MEDIA]',
    '|-- Articles (actualites)',
    '|-- Photos              [par edition]',
    "\\-- Inscriptions / Messages de contact",
]
code_tbl = Table([[Paragraph(line, code_s)] for line in code_lines],
                 colWidths=[W])
code_tbl.setStyle(TableStyle([
    ('BACKGROUND',    (0, 0), (-1, -1), colors.HexColor('#f5f5f5')),
    ('TOPPADDING',    (0, 0), (-1, -1), 2),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 2),
    ('LEFTPADDING',   (0, 0), (-1, -1), 10),
    ('LINEAFTER',     (0, 0), (0, -1),  3, GREEN_MED),
]))
story.append(code_tbl)
story.append(sp(8))
story.append(Paragraph(
    "Les entites Speaker, Partner et Photo sont rattachees a une annee d'edition (editionYear), "
    "ce qui permet de conserver et d'afficher l'historique complet de chaque edition via /editions/:year.",
    body))
story.append(sp(14))

# ── 10. Points forts ───────────────────────────────────────────────────────
story.append(section_header('10', 'Points forts de la plateforme'))
story.append(sp(10))
pts = [
    ('<b>Autonomie totale</b>',         'Tout le contenu est modifiable depuis le back-office sans toucher au code ni redeployer l\'application.'),
    ('<b>Historique par edition</b>',   "L'historique de chaque forum est conserve et accessible via /editions/:year avec ses speakers, photos et partenaires."),
    ('<b>Deploiement simplifie</b>',    "Un seul fichier .jar suffit a faire tourner l'ensemble du systeme (frontend + API + back-office)."),
    ('<b>Participation flexible</b>',   "L'administrateur ouvre ou ferme chaque type de participation en temps reel depuis le back-office."),
    ('<b>Accessibilite</b>',            "Respect de prefers-reduced-motion : pas de video automatique pour les utilisateurs sensibles aux animations."),
    ('<b>Export operationnel</b>',      'Export CSV compatible Excel des inscriptions pour le suivi hors plateforme.'),
    ('<b>Multilingue natif</b>',        "Toute la plateforme est concue pour FR/EN/AR des l'origine, sans couche de traduction superficielle."),
    ('<b>Securite</b>',                 "Back-office protege par HTTP Basic avec mots de passe configures via variables d'environnement (non versionnees)."),
]
pk = sty('ptk', fontSize=9, fontName='Helvetica-Bold', textColor=GREEN_DARK, leading=13)
pv = sty('ptv', fontSize=9, fontName='Helvetica',      textColor=GREY_TEXT,  leading=13)
pts_tbl = Table(
    [[Paragraph(k, pk), Paragraph(v, pv)] for k, v in pts],
    colWidths=[W * 0.29, W * 0.71])
pts_tbl.setStyle(TableStyle([
    ('ROWBACKGROUNDS',(0, 0), (-1, -1), [WHITE, GREEN_LIGHT]),
    ('TOPPADDING',    (0, 0), (-1, -1), 7),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 7),
    ('LEFTPADDING',   (0, 0), (-1, -1), 8),
    ('GRID',          (0, 0), (-1, -1), 0.4, GREY_LIGHT),
    ('VALIGN',        (0, 0), (-1, -1), 'TOP'),
]))
story.append(pts_tbl)
story.append(sp(20))

# ── Pied de page ───────────────────────────────────────────────────────────
story.append(HRFlowable(width=W, thickness=1, color=GREEN_MED,
                        spaceBefore=10, spaceAfter=8))
fl = sty('fl', fontSize=8, textColor=GREEN_MED,  fontName='Helvetica-Bold')
fc = sty('fc', fontSize=8, textColor=colors.HexColor('#888888'),
         fontName='Helvetica', alignment=TA_CENTER)
fr = sty('fr', fontSize=8, textColor=GREEN_MED,  fontName='Helvetica', alignment=TA_CENTER)
footer_tbl = Table([[
    Paragraph('Green Mauritania \u00a9 2026', fl),
    Paragraph('Note Conceptuelle \u2014 Plateforme numerique', fc),
    Paragraph('+222 20359104', fr),
]], colWidths=[W * 0.33, W * 0.34, W * 0.33])
footer_tbl.setStyle(TableStyle([
    ('TOPPADDING',    (0, 0), (-1, -1), 0),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 0),
]))
story.append(footer_tbl)

# ── Build ──────────────────────────────────────────────────────────────────
doc.build(story)
print('PDF genere : Note_Conceptuelle_Green_Mauritania.pdf')

