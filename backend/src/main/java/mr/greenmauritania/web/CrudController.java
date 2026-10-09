package mr.greenmauritania.web;

import jakarta.validation.Valid;
import mr.greenmauritania.content.Ordered;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.function.BiConsumer;

/** CRUD générique du back-office : liste, création, modification, suppression, réordonnancement. */
public abstract class CrudController<T> {

    private final JpaRepository<T, Long> repository;
    private final BiConsumer<T, Long> idSetter;
    private final Sort sort;

    protected CrudController(JpaRepository<T, Long> repository, BiConsumer<T, Long> idSetter, Sort sort) {
        this.repository = repository;
        this.idSetter = idSetter;
        this.sort = sort;
    }

    @GetMapping
    public List<T> list() {
        return repository.findAll(sort);
    }

    @GetMapping("/{id}")
    public T get(@PathVariable Long id) {
        return repository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public T create(@Valid @RequestBody T entity) {
        idSetter.accept(entity, null);
        if (entity instanceof Ordered ordered) {
            // Un nouvel élément se place à la fin de la liste.
            ordered.setDisplayOrder((int) repository.count() + 1);
        }
        return repository.save(entity);
    }

    @PutMapping("/{id}")
    public T update(@PathVariable Long id, @Valid @RequestBody T entity) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        idSetter.accept(entity, id);
        return repository.save(entity);
    }

    /** Nouvel ordre d'affichage après un glisser-déposer : la liste des identifiants dans l'ordre voulu. */
    @PutMapping("/order")
    @Transactional
    public void reorder(@RequestBody List<Long> ids) {
        for (int i = 0; i < ids.size(); i++) {
            int position = i + 1;
            repository.findById(ids.get(i)).ifPresent(entity -> {
                if (entity instanceof Ordered ordered) {
                    ordered.setDisplayOrder(position);
                }
            });
        }
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        repository.deleteById(id);
    }
}
