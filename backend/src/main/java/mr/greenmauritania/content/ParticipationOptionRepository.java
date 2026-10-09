package mr.greenmauritania.content;

import org.springframework.data.jpa.repository.JpaRepository;

import mr.greenmauritania.registration.RegistrationType;

import java.util.List;
import java.util.Optional;

public interface ParticipationOptionRepository extends JpaRepository<ParticipationOption, Long> {

    List<ParticipationOption> findAllByOrderByDisplayOrderAsc();

    Optional<ParticipationOption> findByType(RegistrationType type);
}
