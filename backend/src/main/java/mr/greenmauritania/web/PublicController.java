package mr.greenmauritania.web;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import mr.greenmauritania.content.*;
import mr.greenmauritania.registration.RegistrationRequest;
import mr.greenmauritania.registration.RegistrationService;
import org.springframework.data.domain.Limit;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

/** API lue par le site public. Aucune authentification. */
@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final SpeakerRepository speakers;
    private final PartnerRepository partners;
    private final ArticleRepository articles;
    private final PhotoRepository photos;
    private final ForumSettingsRepository settings;
    private final KeyFigureRepository figures;
    private final ThemeRepository themes;
    private final BenefitRepository benefits;
    private final ParticipationOptionRepository options;
    private final SponsorPackageRepository packages;
    private final RegistrationService registrationService;

    public record SiteContent(ForumSettings settings, List<KeyFigure> figures, List<Theme> themes,
                              List<Benefit> benefits, List<ParticipationOption> participationOptions,
                              List<SponsorPackage> sponsorPackages) {
    }

    /** Contenu éditorial commun à toutes les pages (paramètres, chiffres, thématiques, blocs, packages). */
    @GetMapping("/site")
    public SiteContent site() {
        return new SiteContent(
                settings.findById(ForumSettings.SINGLETON_ID).orElseGet(ForumSettings::new),
                figures.findAllByOrderByDisplayOrderAsc(),
                themes.findAllByOrderByDisplayOrderAsc(),
                benefits.findAllByOrderByDisplayOrderAsc(),
                options.findAllByOrderByDisplayOrderAsc().stream().filter(ParticipationOption::isAvailable).toList(),
                packages.findAllByOrderByDisplayOrderAsc());
    }

    private int currentEdition() {
        return settings.findById(ForumSettings.SINGLETON_ID).map(ForumSettings::getEditionYear).orElse(0);
    }

    /** Sans année : les speakers mis en avant sur la page d'accueil. */
    @GetMapping("/speakers")
    public List<Speaker> speakers(@RequestParam(required = false) Integer year) {
        return year == null
                ? speakers.findByFeaturedTrueOrderByDisplayOrderAsc()
                : speakers.findByEditionYearOrderByDisplayOrderAsc(year);
    }

    /** Sans année : les partenaires de l'édition en cours. */
    @GetMapping("/partners")
    public List<Partner> partners(@RequestParam(required = false) Integer year) {
        return partners.findByEditionYearOrderByDisplayOrderAsc(year != null ? year : currentEdition());
    }

    @GetMapping("/articles")
    public List<Article> articles(@RequestParam(defaultValue = "12") int limit) {
        return articles.findByPublishedTrueOrderByPublishedAtDesc(Limit.of(Math.min(limit, 50)));
    }

    @GetMapping("/articles/{id}")
    public Article article(@PathVariable Long id) {
        return articles.findByIdAndPublishedTrue(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @GetMapping("/photos")
    public List<Photo> photos(@RequestParam int year) {
        return photos.findByEditionYearOrderByDisplayOrderAsc(year);
    }

    @PostMapping("/registrations")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> register(@Valid @RequestBody RegistrationRequest request) {
        return Map.of("id", registrationService.register(request).getId());
    }
}
