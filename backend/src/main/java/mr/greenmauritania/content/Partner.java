package mr.greenmauritania.content;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class Partner implements Ordered {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String name;

    @NotNull
    @Convert(converter = PartnerTypeConverter.class)
    private PartnerType type;

    /** Niveau de sponsoring, ex. Platinum, Gold, Silver (vide pour un partenaire). */
    private String tier;

    private String logoUrl;

    private String website;

    private int editionYear;

    private int displayOrder;
}
