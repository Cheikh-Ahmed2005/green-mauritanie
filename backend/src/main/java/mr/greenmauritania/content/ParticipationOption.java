package mr.greenmauritania.content;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import mr.greenmauritania.registration.RegistrationType;

/**
 * Une façon de participer (carte de l'accueil + choix du formulaire).
 * Les 5 types sont fixes ; l'équipe modifie les textes et peut fermer un type.
 */
@Entity
@Getter
@Setter
public class ParticipationOption implements Ordered {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(unique = true, updatable = false)
    private RegistrationType type;

    @NotBlank
    private String titleFr;
    private String titleEn;
    private String titleAr;

    @Column(length = 1000)
    private String textFr;

    @Column(length = 1000)
    private String textEn;

    @Column(length = 1000)
    private String textAr;

    /** Texte du lien, ex. « S'inscrire ». */
    private String ctaFr;
    private String ctaEn;
    private String ctaAr;

    /** Décoché : la carte disparaît et le formulaire refuse ce type. */
    private boolean available = true;

    private int displayOrder;
}
