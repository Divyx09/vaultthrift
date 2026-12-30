package in.attsoftech.vaultthrift.service;

import in.attsoftech.vaultthrift.config.ApiException;
import in.attsoftech.vaultthrift.config.AppProperties;
import in.attsoftech.vaultthrift.model.VaultItem;
import in.attsoftech.vaultthrift.model.VaultOrder;
import in.attsoftech.vaultthrift.repository.VaultOrderRepository;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.Year;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class VaultLockService {
    private static final SecureRandom RNG = new SecureRandom();
    private final MongoTemplate mongo;
    private final VaultOrderRepository orders;
    private final AppProperties props;

    public VaultLockService(MongoTemplate mongo, VaultOrderRepository orders, AppProperties props) {
        this.mongo = mongo;
        this.orders = orders;
        this.props = props;
    }

    public String resolveSessionId(String header) {
        if (header != null && header.trim().matches("^[a-zA-Z0-9_-]{8,64}$")) return header.trim();
        byte[] buf = new byte[12];
        RNG.nextBytes(buf);
        StringBuilder sb = new StringBuilder("vt_");
        for (byte b : buf) sb.append(String.format("%02x", b));
        return sb.toString();
    }

    /** Sweep expired locks back to AVAILABLE lazily on read/write. */
    public void releaseExpiredLocks() {
        Instant now = Instant.now();
        Query q = new Query(Criteria.where("status").is("LOCKED").and("lockExpiresAt").lt(now));
        Update u = new Update().set("status", "AVAILABLE").unset("lockedBySessionId").unset("lockExpiresAt");
        mongo.updateMulti(q, u, VaultItem.class);
    }

    public Map<String, Object> toDto(VaultItem item, String viewerSessionId) {
        Instant now = Instant.now();
        String effStatus = item.getStatus();
        long remainingSec = 0;
        if ("LOCKED".equals(effStatus)) {
            if (item.getLockExpiresAt() == null || !item.getLockExpiresAt().isAfter(now)) {
                effStatus = "AVAILABLE";
            } else {
                remainingSec = Math.max(0, ChronoUnit.SECONDS.between(now, item.getLockExpiresAt()));
            }
        }
        boolean heldByMe = "LOCKED".equals(effStatus) && viewerSessionId != null && viewerSessionId.equals(item.getLockedBySessionId());

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", item.getId());
        m.put("slug", item.getSlug());
        m.put("lotNumber", item.getLotNumber());
        m.put("name", item.getName());
        m.put("brand", item.getBrand());
        m.put("era", item.getEra());
        m.put("yearLabel", item.getYearLabel());
        m.put("category", item.getCategory());
        m.put("conditionGrade", item.getConditionGrade());
        m.put("conditionScore", item.getConditionScore());
        m.put("flawNotes", item.getFlawNotes());
        m.put("provenance", item.getProvenance());
        m.put("taggedSize", item.getTaggedSize());
        m.put("measuredFit", item.getMeasuredFit());
        m.put("measurements", item.getMeasurements());
        m.put("priceInr", item.getPriceInr());
        m.put("imageUrl", item.getImageUrl());
        m.put("polaroidCaption", item.getPolaroidCaption());
        m.put("tiltDeg", item.getTiltDeg());
        m.put("tags", item.getTags());
        m.put("status", effStatus);
        m.put("heldByMe", heldByMe);
        m.put("lockRemainingSec", remainingSec);
        m.put("lockExpiresAt", item.getLockExpiresAt() == null ? null : item.getLockExpiresAt().toString());
        return m;
    }

    /** Atomic 1-of-1 lock acquisition — prevents double booking between racing buyers! */
    public VaultItem lockItem(String id, String sessionId) {
        releaseExpiredLocks();
        Instant now = Instant.now();
        Instant expires = now.plus(props.getLockMinutes(), ChronoUnit.MINUTES);

        Criteria canLock = new Criteria().orOperator(
                Criteria.where("status").is("AVAILABLE"),
                new Criteria().andOperator(Criteria.where("status").is("LOCKED"), Criteria.where("lockedBySessionId").is(sessionId)),
                new Criteria().andOperator(Criteria.where("status").is("LOCKED"), Criteria.where("lockExpiresAt").lt(now))
        );
        Query q = new Query(new Criteria().andOperator(Criteria.where("_id").is(id), canLock));
        Update u = new Update()
                .set("status", "LOCKED")
                .set("lockedBySessionId", sessionId)
                .set("lockExpiresAt", expires);

        VaultItem locked = mongo.findAndModify(q, u, FindAndModifyOptions.options().returnNew(true), VaultItem.class);
        if (locked == null) {
            VaultItem exists = mongo.findById(id, VaultItem.class);
            if (exists == null) throw new ApiException(HttpStatus.NOT_FOUND, "ITEM_NOT_FOUND", "Archive piece not found.");
            if ("SOLD".equals(exists.getStatus())) throw new ApiException(HttpStatus.CONFLICT, "ALREADY_SOLD", "This 1-of-1 piece has already been sold.");
            throw new ApiException(HttpStatus.CONFLICT, "LOCKED_BY_OTHER", "Another buyer currently holds this 1-of-1 piece.");
        }
        return locked;
    }

    public VaultItem releaseLock(String id, String sessionId) {
        Query q = new Query(Criteria.where("_id").is(id).and("status").is("LOCKED").and("lockedBySessionId").is(sessionId));
        Update u = new Update().set("status", "AVAILABLE").unset("lockedBySessionId").unset("lockExpiresAt");
        VaultItem released = mongo.findAndModify(q, u, FindAndModifyOptions.options().returnNew(true), VaultItem.class);
        if (released == null) {
            VaultItem exists = mongo.findById(id, VaultItem.class);
            if (exists == null) throw new ApiException(HttpStatus.NOT_FOUND, "ITEM_NOT_FOUND", "Archive piece not found.");
            return exists;
        }
        return released;
    }

    public List<VaultItem> getHeldCrate(String sessionId) {
        releaseExpiredLocks();
        Query q = new Query(Criteria.where("status").is("LOCKED").and("lockedBySessionId").is(sessionId).and("lockExpiresAt").gt(Instant.now()));
        return mongo.find(q, VaultItem.class);
    }

    public VaultOrder checkoutCrate(String sessionId, String paymentMethod, VaultOrder.CustomerInfo customer) {
        List<VaultItem> held = getHeldCrate(sessionId);
        if (held.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "EMPTY_CRATE", "No active 1-of-1 holds in your crate.");

        // Atomically transition every held piece LOCKED -> SOLD (or rollback)
        List<String> markedSold = new ArrayList<>();
        try {
            for (VaultItem item : held) {
                Query q = new Query(Criteria.where("_id").is(item.getId()).and("status").is("LOCKED").and("lockedBySessionId").is(sessionId));
                Update u = new Update().set("status", "SOLD").unset("lockedBySessionId").unset("lockExpiresAt");
                VaultItem sold = mongo.findAndModify(q, u, FindAndModifyOptions.options().returnNew(true), VaultItem.class);
                if (sold == null) throw new ApiException(HttpStatus.CONFLICT, "HOLD_EXPIRED", "Your hold on " + item.getName() + " expired.");
                markedSold.add(item.getId());
            }
        } catch (RuntimeException ex) {
            for (String id : markedSold) {
                mongo.updateFirst(new Query(Criteria.where("_id").is(id)), new Update().set("status", "AVAILABLE"), VaultItem.class);
            }
            throw ex;
        }

        int subtotal = held.stream().mapToInt(VaultItem::getPriceInr).sum();
        int shipping = subtotal >= props.getFreeShippingThresholdInr() ? 0 : props.getShippingInr();
        customer.setEmail(customer.getEmail().trim().toLowerCase());

        VaultOrder order = new VaultOrder();
        order.setOrderNumber(String.format("VT-%d-%06X", Year.now().getValue(), RNG.nextInt(0xFFFFFF)));
        order.setSessionId(sessionId);
        order.setStatus("confirmed");
        order.setPaymentMethod("SANDBOX_DEMO".equals(paymentMethod) ? "SANDBOX_DEMO" : "COD");
        order.setCustomer(customer);
        order.setItems(held.stream().map(i -> {
            VaultOrder.OrderItem oi = new VaultOrder.OrderItem();
            oi.setVaultItemId(i.getId()); oi.setSlug(i.getSlug()); oi.setLotNumber(i.getLotNumber());
            oi.setName(i.getName()); oi.setEra(i.getEra()); oi.setConditionGrade(i.getConditionGrade());
            oi.setImageUrl(i.getImageUrl()); oi.setPriceInr(i.getPriceInr());
            return oi;
        }).toList());
        order.setSubtotalInr(subtotal);
        order.setShippingInr(shipping);
        order.setTotalInr(subtotal + shipping);
        order.setCreatedAt(Instant.now());
        return orders.save(order);
    }
}
