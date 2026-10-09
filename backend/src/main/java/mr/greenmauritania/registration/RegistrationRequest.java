package mr.greenmauritania.registration;

import jakarta.validation.constraints.*;

/** Ce que les formulaires publics « Participer » et « Contact » envoient. */
public record RegistrationRequest(
        @NotNull RegistrationType type,
        @NotBlank @Size(max = 100) String firstName,
        @NotBlank @Size(max = 100) String lastName,
        @NotBlank @Email @Size(max = 200) String email,
        @Size(max = 50) String phone,
        @Size(max = 200) String organization,
        @Size(max = 200) String jobTitle,
        @Size(max = 100) String country,
        @Pattern(regexp = "fr|en|ar") String language,
        @Size(max = 200) String sector,
        @Size(max = 300) String topic,
        @Size(max = 100) String sponsorPackage,
        @Size(max = 5000) String message,
        @AssertTrue boolean consent
) {
}
