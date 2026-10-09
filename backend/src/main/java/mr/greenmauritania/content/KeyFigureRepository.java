package mr.greenmauritania.content;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface KeyFigureRepository extends JpaRepository<KeyFigure, Long> {

    List<KeyFigure> findAllByOrderByDisplayOrderAsc();
}
