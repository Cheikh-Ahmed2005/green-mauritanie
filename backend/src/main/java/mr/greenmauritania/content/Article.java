package mr.greenmauritania.content;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Getter
@Setter
public class Article {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String titleFr;
    private String titleEn;
    private String titleAr;

    @Column(length = 1000)
    private String summaryFr;

    @Column(length = 1000)
    private String summaryEn;

    @Column(length = 1000)
    private String summaryAr;

    @Column(columnDefinition = "text")
    private String contentFr;

    @Column(columnDefinition = "text")
    private String contentEn;

    @Column(columnDefinition = "text")
    private String contentAr;

    private String imageUrl;

    /** Actualité, Communiqué, Interview... */
    private String category;

    private LocalDate publishedAt;

    private boolean published;
}
