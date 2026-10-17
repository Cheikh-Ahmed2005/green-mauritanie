package mr.greenmauritania.content;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/** Chiffre clé affiché sur l'accueil, ex. « 500+ Participants ». */
@Entity
@Getter
@Setter
public class KeyFigure implements Ordered {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String figure;

    @NotBlank
    private String labelFr;
    private String labelEn;
    private String labelAr;

    private int displayOrder;
}
