package mr.greenmauritania.web;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/** Envoi d'images, de vidéos et de documents (photos, logos, vidéo d'accueil, PDF). Servis ensuite sous /uploads/. */
@RestController
@RequestMapping("/api/admin/uploads")
public class UploadController {

    // Pas de SVG : il peut contenir du JavaScript.
    private static final Set<String> ALLOWED = Set.of("jpg", "jpeg", "png", "webp", "pdf", "mp4", "webm");

    private final Path uploadDir;

    public UploadController(@Value("${app.upload-dir}") String uploadDir) throws IOException {
        this.uploadDir = Files.createDirectories(Path.of(uploadDir).toAbsolutePath());
    }

    @PostMapping
    public Map<String, String> upload(@RequestParam MultipartFile file) throws IOException {
        String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        String ext = name.contains(".") ? name.substring(name.lastIndexOf('.') + 1).toLowerCase() : "";
        if (!ALLOWED.contains(ext)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Type de fichier non autorisé");
        }
        String stored = UUID.randomUUID() + "." + ext;
        file.transferTo(uploadDir.resolve(stored));
        return Map.of("url", "/uploads/" + stored);
    }
}
