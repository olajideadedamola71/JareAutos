(() => {
    const endpoint = "https://ofzqkachvoalldalawbk.supabase.co/rest/v1/cars";
    const apiKey = "sb_publishable_bHWENMiVpHE9dB8UQIPCNQ_FpKpW7dU";
    const metadataFields = {
        transmission: "Transmission",
        fuelType: "Fuel type",
        engineCapacity: "Engine capacity",
        condition: "Condition"
    };

    const parseFeatures = (features) => {
        const details = {};
        const visibleFeatures = [];

        (Array.isArray(features) ? features : []).forEach((feature) => {
            if (typeof feature !== "string") {
                return;
            }

            const metadata = feature.match(/^(Transmission|Fuel type|Engine capacity|Condition|Availability):\s*(.*)$/i);
            if (!metadata) {
                visibleFeatures.push(feature);
                return;
            }

            const key = metadata[1].toLocaleLowerCase();
            if (key === "availability") {
                details.status = metadata[2].trim().toLocaleLowerCase();
            } else {
                const field = Object.keys(metadataFields).find((name) => metadataFields[name].toLocaleLowerCase() === key);
                if (field) {
                    details[field] = metadata[2].trim();
                }
            }
        });

        return { details, visibleFeatures };
    };

    const normalize = (row) => {
        const { details, visibleFeatures } = parseFeatures(row.features);
        const rawPrice = row.price;
        const numericPrice = Number(String(rawPrice ?? "").replace(/[^\d.]/g, ""));
        const price = Number.isFinite(numericPrice) && String(rawPrice ?? "").trim() !== ""
            ? `₦${numericPrice.toLocaleString("en-NG")}`
            : String(rawPrice ?? "");
        const rawMileage = row.mileage;
        const mileage = typeof rawMileage === "number"
            ? `${rawMileage.toLocaleString("en-NG")} miles`
            : String(rawMileage ?? "");
        const status = row.sold || String(row.status || "").toLocaleLowerCase() === "sold"
            ? "sold"
            : row.reserved || String(row.status || "").toLocaleLowerCase() === "reserved" || details.status === "reserved"
                ? "reserved"
                : "available";

        return {
            id: row.id,
            type: String(row.type || ""),
            year: String(row.year ?? ""),
            make: String(row.make || ""),
            model: String(row.model || ""),
            price,
            priceNote: String(row.price_note || row.priceNote || ""),
            mileage,
            features: visibleFeatures,
            status,
            photos: Array.isArray(row.images) ? row.images : Array.isArray(row.photos) ? row.photos : [],
            containPhotos: Array.isArray(row.contain_photos) ? row.contain_photos : Array.isArray(row.containPhotos) ? row.containPhotos : [],
            transmission: String(row.transmission || row.gearbox || details.transmission || ""),
            fuelType: String(row.fuel_type || row.fuelType || details.fuelType || ""),
            engineCapacity: String(row.engine_capacity || row.engineCapacity || details.engineCapacity || ""),
            condition: String(row.condition || details.condition || "")
        };
    };

    const load = async () => {
        const response = await fetch(`${endpoint}?select=*&order=id`, { headers: { apikey: apiKey } });
        if (!response.ok) {
            throw new Error(`Inventory request failed with status ${response.status}`);
        }
        const rows = await response.json();
        if (!Array.isArray(rows)) {
            throw new Error("Inventory response was not a list.");
        }
        return rows.map(normalize);
    };

    window.JareInventory = { load, normalize };
})();
