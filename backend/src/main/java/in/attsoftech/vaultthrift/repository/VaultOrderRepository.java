package in.attsoftech.vaultthrift.repository;

import in.attsoftech.vaultthrift.model.VaultOrder;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface VaultOrderRepository extends MongoRepository<VaultOrder, String> {
    Optional<VaultOrder> findByOrderNumberAndCustomerEmail(String orderNumber, String email);
    List<VaultOrder> findAllByOrderByCreatedAtDesc();
}
