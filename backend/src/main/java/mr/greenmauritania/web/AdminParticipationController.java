package mr.greenmauritania.web;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import mr.greenmauritania.content.ParticipationOption;
import mr.greenmauritania.content.ParticipationOptionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/** Les 5 façons de participer : fixes (ni ajout ni suppression), seuls les textes et l'ouverture changent. */
@RestController
@RequestMapping("/api/admin/participation-options")
@RequiredArgsConstructor
public class AdminParticipationController {

    private final ParticipationOptionRepository repository;

    @GetMapping
    public List<ParticipationOption> list() {
        return repository.findAllByOrderByDisplayOrderAsc();
    }

    @PutMapping("/{id}")
    @Transactional
    public ParticipationOption update(@PathVariable Long id, @Valid @RequestBody ParticipationOption changes) {
        ParticipationOption option = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        option.setTitleFr(changes.getTitleFr());
        option.setTitleEn(changes.getTitleEn());
        option.setTitleAr(changes.getTitleAr());
        option.setTextFr(changes.getTextFr());
        option.setTextEn(changes.getTextEn());
        option.setTextAr(changes.getTextAr());
        option.setCtaFr(changes.getCtaFr());
        option.setCtaEn(changes.getCtaEn());
        option.setCtaAr(changes.getCtaAr());
        option.setAvailable(changes.isAvailable());
        return option;
    }

    @PutMapping("/order")
    @Transactional
    public void reorder(@RequestBody List<Long> ids) {
        for (int i = 0; i < ids.size(); i++) {
            int position = i + 1;
            repository.findById(ids.get(i)).ifPresent(o -> o.setDisplayOrder(position));
        }
    }
}
