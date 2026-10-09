package mr.greenmauritania.registration;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/**
 * Une inscription ou candidature (délégué, speaker, partenaire, sponsor, exposant).
 * Les champs propres à chaque type sont optionnels.
 */
@Entity
@Getter
@Setter
@Table(indexes = {
        @Index(columnList = "type"),
        @Index(columnList = "status")
})
public class Registration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RegistrationType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RegistrationStatus status = RegistrationStatus.NEW;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false)
    private String email;

    private String phone;
    private String organization;
    private String jobTitle;
    private String country;

    /** fr ou en : langue des emails envoyés au participant. */
    private String language;

    /** Speaker : domaine d'expertise. Exposant : secteur du projet. */
    private String sector;

    /** Speaker : sujet proposé. Exposant : nom du projet. */
    private String topic;

    /** Sponsor : package souhaité. */
    private String sponsorPackage;

    /** Biographie (speaker), proposition (partenaire), présentation du projet (exposant)... */
    @Column(columnDefinition = "nvarchar(max)")
    private String message;

    /** Note interne de l'équipe, jamais visible du public. */
    @Column(columnDefinition = "nvarchar(max)")
    private String adminNote;

    private int editionYear;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
}
