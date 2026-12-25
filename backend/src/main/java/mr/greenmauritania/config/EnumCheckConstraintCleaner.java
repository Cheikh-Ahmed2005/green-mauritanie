package mr.greenmauritania.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Sous PostgreSQL, Hibernate ne crée pas de contrainte CHECK sur les colonnes d'énumération
 * (contrairement à SQL Server). Ce composant est conservé à titre de no-op.
 */
@Slf4j
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
@RequiredArgsConstructor
public class EnumCheckConstraintCleaner implements ApplicationRunner {

    private final JdbcTemplate jdbc;

    @Override
    public void run(ApplicationArguments args) {
        // Rien à faire sous PostgreSQL : pas de contraintes CHECK auto-générées sur les enums.
    }
}
