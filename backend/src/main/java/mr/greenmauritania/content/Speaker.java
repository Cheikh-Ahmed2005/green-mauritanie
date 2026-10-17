package mr.greenmauritania.content;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class Speaker implements Ordered {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String fullName;

    /** Fonction, ex. « Ministre de l'Énergie » / "Minister of Energy". */
    private String jobTitleFr;
    private String jobTitleEn;
    private String jobTitleAr;

    private String organization;

    @Column(columnDefinition = "nvarchar(max)")
    private String bioFr;

    @Column(columnDefinition = "nvarchar(max)")
    private String bioEn;

    @Column(columnDefinition = "nvarchar(max)")
    private String bioAr;

    private String photoUrl;

    private String country;

    private int editionYear;

    /** Mis en avant sur la page d'accueil. */
    private boolean featured;

    private int displayOrder;
}
