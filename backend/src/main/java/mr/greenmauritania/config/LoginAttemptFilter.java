package mr.greenmauritania.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Limite les essais de mot de passe sur l'administration : après 10 échecs depuis une même IP,
 * l'accès est refusé (429) pendant 5 minutes, puis se rouvre seul. Une connexion réussie remet le compteur à zéro.
 */
@Slf4j
public class LoginAttemptFilter extends OncePerRequestFilter {

    private static final int MAX_ECHECS = 10;
    private static final Duration BLOCAGE = Duration.ofMinutes(5);

    private record Echecs(int nombre, Instant dernier) {
    }

    private final Map<String, Echecs> echecs = new ConcurrentHashMap<>();

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/admin/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String ip = clientIp(request);
        Instant maintenant = Instant.now();
        Echecs actuels = echecs.get(ip);
        if (actuels != null && actuels.nombre() >= MAX_ECHECS && actuels.dernier().plus(BLOCAGE).isAfter(maintenant)) {
            response.sendError(429, "Trop de tentatives, réessayez dans quelques minutes");
            return;
        }

        chain.doFilter(request, response);

        if (request.getHeader("Authorization") == null) {
            return;
        }
        if (response.getStatus() == HttpServletResponse.SC_UNAUTHORIZED) {
            Echecs apres = echecs.merge(ip, new Echecs(1, maintenant), (ancien, nouveau) ->
                    ancien.dernier().plus(BLOCAGE).isBefore(maintenant) ? nouveau : new Echecs(ancien.nombre() + 1, maintenant));
            if (apres.nombre() == MAX_ECHECS) {
                log.warn("Administration bloquée 5 minutes pour {} après {} mots de passe incorrects", ip, MAX_ECHECS);
            }
            if (echecs.size() > 10_000) {
                echecs.values().removeIf(e -> e.dernier().plus(BLOCAGE).isBefore(maintenant));
            }
        } else if (response.getStatus() < 400) {
            echecs.remove(ip);
        }
    }

    /** Derrière nginx, l'IP du visiteur est dans X-Real-IP (nginx la lit lui-même dans CF-Connecting-IP). */
    private static String clientIp(HttpServletRequest request) {
        String ip = request.getRemoteAddr();
        String reelle = request.getHeader("X-Real-IP");
        boolean viaNginx = "127.0.0.1".equals(ip) || "0:0:0:0:0:0:0:1".equals(ip);
        return viaNginx && reelle != null && !reelle.isBlank() ? reelle : ip;
    }
}
