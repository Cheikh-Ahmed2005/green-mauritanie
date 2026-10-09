package mr.greenmauritania.content;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/** Thématique du Forum (énergies renouvelables, eau...) affichée sur l'accueil. */
@Entity
@Getter
@Setter
public class Theme implements Ordered {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String titleFr;
    private String titleEn;

    @Column(length = 1000)
    private String textFr;

    @Column(length = 1000)
    private String textEn;

    /** Pictogramme : sun, hydrogen, water, leaf, recycle, mobility, wind, building, money, people. */
    private String icon;

    private int displayOrder;
}
