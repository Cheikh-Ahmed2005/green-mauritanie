package mr.greenmauritania.registration;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import mr.greenmauritania.content.ForumSettings;
import mr.greenmauritania.content.ForumSettingsRepository;
import mr.greenmauritania.content.ParticipationOptionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.Year;

@Slf4j
@Service
@RequiredArgsConstructor
public class RegistrationService {

    private final RegistrationRepository repository;
    private final ForumSettingsRepository settings;
    private final ParticipationOptionRepository options;
    private final ObjectProvider<JavaMailSender> mailSender;

    @Value("${app.mail.from}")
    private String mailFrom;

    @Value("${app.mail.team}")
    private String teamEmail;

    public Registration register(RegistrationRequest request) {
        boolean closed = options.findByType(request.type()).map(o -> !o.isAvailable()).orElse(false);
        if (closed) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce type de participation est actuellement fermé.");
        }
        Registration r = new Registration();
        r.setType(request.type());
        r.setFirstName(request.firstName().trim());
        r.setLastName(request.lastName().trim());
        r.setEmail(request.email().trim().toLowerCase());
        r.setPhone(request.phone());
        r.setOrganization(request.organization());
        r.setJobTitle(request.jobTitle());
        r.setCountry(request.country());
        r.setLanguage(request.language() == null ? "fr" : request.language());
        r.setSector(request.sector());
        r.setTopic(request.topic());
        r.setSponsorPackage(request.sponsorPackage());
        r.setMessage(request.message());
        r.setEditionYear(settings.findById(ForumSettings.SINGLETON_ID)
                .map(ForumSettings::getEditionYear)
                .orElse(Year.now().getValue()));
        Registration saved = repository.save(r);

        sendConfirmation(saved);
        notifyTeam(saved);
        return saved;
    }

    private void sendConfirmation(Registration r) {
        boolean en = "en".equals(r.getLanguage());
        String subject = en
                ? "Green Mauritania Forum – we have received your request"
                : "Forum Green Mauritania – nous avons bien reçu votre demande";
        String body = en
                ? "Dear " + r.getFirstName() + ",\n\nThank you for your interest in the Green Mauritania Forum. "
                  + "Your request has been received and our team will get back to you shortly.\n\nThe Green Mauritania team"
                : "Bonjour " + r.getFirstName() + ",\n\nMerci pour votre intérêt pour le Forum Green Mauritania. "
                  + "Votre demande a bien été enregistrée et notre équipe reviendra vers vous rapidement.\n\nL'équipe Green Mauritania";
        send(r.getEmail(), subject, body);
    }

    private void notifyTeam(Registration r) {
        if (teamEmail == null || teamEmail.isBlank()) {
            return;
        }
        send(teamEmail,
                "[Green Mauritania] Nouvelle demande : " + r.getType(),
                r.getFirstName() + " " + r.getLastName() + " (" + r.getEmail() + ")\n"
                + "Organisation : " + r.getOrganization() + "\nPays : " + r.getCountry()
                + "\n\nÀ traiter dans /admin.");
    }

    /** N'empêche jamais l'inscription : un échec d'email est seulement journalisé. */
    private void send(String to, String subject, String body) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            log.info("Email non envoyé (SMTP non configuré) : {} -> {}", subject, to);
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(mailFrom);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            sender.send(message);
        } catch (Exception e) {
            log.warn("Échec d'envoi d'email à {} : {}", to, e.getMessage());
        }
    }
}
