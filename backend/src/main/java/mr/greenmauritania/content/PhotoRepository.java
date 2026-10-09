package mr.greenmauritania.content;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PhotoRepository extends JpaRepository<Photo, Long> {

    List<Photo> findByEditionYearOrderByDisplayOrderAsc(int editionYear);
}
