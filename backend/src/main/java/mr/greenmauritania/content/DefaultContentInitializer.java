package mr.greenmauritania.content;

import lombok.RequiredArgsConstructor;
import mr.greenmauritania.registration.RegistrationType;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

/**
 * Au premier démarrage (base vide), insère un contenu de départ modifiable ensuite dans /admin.
 * Ne remplace jamais un contenu existant.
 */
@Component
@RequiredArgsConstructor
public class DefaultContentInitializer implements ApplicationRunner {

    private final ForumSettingsRepository settings;
    private final KeyFigureRepository figures;
    private final ThemeRepository themes;
    private final BenefitRepository benefits;
    private final ParticipationOptionRepository options;
    private final SponsorPackageRepository packages;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!settings.existsById(ForumSettings.SINGLETON_ID)) {
            settings.save(defaultSettings());
        }
        if (figures.count() == 0) {
            // Valeurs provisoires : à remplacer par les chiffres réels dans /admin.
            figures.saveAll(List.of(
                    figure("500+", "Participants", "Participants", 1),
                    figure("20+", "Pays", "Countries", 2),
                    figure("30+", "Partenaires", "Partners", 3),
                    figure("40+", "Speakers", "Speakers", 4)));
        }
        settings.findById(ForumSettings.SINGLETON_ID).ifPresent(s -> {
            if (s.getJourneyFr() == null) {
                s.setJourneyFr("Édition 2025\nÉdition 2026\nPlateforme\nCommunauté\nInternationalisation");
                s.setJourneyEn("2025 Edition\n2026 Edition\nPlatform\nCommunity\nInternationalisation");
            }
        });
        if (benefits.count() == 0) {
            benefits.saveAll(List.of(
                    benefit("Rencontrer les décideurs", "Meet decision-makers",
                            "Institutions, investisseurs et entreprises réunis au même endroit.",
                            "Institutions, investors and companies in one place.", 1),
                    benefit("Identifier des opportunités", "Find opportunities",
                            "Projets, financements et appels à projets présentés en direct.",
                            "Projects, funding and calls for proposals presented live.", 2),
                    benefit("Gagner en visibilité", "Raise your profile",
                            "Présentez votre organisation à un public national et international.",
                            "Showcase your organisation to a national and international audience.", 3),
                    benefit("Partager l'expertise", "Share expertise",
                            "Panels, ateliers et retours d'expérience sur les solutions climatiques.",
                            "Panels, workshops and lessons learned on climate solutions.", 4),
                    benefit("Inclure jeunes et femmes", "Include youth and women",
                            "Un espace dédié aux jeunes professionnels et aux femmes leaders.",
                            "A dedicated space for young professionals and women leaders.", 5),
                    benefit("Rejoindre le réseau", "Join the network",
                            "Restez connectés toute l'année via la plateforme Green Mauritania.",
                            "Stay connected all year long through the Green Mauritania platform.", 6)));
        }
        if (options.count() == 0) {
            options.saveAll(List.of(
                    option(RegistrationType.DELEGATE, "Délégué", "Delegate",
                            "Inscrivez-vous pour assister au Forum.", "Register to attend the Forum.",
                            "S'inscrire", "Register", 1),
                    option(RegistrationType.SPEAKER, "Speaker", "Speaker",
                            "Proposez une intervention et partagez votre expertise.", "Propose a talk and share your expertise.",
                            "Candidater", "Apply", 2),
                    option(RegistrationType.PARTNER, "Partenaire", "Partner",
                            "Construisons ensemble une collaboration durable.", "Let's build a lasting collaboration together.",
                            "Proposer", "Propose", 3),
                    option(RegistrationType.SPONSOR, "Sponsor", "Sponsor",
                            "Gagnez en visibilité auprès des acteurs clés.", "Gain visibility with key decision-makers.",
                            "Nous contacter", "Contact us", 4),
                    option(RegistrationType.EXHIBITOR, "Exposer un projet", "Showcase a project",
                            "Présentez votre projet vert aux investisseurs.", "Present your green project to investors.",
                            "Présenter", "Submit", 5)));
        }
        if (packages.count() == 0) {
            // Contenu indicatif : avantages et montants à définir par l'équipe dans /admin.
            packages.saveAll(List.of(
                    sponsorPackage("Platinum", "Sur demande",
                            "Logo en tête de tous les supports\nPrise de parole en plénière\nStand premium\n10 pass délégués",
                            "Logo on top of all materials\nPlenary speaking slot\nPremium booth\n10 delegate passes", true, 1),
                    sponsorPackage("Gold", "Sur demande",
                            "Logo sur les supports du Forum\nParticipation à un panel\nStand\n5 pass délégués",
                            "Logo on Forum materials\nPanel participation\nBooth\n5 delegate passes", false, 2),
                    sponsorPackage("Silver", "Sur demande",
                            "Logo sur le site et le programme\n2 pass délégués",
                            "Logo on the website and programme\n2 delegate passes", false, 3)));
        }
        if (themes.count() == 0) {
            themes.saveAll(List.of(
                    theme("sun", "Énergies renouvelables", "Renewable energy",
                            "Solaire et éolien : un potentiel parmi les plus élevés d'Afrique.",
                            "Solar and wind: one of the highest potentials in Africa.", 1),
                    theme("hydrogen", "Hydrogène vert", "Green hydrogen",
                            "Des projets d'envergure pour produire et exporter une énergie propre.",
                            "Large-scale projects to produce and export clean energy.", 2),
                    theme("water", "Gestion de l'eau", "Water management",
                            "Dessalement, irrigation et accès durable à l'eau.",
                            "Desalination, irrigation and sustainable access to water.", 3),
                    theme("leaf", "Agriculture durable", "Sustainable agriculture",
                            "Sécurité alimentaire et filières résilientes au climat.",
                            "Food security and climate-resilient value chains.", 4),
                    theme("recycle", "Économie circulaire", "Circular economy",
                            "Valorisation des déchets et nouveaux modèles de production.",
                            "Waste recovery and new production models.", 5),
                    theme("mobility", "Mobilité durable", "Sustainable mobility",
                            "Transports propres et infrastructures de demain.",
                            "Clean transport and tomorrow's infrastructure.", 6)));
        }
    }

    private static ForumSettings defaultSettings() {
        ForumSettings s = new ForumSettings();
        s.setEditionYear(2026);
        s.setPreviousEditionYear(2025);
        // Date provisoire : à confirmer dans /admin.
        s.setStartDate(Instant.parse("2026-12-08T09:00:00Z"));
        s.setDatesFr("8 – 9 décembre 2026");
        s.setDatesEn("8 – 9 December 2026");
        s.setVenueFr("Nouakchott, Mauritanie");
        s.setVenueEn("Nouakchott, Mauritania");
        s.setContactEmail("contact@greenmauritania.mr");
        s.setHeroTitleFr("La plateforme de la transition verte en Mauritanie");
        s.setHeroTitleEn("The Green Transition Platform of Mauritania");
        s.setHeroSubtitleFr("Connecter institutions, investisseurs, entreprises et innovateurs autour des énergies renouvelables et de l'économie verte.");
        s.setHeroSubtitleEn("Connecting institutions, investors, companies and innovators around renewable energy and the green economy.");
        s.setIntroTitleFr("Un forum aujourd'hui, une communauté demain");
        s.setIntroTitleEn("A forum today, a community tomorrow");
        s.setIntroTextFr("Green Mauritania réunit les acteurs publics et privés de la transition écologique pour transformer les échanges en partenariats, en projets et en investissements concrets. Plus qu'un événement annuel, c'est un réseau permanent et une vitrine internationale des opportunités vertes de la Mauritanie.");
        s.setIntroTextEn("Green Mauritania brings together public and private players of the green transition to turn conversations into partnerships, projects and real investments. More than an annual event, it is a year-round network and an international showcase of Mauritania's green opportunities.");
        s.setAboutIntroFr("Le Forum Mauritanie Verte (Green Mauritania Forum) est une initiative dédiée à la promotion du développement durable, des énergies renouvelables, de l'économie verte et d'un climat des affaires favorable à la transition écologique en Mauritanie.");
        s.setAboutIntroEn("The Green Mauritania Forum is an initiative dedicated to promoting sustainable development, renewable energy, the green economy and a business climate that supports the ecological transition in Mauritania.");
        s.setVisionFr("Faire de Green Mauritania une plateforme de référence pour la transition verte en Mauritanie et une porte d'entrée vers les opportunités vertes du pays.");
        s.setVisionEn("To make Green Mauritania the reference platform for the green transition in Mauritania and a gateway to the country's green opportunities.");
        s.setMissionFr("Informer, connecter, valoriser et mobiliser les acteurs autour des opportunités et des solutions liées au développement durable et à la transition verte en Mauritanie.");
        s.setMissionEn("To inform, connect, showcase and mobilise stakeholders around opportunities and solutions for sustainable development and the green transition in Mauritania.");
        return s;
    }

    private static KeyFigure figure(String value, String fr, String en, int order) {
        KeyFigure f = new KeyFigure();
        f.setFigure(value);
        f.setLabelFr(fr);
        f.setLabelEn(en);
        f.setDisplayOrder(order);
        return f;
    }

    private static Benefit benefit(String titleFr, String titleEn, String textFr, String textEn, int order) {
        Benefit b = new Benefit();
        b.setTitleFr(titleFr);
        b.setTitleEn(titleEn);
        b.setTextFr(textFr);
        b.setTextEn(textEn);
        b.setDisplayOrder(order);
        return b;
    }

    private static ParticipationOption option(RegistrationType type, String titleFr, String titleEn,
                                              String textFr, String textEn, String ctaFr, String ctaEn, int order) {
        ParticipationOption o = new ParticipationOption();
        o.setType(type);
        o.setTitleFr(titleFr);
        o.setTitleEn(titleEn);
        o.setTextFr(textFr);
        o.setTextEn(textEn);
        o.setCtaFr(ctaFr);
        o.setCtaEn(ctaEn);
        o.setDisplayOrder(order);
        return o;
    }

    private static SponsorPackage sponsorPackage(String name, String price, String benefitsFr, String benefitsEn,
                                                 boolean highlighted, int order) {
        SponsorPackage p = new SponsorPackage();
        p.setName(name);
        p.setPrice(price);
        p.setBenefitsFr(benefitsFr);
        p.setBenefitsEn(benefitsEn);
        p.setHighlighted(highlighted);
        p.setDisplayOrder(order);
        return p;
    }

    private static Theme theme(String icon, String titleFr, String titleEn, String textFr, String textEn, int order) {
        Theme t = new Theme();
        t.setIcon(icon);
        t.setTitleFr(titleFr);
        t.setTitleEn(titleEn);
        t.setTextFr(textFr);
        t.setTextEn(textEn);
        t.setDisplayOrder(order);
        return t;
    }
}
