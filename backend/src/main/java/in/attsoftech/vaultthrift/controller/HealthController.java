package in.attsoftech.vaultthrift.controller;

import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {
    private final MongoTemplate mongo;
    public HealthController(MongoTemplate mongo) { this.mongo = mongo; }

    @GetMapping
    public Map<String, Object> health() {
        mongo.getDb().runCommand(new Document("ping", 1));
        return Map.of("status", "ok", "service", "vaultthrift-api", "database", mongo.getDb().getName(), "serverTime", Instant.now().toString());
    }
}
