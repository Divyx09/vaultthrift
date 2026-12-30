package in.attsoftech.vaultthrift.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Configuration
public class CorsConfig implements WebMvcConfigurer {
    private final AppProperties props;
    public CorsConfig(AppProperties props) { this.props = props; }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        List<String> patterns = new ArrayList<>();
        Arrays.stream(props.getCorsOrigin().split(",")).map(String::trim).filter(s -> !s.isEmpty()).forEach(patterns::add);
        patterns.add("https://*.vercel.app");
        registry.addMapping("/api/**")
                .allowedOriginPatterns(patterns.toArray(new String[0]))
                .allowedMethods("GET", "POST", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .exposedHeaders("x-session-id")
                .allowCredentials(true);
    }
}
