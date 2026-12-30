package in.attsoftech.vaultthrift.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AppProperties {
    @Value("${app.cors-origin}") private String corsOrigin;
    @Value("${app.admin-password:}") private String adminPassword;
    @Value("${app.jwt-secret:}") private String jwtSecret;
    @Value("${app.lock-minutes:10}") private int lockMinutes;
    @Value("${app.shipping-inr:199}") private int shippingInr;
    @Value("${app.free-shipping-threshold-inr:4999}") private int freeShippingThresholdInr;

    public String getCorsOrigin() { return corsOrigin; }
    public String getAdminPassword() { return adminPassword; }
    public String getJwtSecret() { return jwtSecret; }
    public int getLockMinutes() { return lockMinutes; }
    public int getShippingInr() { return shippingInr; }
    public int getFreeShippingThresholdInr() { return freeShippingThresholdInr; }
}
