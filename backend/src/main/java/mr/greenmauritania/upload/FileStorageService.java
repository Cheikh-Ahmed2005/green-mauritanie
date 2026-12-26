package mr.greenmauritania.upload;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Stockage des fichiers uploadés.
 *
 * <p>Si {@code CLOUDINARY_CLOUD_NAME} est défini dans l'environnement, les fichiers
 * sont envoyés vers Cloudinary (dossier {@code green-mauritania}) et l'URL sécurisée
 * Cloudinary est retournée. Sinon, les fichiers sont écrits sur le disque local et
 * l'URL relative {@code /uploads/…} est retournée (comportement de développement).
 *
 * <p>Limites du plan Cloudinary gratuit appliquées avant l'envoi :
 * <ul>
 *   <li>Images / PDF : 10 Mo maximum</li>
 *   <li>Vidéos : 100 Mo maximum</li>
 * </ul>
 */
@Service
public class FileStorageService {

    private static final long MAX_IMAGE_BYTES = 10L * 1024 * 1024;   // 10 Mo
    private static final long MAX_VIDEO_BYTES = 100L * 1024 * 1024;  // 100 Mo
    private static final Set<String> VIDEO_EXTENSIONS = Set.of("mp4", "webm");

    private final boolean cloudinaryEnabled;
    private final Cloudinary cloudinary;
    private final Path localUploadDir;

    public FileStorageService(@Value("${app.upload-dir}") String uploadDir) throws IOException {
        this.localUploadDir = Files.createDirectories(Path.of(uploadDir).toAbsolutePath());

        String cloudName = System.getenv("CLOUDINARY_CLOUD_NAME");
        this.cloudinaryEnabled = cloudName != null && !cloudName.isBlank();

        if (cloudinaryEnabled) {
            this.cloudinary = new Cloudinary(ObjectUtils.asMap(
                    "cloud_name", cloudName,
                    "api_key",    System.getenv("CLOUDINARY_API_KEY"),
                    "api_secret", System.getenv("CLOUDINARY_API_SECRET"),
                    "secure",     true
            ));
        } else {
            this.cloudinary = null;
        }
    }

    /**
     * Stocke {@code file} et retourne son URL publique.
     *
     * @param file le fichier multipart reçu
     * @param ext  extension en minuscules (sans point), déjà validée par l'appelant
     * @return URL Cloudinary {@code https://…} si Cloudinary est activé,
     *         ou chemin relatif {@code /uploads/…} en mode local
     */
    public String store(MultipartFile file, String ext) throws IOException {
        validateSize(file, ext);

        if (cloudinaryEnabled) {
            @SuppressWarnings("unchecked")
            Map<String, Object> result = (Map<String, Object>) cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "resource_type", "auto",
                            "folder",        "green-mauritania",
                            "use_filename",  false
                    )
            );
            return (String) result.get("secure_url");
        }

        // Mode local (développement)
        String filename = UUID.randomUUID() + "." + ext;
        file.transferTo(localUploadDir.resolve(filename));
        return "/uploads/" + filename;
    }

    private void validateSize(MultipartFile file, String ext) {
        boolean isVideo = VIDEO_EXTENSIONS.contains(ext);
        long maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
        if (file.getSize() > maxBytes) {
            String limit = isVideo ? "100 Mo" : "10 Mo";
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE,
                    "Fichier trop volumineux : limite " + limit + " pour ce type de fichier");
        }
    }
}