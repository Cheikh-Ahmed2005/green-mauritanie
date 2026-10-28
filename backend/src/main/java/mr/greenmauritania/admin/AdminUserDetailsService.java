package mr.greenmauritania.admin;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Charge les comptes administrateurs : d'abord depuis la base de données,
 * puis fallback sur l'administrateur principal défini dans les propriétés.
 */
@Service
public class AdminUserDetailsService implements UserDetailsService {

    private final AdminUserRepository repository;
    private final PasswordEncoder encoder;
    private final String primaryUsername;
    private final String primaryPassword;

    public AdminUserDetailsService(AdminUserRepository repository,
                                   PasswordEncoder encoder,
                                   @Value("${app.admin.username}") String primaryUsername,
                                   @Value("${app.admin.password}") String primaryPassword) {
        this.repository = repository;
        this.encoder = encoder;
        this.primaryUsername = primaryUsername;
        this.primaryPassword = primaryPassword;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        // 1. Comptes créés via le back-office (stockés en base)
        return repository.findByUsername(username)
                .map(u -> (UserDetails) User.withUsername(u.getUsername())
                        .password(u.getPasswordHash())
                        .roles("ADMIN")
                        .build())
                // 2. Fallback sur l'admin principal des propriétés (toujours disponible)
                .orElseGet(() -> {
                    if (primaryUsername.equals(username)) {
                        return User.withUsername(primaryUsername)
                                .password(encoder.encode(primaryPassword))
                                .roles("ADMIN")
                                .build();
                    }
                    throw new UsernameNotFoundException("Compte introuvable : " + username);
                });
    }
}