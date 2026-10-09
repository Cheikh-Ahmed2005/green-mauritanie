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
 * Hibernate crée, à la création d'une table, une contrainte CHECK figée sur les valeurs
 * des énumérations (types d'inscription, statuts...). Avec ddl-auto=update, elle n'est jamais
 * mise à jour : ajouter une valeur à une énumération ferait échouer les insertions.
 * Ces contraintes sont donc retirées au démarrage ; Java valide déjà les valeurs.
 */
@Slf4j
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
@RequiredArgsConstructor
public class EnumCheckConstraintCleaner implements ApplicationRunner {

    private final JdbcTemplate jdbc;

    @Override
    public void run(ApplicationArguments args) {
        jdbc.queryForList("SELECT OBJECT_NAME(parent_object_id) AS tbl, name FROM sys.check_constraints WHERE name LIKE 'CK[_][_]%'")
                .forEach(row -> {
                    String sql = "ALTER TABLE [" + row.get("tbl") + "] DROP CONSTRAINT [" + row.get("name") + "]";
                    jdbc.execute(sql);
                    log.info("Contrainte d'énumération retirée : {}", row.get("name"));
                });
    }
}
