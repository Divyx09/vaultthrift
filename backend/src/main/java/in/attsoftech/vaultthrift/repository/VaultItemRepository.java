package in.attsoftech.vaultthrift.repository;

import in.attsoftech.vaultthrift.model.VaultItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface VaultItemRepository extends MongoRepository<VaultItem, String> {
    Optional<VaultItem> findBySlug(String slug);
}
