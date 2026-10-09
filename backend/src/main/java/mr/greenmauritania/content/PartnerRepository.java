package mr.greenmauritania.content;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PartnerRepository extends JpaRepository<Partner, Long> {

    List<Partner> findByEditionYearOrderByDisplayOrderAsc(int editionYear);
}
