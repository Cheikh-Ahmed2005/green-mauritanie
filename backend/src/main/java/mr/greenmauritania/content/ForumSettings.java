package mr.greenmauritania.content;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/**
 * Paramètres généraux du site (une seule ligne, id = 1) : édition en cours,
 * date, lieu, contact et textes principaux de l'accueil et de « À propos ».
 */
@Entity
@Getter
@Setter
public class ForumSettings {

    public static final long SINGLETON_ID = 1L;

    @Id
    private Long id = SINGLETON_ID;

    private int editionYear;
    private int previousEditionYear;

    /** Ouverture du Forum (heure de Nouakchott = UTC), utilisée par le compte à rebours. */
    private Instant startDate;

    /** Dates affichées, ex. « 8 – 9 décembre 2026 ». */
    private String datesFr;
    private String datesEn;
    private String datesAr;

    private String venueFr;
    private String venueEn;
    private String venueAr;

    private String contactEmail;
    private String contactPhone;
    private String facebookUrl;
    private String linkedinUrl;
    private String sbgazUrl;

    /** Vidéo de fond du bandeau d'accueil (MP4 ou WebM, muette, en boucle). */
    private String heroVideoUrl;

    /** Image du bandeau : affichée pendant le chargement de la vidéo, ou seule s'il n'y a pas de vidéo. */
    private String heroImageUrl;

    /** Assombrissement de la vidéo / image du bandeau en % (0 à 80) pour la lisibilité du texte. */
    private Integer heroOverlay;

    private String heroTitleFr;
    private String heroTitleEn;
    private String heroTitleAr;

    @Column(length = 1000)
    private String heroSubtitleFr;

    @Column(length = 1000)
    private String heroSubtitleEn;

    @Column(length = 1000)
    private String heroSubtitleAr;

    private String introTitleFr;
    private String introTitleEn;
    private String introTitleAr;

    @Column(columnDefinition = "nvarchar(max)")
    private String introTextFr;

    @Column(columnDefinition = "nvarchar(max)")
    private String introTextEn;

    @Column(columnDefinition = "nvarchar(max)")
    private String introTextAr;

    @Column(columnDefinition = "nvarchar(max)")
    private String aboutIntroFr;

    @Column(columnDefinition = "nvarchar(max)")
    private String aboutIntroEn;

    @Column(columnDefinition = "nvarchar(max)")
    private String aboutIntroAr;

    @Column(columnDefinition = "nvarchar(max)")
    private String visionFr;

    @Column(columnDefinition = "nvarchar(max)")
    private String visionEn;

    @Column(columnDefinition = "nvarchar(max)")
    private String visionAr;

    @Column(columnDefinition = "nvarchar(max)")
    private String missionFr;

    @Column(columnDefinition = "nvarchar(max)")
    private String missionEn;

    @Column(columnDefinition = "nvarchar(max)")
    private String missionAr;

    /** Étapes de la trajectoire (page À propos), une par ligne. */
    @Column(length = 1000)
    private String journeyFr;

    @Column(length = 1000)
    private String journeyEn;

    @Column(length = 1000)
    private String journeyAr;
}
