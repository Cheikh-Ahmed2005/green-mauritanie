package mr.greenmauritania.content;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SpeakerRepository extends JpaRepository<Speaker, Long> {

    List<Speaker> findByEditionYearOrderByDisplayOrderAsc(int editionYear);

    List<Speaker> findByFeaturedTrueOrderByDisplayOrderAsc();
}
