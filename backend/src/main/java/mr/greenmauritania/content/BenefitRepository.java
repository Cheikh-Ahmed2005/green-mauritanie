package mr.greenmauritania.content;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BenefitRepository extends JpaRepository<Benefit, Long> {

    List<Benefit> findAllByOrderByDisplayOrderAsc();
}
