package mr.greenmauritania.web;

import lombok.RequiredArgsConstructor;
import mr.greenmauritania.content.ForumSettings;
import mr.greenmauritania.content.ForumSettingsRepository;
import org.springframework.web.bind.annotation.*;

/** Paramètres généraux du forum (une seule fiche). */
@RestController
@RequestMapping("/api/admin/settings")
@RequiredArgsConstructor
public class AdminSettingsController {

    private final ForumSettingsRepository repository;

    @GetMapping
    public ForumSettings get() {
        return repository.findById(ForumSettings.SINGLETON_ID).orElseGet(ForumSettings::new);
    }

    @PutMapping
    public ForumSettings update(@RequestBody ForumSettings settings) {
        settings.setId(ForumSettings.SINGLETON_ID);
        return repository.save(settings);
    }
}
