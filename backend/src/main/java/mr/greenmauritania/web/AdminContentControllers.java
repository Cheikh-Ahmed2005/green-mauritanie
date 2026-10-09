package mr.greenmauritania.web;

import mr.greenmauritania.content.*;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Gestion des contenus du site depuis /admin. */
final class AdminContentControllers {

    private static final Sort BY_EDITION = Sort.by(Sort.Order.desc("editionYear"), Sort.Order.asc("displayOrder"));

    private static final Sort BY_ORDER = Sort.by("displayOrder");

    private AdminContentControllers() {
    }

    @RestController
    @RequestMapping("/api/admin/key-figures")
    static class KeyFigures extends CrudController<KeyFigure> {
        KeyFigures(KeyFigureRepository repository) {
            super(repository, KeyFigure::setId, BY_ORDER);
        }
    }

    @RestController
    @RequestMapping("/api/admin/themes")
    static class Themes extends CrudController<Theme> {
        Themes(ThemeRepository repository) {
            super(repository, Theme::setId, BY_ORDER);
        }
    }

    @RestController
    @RequestMapping("/api/admin/benefits")
    static class Benefits extends CrudController<Benefit> {
        Benefits(BenefitRepository repository) {
            super(repository, Benefit::setId, BY_ORDER);
        }
    }

    @RestController
    @RequestMapping("/api/admin/sponsor-packages")
    static class SponsorPackages extends CrudController<SponsorPackage> {
        SponsorPackages(SponsorPackageRepository repository) {
            super(repository, SponsorPackage::setId, BY_ORDER);
        }
    }

    @RestController
    @RequestMapping("/api/admin/speakers")
    static class Speakers extends CrudController<Speaker> {
        Speakers(SpeakerRepository repository) {
            super(repository, Speaker::setId, BY_EDITION);
        }
    }

    @RestController
    @RequestMapping("/api/admin/partners")
    static class Partners extends CrudController<Partner> {
        Partners(PartnerRepository repository) {
            super(repository, Partner::setId, BY_EDITION);
        }
    }

    @RestController
    @RequestMapping("/api/admin/articles")
    static class Articles extends CrudController<Article> {
        Articles(ArticleRepository repository) {
            super(repository, Article::setId, Sort.by(Sort.Direction.DESC, "publishedAt"));
        }
    }

    @RestController
    @RequestMapping("/api/admin/photos")
    static class Photos extends CrudController<Photo> {
        Photos(PhotoRepository repository) {
            super(repository, Photo::setId, BY_EDITION);
        }
    }
}
