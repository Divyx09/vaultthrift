package in.attsoftech.vaultthrift.controller;

import in.attsoftech.vaultthrift.config.ApiException;
import in.attsoftech.vaultthrift.model.VaultItem;
import in.attsoftech.vaultthrift.model.VaultOrder;
import in.attsoftech.vaultthrift.repository.VaultItemRepository;
import in.attsoftech.vaultthrift.repository.VaultOrderRepository;
import in.attsoftech.vaultthrift.service.AuthService;
import in.attsoftech.vaultthrift.service.VaultLockService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AuthService auth;
    private final VaultItemRepository items;
    private final VaultOrderRepository orders;
    private final VaultLockService locks;

    public AdminController(AuthService auth, VaultItemRepository items, VaultOrderRepository orders, VaultLockService locks) {
        this.auth = auth; this.items = items; this.orders = orders; this.locks = locks;
    }

    public record LoginReq(@NotBlank String password) {}
    public record ResetReq(@NotBlank String status) {}

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody LoginReq req) {
        return Map.of("token", auth.login(req.password()));
    }

    @GetMapping("/overview")
    public Map<String, Object> overview(@RequestHeader(value = "Authorization", required = false) String h) {
        auth.requireAdmin(h);
        locks.releaseExpiredLocks();
        List<VaultItem> allItems = items.findAll();
        List<VaultOrder> allOrders = orders.findAllByOrderByCreatedAtDesc();
        int rev = allOrders.stream().mapToInt(VaultOrder::getTotalInr).sum();
        long sold = allItems.stream().filter(i -> "SOLD".equals(i.getStatus())).count();
        long locked = allItems.stream().filter(i -> "LOCKED".equals(i.getStatus())).count();
        return Map.of(
                "metrics", Map.of("revenue", rev, "orders", allOrders.size(), "sold", sold, "locked", locked, "totalLots", allItems.size()),
                "items", allItems.stream().map(i -> locks.toDto(i, null)).toList(),
                "orders", allOrders
        );
    }

    @PatchMapping("/vault/{id}/status")
    public Map<String, Object> resetStatus(
            @RequestHeader(value = "Authorization", required = false) String h,
            @PathVariable String id,
            @Valid @RequestBody ResetReq req
    ) {
        auth.requireAdmin(h);
        VaultItem item = items.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Lot not found."));
        item.setStatus(req.status());
        if ("AVAILABLE".equals(req.status())) {
            item.setLockedBySessionId(null);
            item.setLockExpiresAt(null);
        }
        return Map.of("item", locks.toDto(items.save(item), null));
    }
}
