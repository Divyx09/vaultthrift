package in.attsoftech.vaultthrift.seed;

import in.attsoftech.vaultthrift.model.VaultItem;
import in.attsoftech.vaultthrift.repository.VaultItemRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {
    private final VaultItemRepository items;
    public DataSeeder(VaultItemRepository items) { this.items = items; }

    @Override
    public void run(String... args) {
        List<VaultItem> lots = List.of(
                lot("vt-001-90s-sherpa-trucker", "LOT-001", "Acid-Wash Sherpa Trucker", "Levi's Type III Archive", "1990s", "c. 1993",
                        "Denim", "B+", 86, "Honest elbow fade and light cuff whiskering; fleece lining intact & freshly ozone-cleaned.",
                        "Sourced · Shimokitazawa, Tokyo", "Tagged M", "Boxy Men's M / Women's L",
                        new VaultItem.Measurements(22.5, 25.0, 19.5, 24.0), 4899, "/images/denim_5.jpg", "Acid-wash perfection, zero holes", -1.8, List.of("1-of-1", "Sherpa", "Japan Import")),
                lot("vt-002-80s-cafe-racer", "LOT-002", "Distressed Café Racer Leather", "Schott Archive Cut", "1980s", "c. 1986",
                        "Outerwear", "A", 94, "Supple natural patina along collar and zipper wind flap. Original YKK brass teeth glide cleanly.",
                        "Sourced · Milan Estate Sale", "Tagged 40", "Tailored L",
                        new VaultItem.Measurements(22.0, 26.2, 18.8, 25.5), 11400, "/images/leather_1.jpg", "Heavy steerhide, buttery break-in", 1.5, List.of("1-of-1", "Steerhide", "Grail")),
                lot("vt-003-80s-trench-coat", "LOT-003", "Double-Breasted Belted Trench", "Aquascutum Era", "1980s", "c. 1984",
                        "Outerwear", "DS", 99, "Deadstock unworn cotton gabardine shell; original waist belt & spare horn button sealed in pocket.",
                        "Sourced · Brick Lane, London", "Tagged 38R", "Oversized M–XL",
                        new VaultItem.Measurements(24.0, 44.5, 20.0, 24.5), 8900, "/images/trench_2.jpg", "Unworn deadstock gabardine!", -1.2, List.of("Deadstock", "Waterproof", "Collector")),
                lot("vt-004-90s-tartan-flannel", "LOT-004", "Heavy Brushed Red Tartan Shirt", "Pendleton Loomed", "1990s", "c. 1995",
                        "Workwear", "A", 92, "Crisp brushed cotton-wool blend with intact pearlized snaps. No pilling under sleeves.",
                        "Sourced · Portland Swap", "Tagged L", "Relaxed L",
                        new VaultItem.Measurements(23.5, 29.0, 19.2, 24.2), 2699, "/images/plaid_1.jpg", "Soft flannel, zero shrink", 2.1, List.of("1-of-1", "Plaid", "Loomed")),
                lot("vt-005-y2k-check-overshirt", "LOT-005", "Earth Check Work Overshirt", "Dickies Heavy Twill", "Y2K", "c. 2002",
                        "Workwear", "B+", 84, "Gentle sun-fade across shoulders adding authentic early-2000s skatewear character.",
                        "Sourced · Berlin Mauerpark", "Tagged M", "Boxy M",
                        new VaultItem.Measurements(22.2, 27.8, 18.5, 23.8), 2199, "/images/plaid_2.jpg", "Broken-in twill work layer", -2.0, List.of("1-of-1", "Y2K", "Skate")),
                lot("vt-006-70s-flea-chore-lot", "LOT-006", "Patchwork Indigo Work Jacket", "Union-Made Lot", "1970s", "c. 1978",
                        "Denim", "B", 78, "Authentic darning patch on left cuff and aged collar contrast — treasured museum-grade wear.",
                        "Sourced · Lyon Flea Archive", "Tagged S/M", "Cropped M",
                        new VaultItem.Measurements(21.4, 24.5, 18.0, 23.2), 6200, "/images/thrift_1.jpg", "One-of-a-kind hand repair", 1.2, List.of("Rare", "70s", "Archive")),
                lot("vt-007-90s-street-shell", "LOT-007", "Weathered 90s Leather Bomber", "Avirex Era Spec", "1990s", "c. 1997",
                        "Outerwear", "A", 91, "Heavyweight olive-brown lambskin bomber with honest sun-aged shoulder grain and intact elastic waist hem.",
                        "Sourced · Amsterdam Noord", "Tagged XL", "Relaxed L/XL",
                        new VaultItem.Measurements(25.0, 27.5, 21.0, 25.2), 5499, "/images/vint_jkt.jpg", "Sun-aged 90s bomber leather", -1.4, List.of("1-of-1", "Bomber", "Patina")),
                lot("vt-008-y2k-boutique-bundle", "LOT-008", "Curated Vintage Knit & Shirt Rack Pick", "Atelier Selection", "Y2K", "c. 2001",
                        "Knitwear", "DS", 97, "Hand-inspected archive pull stored cedar-fresh in garment bags with zero odor or moth marks.",
                        "Sourced · Kyoto Vault", "Tagged M", "True M",
                        new VaultItem.Measurements(21.8, 26.8, 18.4, 23.5), 3499, "/images/thrift_3.jpg", "Kyoto cedar-vault selection", 1.7, List.of("Deadstock", "Kyoto", "Knit"))
        );

        for (VaultItem v : lots) {
            if (items.findBySlug(v.getSlug()).isEmpty()) {
                items.save(v);
            }
        }
    }

    private VaultItem lot(String slug, String lotNo, String name, String brand, String era, String year,
                          String cat, String grade, int score, String flaws, String prov, String tagged, String fit,
                          VaultItem.Measurements m, int price, String img, String caption, double tilt, List<String> tags) {
        VaultItem v = new VaultItem();
        v.setSlug(slug); v.setLotNumber(lotNo); v.setName(name); v.setBrand(brand); v.setEra(era);
        v.setYearLabel(year); v.setCategory(cat); v.setConditionGrade(grade); v.setConditionScore(score);
        v.setFlawNotes(flaws); v.setProvenance(prov); v.setTaggedSize(tagged); v.setMeasuredFit(fit);
        v.setMeasurements(m); v.setPriceInr(price); v.setImageUrl(img); v.setPolaroidCaption(caption);
        v.setTiltDeg(tilt); v.setTags(tags); v.setStatus("AVAILABLE"); v.setCreatedAt(Instant.now());
        return v;
    }
}
