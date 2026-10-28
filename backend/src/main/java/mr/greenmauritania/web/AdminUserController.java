package mr.greenmauritania.web;

import mr.greenmauritania.admin.AdminUser;
import mr.greenmauritania.admin.AdminUserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.time.Instant;
import java.util.List;

/** Gestion des comptes administrateurs depuis le back-office. */
@RestController
@RequestMapping("/api/admin/admin-users")
public class AdminUserController {

    private final AdminUserRepository repository;
    private final PasswordEncoder encoder;
    private final String primaryAdmin;
    private final String primaryPassword;

    AdminUserController(AdminUserRepository repository, PasswordEncoder encoder,
                        @Value("${app.admin.username}") String primaryAdmin,
                        @Value("${app.admin.password}") String primaryPassword) {
        this.repository = repository;
        this.encoder = encoder;
        this.primaryAdmin = primaryAdmin;
        this.primaryPassword = primaryPassword;
    }

    record AdminUserView(Long id, String username, Instant createdAt) {}
    record CreateRequest(String username, String password) {}
    record ChangePasswordRequest(String currentPassword, String newPassword) {}

    @GetMapping
    public List<AdminUserView> list() {
        return repository.findAll(Sort.by("username")).stream()
                .map(u -> new AdminUserView(u.getId(), u.getUsername(), u.getCreatedAt()))
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AdminUserView create(@RequestBody CreateRequest req) {
        if (req.username() == null || req.username().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nom d'utilisateur requis");
        }
        if (req.password() == null || req.password().length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mot de passe trop court (8 caractères minimum)");
        }
        if (req.username().equals(primaryAdmin) || repository.existsByUsername(req.username())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce nom d'utilisateur existe déjà");
        }
        AdminUser user = new AdminUser();
        user.setUsername(req.username());
        user.setPasswordHash(encoder.encode(req.password()));
        AdminUser saved = repository.save(user);
        return new AdminUserView(saved.getId(), saved.getUsername(), saved.getCreatedAt());
    }

    /** Changement du mot de passe du compte connecté. */
    @PutMapping("/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@RequestBody ChangePasswordRequest req, Principal principal) {
        if (req.newPassword() == null || req.newPassword().length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nouveau mot de passe trop court (8 caractères minimum)");
        }

        String username = principal.getName();
        var dbUser = repository.findByUsername(username);

        if (dbUser.isPresent()) {
            // Compte stocké en base : vérifier le mot de passe actuel contre le hash
            if (!encoder.matches(req.currentPassword(), dbUser.get().getPasswordHash())) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Mot de passe actuel incorrect");
            }
            dbUser.get().setPasswordHash(encoder.encode(req.newPassword()));
            repository.save(dbUser.get());

        } else if (username.equals(primaryAdmin)) {
            // Admin principal (pas encore en base) : vérifier contre le mot de passe des propriétés
            if (!primaryPassword.equals(req.currentPassword())) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Mot de passe actuel incorrect");
            }
            // Sauvegarder le nouveau mot de passe en base pour les prochaines connexions
            AdminUser newEntry = new AdminUser();
            newEntry.setUsername(username);
            newEntry.setPasswordHash(encoder.encode(req.newPassword()));
            repository.save(newEntry);

        } else {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        AdminUser user = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (user.getUsername().equals(primaryAdmin)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Impossible de supprimer l'administrateur principal");
        }
        repository.deleteById(id);
    }
}