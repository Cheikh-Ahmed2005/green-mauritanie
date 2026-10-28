package mr.greenmauritania.content;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/** Package de sponsoring (Platinum, Gold...) présenté sur la page Partenaires et proposé dans le formulaire. */
@Entity
@Getter
@Setter
public class SponsorPackage implements Ordered {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String name;

    /** Montant affiché tel quel, ex. « 50 000 € » ou « Sur demande ». */
    private String price;

    /** Avantages, un par ligne. */
    @Column(columnDefinition = "nvarchar(max)")
    private String benefitsFr;

    @Column(columnDefinition = "nvarchar(max)")
    private String benefitsEn;

    @Column(columnDefinition = "nvarchar(max)")
    private String benefitsAr;

    /** URL du logo du sponsor. */
    private String logoUrl;

    /** Mis en avant visuellement. */
    private boolean highlighted;

    private int displayOrder;
}