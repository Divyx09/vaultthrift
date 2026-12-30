package in.attsoftech.vaultthrift.controller;

import in.attsoftech.vaultthrift.config.ApiException;
import in.attsoftech.vaultthrift.model.VaultItem;
import in.attsoftech.vaultthrift.model.VaultOrder;
import in.attsoftech.vaultthrift.repository.VaultItemRepository;
import in.attsoftech.vaultthrift.repository.VaultOrderRepository;
import in.attsoftech.vaultthrift.service.VaultLockService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class VaultController {
    private final VaultItemRepository items;
    private final VaultOrderRepository orders;
    private final VaultLockService lockService;

    public VaultController(VaultItemRepository items, VaultOrderRepository orders, VaultLockService lockService) {
        this.items = items;
        this.orders = orders;
        this.lockService = lockService;
    }

    private String session(String hdr, HttpServletResponse res) {
        String sid = lockService.resolveSessionId(hdr);
        res.setHeader("x-session-id", sid);
        return sid;
    }

    @GetMapping("/vault")
    public Map<String, Object> list(
            @RequestHeader(value = "x-session-id", required = false) String sidHdr,
            @RequestParam(required = false) String era,
            @RequestParam(required = false) String grade,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String q,
            @RequestParam(required = false, defaultValue = "newest") String sort,
            HttpServletResponse res
    ) {
        String sid = session(sidHdr, res);
        lockService.releaseExpiredLocks();
        List<VaultItem> all = new ArrayList<>(items.findAll());

        if (era != null && !era.isBlank() && !"All".equalsIgnoreCase(era)) all.removeIf(i -> !era.equalsIgnoreCase(i.getEra()));
        if (grade != null && !grade.isBlank() && !"All".equalsIgnoreCase(grade)) all.removeIf(i -> !grade.equalsIgnoreCase(i.getConditionGrade()));
        if (category != null && !category.isBlank() && !"All".equalsIgnoreCase(category)) all.removeIf(i -> !category.equalsIgnoreCase(i.getCategory()));
        if (status != null && !status.isBlank() && !"All".equalsIgnoreCase(status)) all.removeIf(i -> !status.equalsIgnoreCase(i.getStatus()));
        if (q != null && !q.isBlank()) {
            String term = q.trim().toLowerCase();
            all.removeIf(i -> !i.getName().toLowerCase().contains(term) && !i.getBrand().toLowerCase().contains(term) && !i.getEra().toLowerCase().contains(term));
        }

        switch (sort) {
            case "price_asc" -> all.sort(Comparator.comparingInt(VaultItem::getPriceInr));
            case "price_desc" -> all.sort(Comparator.comparingInt(VaultItem::getPriceInr).reversed());
            case "score_desc" -> all.sort(Comparator.comparingInt(VaultItem::getConditionScore).reversed());
            default -> all.sort(Comparator.comparing(VaultItem::getLotNumber));
        }

        List<Map<String, Object>> dtos = all.stream().map(i -> lockService.toDto(i, sid)).toList();
        long activeLocks = items.findAll().stream().filter(i -> "LOCKED".equals(i.getStatus())).count();
        long availableCount = items.findAll().stream().filter(i -> "AVAILABLE".equals(i.getStatus())).count();
        return Map.of("count", dtos.size(), "availableCount", availableCount, "activeLocks", activeLocks, "items", dtos, "sessionId", sid);
    }

    @GetMapping("/vault/{slug}")
    public Map<String, Object> detail(
            @RequestHeader(value = "x-session-id", required = false) String sidHdr,
            @PathVariable String slug,
            HttpServletResponse res
    ) {
        String sid = session(sidHdr, res);
        lockService.releaseExpiredLocks();
        VaultItem item = items.findBySlug(slug.toLowerCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ITEM_NOT_FOUND", "Vault lot not found."));
        return Map.of("item", lockService.toDto(item, sid));
    }

    @PostMapping("/vault/{id}/lock")
    public Map<String, Object> lock(
            @RequestHeader(value = "x-session-id", required = false) String sidHdr,
            @PathVariable String id,
            HttpServletResponse res
    ) {
        String sid = session(sidHdr, res);
        VaultItem locked = lockService.lockItem(id, sid);
        return Map.of("item", lockService.toDto(locked, sid), "sessionId", sid);
    }

    @DeleteMapping("/vault/{id}/lock")
    public Map<String, Object> unlock(
            @RequestHeader(value = "x-session-id", required = false) String sidHdr,
            @PathVariable String id,
            HttpServletResponse res
    ) {
        String sid = session(sidHdr, res);
        VaultItem released = lockService.releaseLock(id, sid);
        return Map.of("item", lockService.toDto(released, sid));
    }

    @GetMapping("/crate")
    public Map<String, Object> crate(
            @RequestHeader(value = "x-session-id", required = false) String sidHdr,
            HttpServletResponse res
    ) {
        String sid = session(sidHdr, res);
        List<VaultItem> held = lockService.getHeldCrate(sid);
        int subtotal = held.stream().mapToInt(VaultItem::getPriceInr).sum();
        int shipping = held.isEmpty() || subtotal >= 4999 ? 0 : 199;
        return Map.of(
                "sessionId", sid,
                "count", held.size(),
                "subtotalInr", subtotal,
                "shippingInr", shipping,
                "totalInr", subtotal + shipping,
                "items", held.stream().map(i -> lockService.toDto(i, sid)).toList()
        );
    }

    public record CustomerReq(
            @NotBlank String fullName, @Email @NotBlank String email, @NotBlank String phone,
            @NotBlank String addressLine1, @NotBlank String city, @NotBlank String state, @NotBlank String postalCode
    ) {}
    public record CheckoutReq(String paymentMethod, @Valid CustomerReq customer) {}

    @PostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> checkout(
            @RequestHeader(value = "x-session-id", required = false) String sidHdr,
            @Valid @RequestBody CheckoutReq req,
            HttpServletResponse res
    ) {
        String sid = session(sidHdr, res);
        VaultOrder.CustomerInfo info = new VaultOrder.CustomerInfo();
        info.setFullName(req.customer().fullName().trim());
        info.setEmail(req.customer().email().trim().toLowerCase());
        info.setPhone(req.customer().phone().trim());
        info.setAddressLine1(req.customer().addressLine1().trim());
        info.setCity(req.customer().city().trim());
        info.setState(req.customer().state().trim());
        info.setPostalCode(req.customer().postalCode().trim());
        return Map.of("order", lockService.checkoutCrate(sid, req.paymentMethod(), info));
    }

    @GetMapping("/orders/track")
    public Map<String, Object> track(@RequestParam String orderNumber, @RequestParam String email) {
        VaultOrder o = orders.findByOrderNumberAndCustomerEmail(orderNumber.trim().toUpperCase(), email.trim().toLowerCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ORDER_NOT_FOUND", "No order matched that code and email."));
        return Map.of("order", o);
    }
}
