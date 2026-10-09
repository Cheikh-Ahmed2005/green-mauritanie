package mr.greenmauritania.content;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ArticleRepository extends JpaRepository<Article, Long> {

    List<Article> findByPublishedTrueOrderByPublishedAtDesc(Limit limit);

    Optional<Article> findByIdAndPublishedTrue(Long id);
}
