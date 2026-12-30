package in.attsoftech.vaultthrift.service;

import in.attsoftech.vaultthrift.config.ApiException;
import in.attsoftech.vaultthrift.config.AppProperties;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

@Service
public class AuthService {
    private final AppProperties props;
    public AuthService(AppProperties props) { this.props = props; }

    public boolean isConfigured() { return !props.getAdminPassword().isBlank() && props.getJwtSecret().length() >= 32; }
    private SecretKey key() { return Keys.hmacShaKeyFor(props.getJwtSecret().getBytes(StandardCharsets.UTF_8)); }

    public String login(String password) {
        if (!isConfigured()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "ADMIN_AUTH_NOT_CONFIGURED", "Set ADMIN_PASSWORD and 32+ char JWT_SECRET.");
        if (!MessageDigest.isEqual(props.getAdminPassword().getBytes(StandardCharsets.UTF_8), (password == null ? "" : password).getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Incorrect vault password.");
        }
        Instant now = Instant.now();
        return Jwts.builder().subject("vault-admin").claim("role", "admin").issuedAt(Date.from(now))
                .expiration(Date.from(now.plus(12, ChronoUnit.HOURS))).signWith(key()).compact();
    }

    public void requireAdmin(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) throw new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Missing token.");
        try { Jwts.parser().verifyWith(key()).build().parseSignedClaims(authHeader.substring(7)); }
        catch (Exception ex) { throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_TOKEN", "Invalid token."); }
    }
}
