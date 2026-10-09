package mr.greenmauritania.web;

import lombok.RequiredArgsConstructor;
import mr.greenmauritania.registration.*;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

/** Suivi des inscriptions et candidatures depuis /admin. */
@RestController
@RequestMapping("/api/admin/registrations")
@RequiredArgsConstructor
public class AdminRegistrationController {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "createdAt");

    private final RegistrationRepository repository;

    @GetMapping
    public List<Registration> list(@RequestParam(required = false) RegistrationType type) {
        return type == null ? repository.findAll(NEWEST_FIRST) : repository.findByType(type, NEWEST_FIRST);
    }

    public record StatusUpdate(RegistrationStatus status, String adminNote) {
    }

    @PatchMapping("/{id}")
    @Transactional
    public Registration updateStatus(@PathVariable Long id, @RequestBody StatusUpdate update) {
        Registration r = repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (update.status() != null) {
            r.setStatus(update.status());
        }
        if (update.adminNote() != null) {
            r.setAdminNote(update.adminNote());
        }
        return r;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        repository.deleteById(id);
    }

    /** Chiffres du tableau de bord. */
    @GetMapping("/stats")
    public Map<String, Object> stats() {
        Map<String, Long> byType = new LinkedHashMap<>();
        repository.countByType().forEach(row -> byType.put(row[0].toString(), (Long) row[1]));
        Map<String, Long> byCountry = new LinkedHashMap<>();
        repository.countByCountry().forEach(row -> byCountry.put(String.valueOf(row[0]), (Long) row[1]));
        return Map.of("total", repository.count(), "newCount", repository.countByStatus(RegistrationStatus.NEW),
                "byType", byType, "byCountry", byCountry);
    }

    /** Export CSV (séparateur « ; » et BOM UTF-8 pour une ouverture directe dans Excel). */
    @GetMapping(value = "/export", produces = "text/csv")
    public ResponseEntity<byte[]> export(@RequestParam(required = false) RegistrationType type) {
        StringBuilder csv = new StringBuilder("\uFEFF");
        csv.append("Date;Type;Statut;Prénom;Nom;Email;Téléphone;Organisation;Fonction;Pays;Secteur;Sujet/Projet;Package;Message\n");
        for (Registration r : list(type)) {
            csv.append(String.join(";", Stream.of(
                    r.getCreatedAt(), r.getType(), r.getStatus(), r.getFirstName(), r.getLastName(), r.getEmail(),
                    r.getPhone(), r.getOrganization(), r.getJobTitle(), r.getCountry(), r.getSector(),
                    r.getTopic(), r.getSponsorPackage(), r.getMessage()
            ).map(AdminRegistrationController::csvCell).toList())).append('\n');
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"inscriptions.csv\"")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(csv.toString().getBytes(StandardCharsets.UTF_8));
    }

    private static String csvCell(Object value) {
        if (value == null) {
            return "";
        }
        String s = value.toString();
        // Empêche Excel d'interpréter une saisie du public comme une formule.
        if (!s.isEmpty() && "=+-@".indexOf(s.charAt(0)) >= 0) {
            s = "'" + s;
        }
        return "\"" + s.replace("\"", "\"\"") + "\"";
    }
}
