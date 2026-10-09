package mr.greenmauritania.content;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

/** Bloc « Pourquoi participer » de l'accueil. */
@Entity
@Getter
@Setter
public class Benefit implements Ordered {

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

    private int displayOrder;
}
