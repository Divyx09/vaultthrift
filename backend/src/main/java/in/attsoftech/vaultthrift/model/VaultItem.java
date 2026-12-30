package in.attsoftech.vaultthrift.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Document(collection = "vault_items")
public class VaultItem {
    @Id
    private String id;
    @Indexed(unique = true)
    private String slug;
    @Indexed(unique = true)
    private String lotNumber;
    private String name;
    private String brand;
    private String era; // 1970s, 1980s, 1990s, Y2K
    private String yearLabel;
    private String category; // Outerwear, Denim, Knitwear, Workwear
    private String conditionGrade; // DS, A, B+, B
    private int conditionScore; // 70 - 100
    private String flawNotes;
    private String provenance;
    private String taggedSize;
    private String measuredFit;
    private Measurements measurements;
    private int priceInr;
    private String imageUrl;
    private String polaroidCaption;
    private double tiltDeg;
    private List<String> tags;
    // 1-of-1 Locking fields (strictly stock = 1 per vintage piece!)
    private String status; // AVAILABLE, LOCKED, SOLD
    private String lockedBySessionId;
    private Instant lockExpiresAt;
    private Instant createdAt;

    public static class Measurements {
        private double pitToPitIn;
        private double lengthIn;
        private double shoulderIn;
        private double sleeveIn;

        public Measurements() {}
        public Measurements(double pitToPitIn, double lengthIn, double shoulderIn, double sleeveIn) {
            this.pitToPitIn = pitToPitIn; this.lengthIn = lengthIn;
            this.shoulderIn = shoulderIn; this.sleeveIn = sleeveIn;
        }
        public double getPitToPitIn() { return pitToPitIn; }
        public void setPitToPitIn(double pitToPitIn) { this.pitToPitIn = pitToPitIn; }
        public double getLengthIn() { return lengthIn; }
        public void setLengthIn(double lengthIn) { this.lengthIn = lengthIn; }
        public double getShoulderIn() { return shoulderIn; }
        public void setShoulderIn(double shoulderIn) { this.shoulderIn = shoulderIn; }
        public double getSleeveIn() { return sleeveIn; }
        public void setSleeveIn(double sleeveIn) { this.sleeveIn = sleeveIn; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getLotNumber() { return lotNumber; }
    public void setLotNumber(String lotNumber) { this.lotNumber = lotNumber; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getEra() { return era; }
    public void setEra(String era) { this.era = era; }
    public String getYearLabel() { return yearLabel; }
    public void setYearLabel(String yearLabel) { this.yearLabel = yearLabel; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getConditionGrade() { return conditionGrade; }
    public void setConditionGrade(String conditionGrade) { this.conditionGrade = conditionGrade; }
    public int getConditionScore() { return conditionScore; }
    public void setConditionScore(int conditionScore) { this.conditionScore = conditionScore; }
    public String getFlawNotes() { return flawNotes; }
    public void setFlawNotes(String flawNotes) { this.flawNotes = flawNotes; }
    public String getProvenance() { return provenance; }
    public void setProvenance(String provenance) { this.provenance = provenance; }
    public String getTaggedSize() { return taggedSize; }
    public void setTaggedSize(String taggedSize) { this.taggedSize = taggedSize; }
    public String getMeasuredFit() { return measuredFit; }
    public void setMeasuredFit(String measuredFit) { this.measuredFit = measuredFit; }
    public Measurements getMeasurements() { return measurements; }
    public void setMeasurements(Measurements measurements) { this.measurements = measurements; }
    public int getPriceInr() { return priceInr; }
    public void setPriceInr(int priceInr) { this.priceInr = priceInr; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getPolaroidCaption() { return polaroidCaption; }
    public void setPolaroidCaption(String polaroidCaption) { this.polaroidCaption = polaroidCaption; }
    public double getTiltDeg() { return tiltDeg; }
    public void setTiltDeg(double tiltDeg) { this.tiltDeg = tiltDeg; }
    public List<String> getTags() { return tags; }
    public void setTags(List<String> tags) { this.tags = tags; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getLockedBySessionId() { return lockedBySessionId; }
    public void setLockedBySessionId(String lockedBySessionId) { this.lockedBySessionId = lockedBySessionId; }
    public Instant getLockExpiresAt() { return lockExpiresAt; }
    public void setLockExpiresAt(Instant lockExpiresAt) { this.lockExpiresAt = lockExpiresAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
