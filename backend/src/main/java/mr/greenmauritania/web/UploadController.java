package mr.greenmauritania.web;

import mr.greenmauritania.upload.FileStorageService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.util.Map;
import java.util.Set;

/** Envoi d'images, de vidéos et de documents (photos, logos, vidéo d'accueil, PDF). */
@RestController
@RequestMapping("/api/admin/uploads")
public class UploadController {

    // Pas de SVG : il peut contenir du JavaScript.
    private static final Set<String> ALLOWED = Set.of("jpg", "jpeg", "png", "webp", "pdf", "mp4", "webm");

    private final FileStorageService storage;

    public UploadController(FileStorageService storage) {
        this.storage = storage;
    }

    @PostMapping
    public Map<String, String> upload(@RequestParam MultipartFile file) throws IOException {
        String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        String ext = name.contains(".") ? name.substring(name.lastIndexOf('.') + 1).toLowerCase() : "";
        if (!ALLOWED.contains(ext)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Type de fichier non autorisé");
        }
        return Map.of("url", storage.store(file, ext));
    }
}
