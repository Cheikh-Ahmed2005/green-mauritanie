package mr.greenmauritania.registration;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    List<Registration> findByType(RegistrationType type, Sort sort);

    long countByStatus(RegistrationStatus status);

    @Query("select r.type, count(r) from Registration r group by r.type")
    List<Object[]> countByType();

    @Query("select r.country, count(r) from Registration r where r.country is not null and r.country <> '' group by r.country order by count(r) desc")
    List<Object[]> countByCountry();
}
