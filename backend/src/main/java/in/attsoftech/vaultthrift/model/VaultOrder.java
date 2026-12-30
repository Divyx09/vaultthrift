package in.attsoftech.vaultthrift.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Document(collection = "orders")
public class VaultOrder {
    @Id private String id;
    @Indexed(unique = true) private String orderNumber;
    private String sessionId;
    private String status;
    private String paymentMethod;
    private CustomerInfo customer;
    private List<OrderItem> items;
    private int subtotalInr;
    private int shippingInr;
    private int totalInr;
    private Instant createdAt;

    public static class CustomerInfo {
        private String fullName; private String email; private String phone;
        private String addressLine1; private String city; private String state; private String postalCode;
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getAddressLine1() { return addressLine1; }
        public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
        public String getCity() { return city; }
        public void setCity(String city) { this.city = city; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getPostalCode() { return postalCode; }
        public void setPostalCode(String postalCode) { this.postalCode = postalCode; }
    }

    public static class OrderItem {
        private String vaultItemId; private String slug; private String lotNumber;
        private String name; private String era; private String conditionGrade;
        private String imageUrl; private int priceInr;
        public String getVaultItemId() { return vaultItemId; }
        public void setVaultItemId(String vaultItemId) { this.vaultItemId = vaultItemId; }
        public String getSlug() { return slug; }
        public void setSlug(String slug) { this.slug = slug; }
        public String getLotNumber() { return lotNumber; }
        public void setLotNumber(String lotNumber) { this.lotNumber = lotNumber; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getEra() { return era; }
        public void setEra(String era) { this.era = era; }
        public String getConditionGrade() { return conditionGrade; }
        public void setConditionGrade(String conditionGrade) { this.conditionGrade = conditionGrade; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        public int getPriceInr() { return priceInr; }
        public void setPriceInr(int priceInr) { this.priceInr = priceInr; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOrderNumber() { return orderNumber; }
    public void setOrderNumber(String orderNumber) { this.orderNumber = orderNumber; }
    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public CustomerInfo getCustomer() { return customer; }
    public void setCustomer(CustomerInfo customer) { this.customer = customer; }
    public List<OrderItem> getItems() { return items; }
    public void setItems(List<OrderItem> items) { this.items = items; }
    public int getSubtotalInr() { return subtotalInr; }
    public void setSubtotalInr(int subtotalInr) { this.subtotalInr = subtotalInr; }
    public int getShippingInr() { return shippingInr; }
    public void setShippingInr(int shippingInr) { this.shippingInr = shippingInr; }
    public int getTotalInr() { return totalInr; }
    public void setTotalInr(int totalInr) { this.totalInr = totalInr; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
