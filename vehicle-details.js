const detailRoot = document.querySelector("#vehicle-detail");
const detailMessage = document.querySelector("#vehicle-page-status");
const similarSection = document.querySelector("#similar-section");
const similarListings = document.querySelector("#similar-listings");
const currentYear = document.querySelector("#current-year");

if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
}

const vehicleTitle = (car) => [car.year, car.make, car.model]
    .filter((part) => part && part !== "Year to be confirmed")
    .join(" ");

const createElement = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) {
        element.className = className;
    }
    if (text !== undefined) {
        element.textContent = text;
    }
    return element;
};

const formatStatus = (status) => ({
    available: "Available",
    reserved: "Reserved",
    sold: "Sold"
}[status] || "Available");

const createPhotoGallery = (car) => {
    const gallery = createElement("div", "detail-gallery");
    const stage = createElement("div", "detail-gallery-stage");
    const image = document.createElement("img");
    const caption = createElement("p", "visually-hidden");
    const controls = createElement("div", "detail-gallery-controls");
    const previous = createElement("button", "carousel-arrow is-previous");
    const next = createElement("button", "carousel-arrow");
    const count = createElement("span", "carousel-counter");
    const thumbnails = createElement("div", "detail-gallery-thumbnails");
    const photos = car.photos.filter((photo) => typeof photo === "string" && photo.trim());
    let activeIndex = 0;

    image.alt = `${vehicleTitle(car)} vehicle photo`;
    image.loading = "eager";
    stage.append(image, caption, controls);

    if (photos.length === 0) {
        image.hidden = true;
        stage.append(createElement("p", "detail-no-photos", "Photos for this vehicle are not available."));
        gallery.append(stage);
        return gallery;
    }

    previous.type = "button";
    previous.setAttribute("aria-label", "Previous vehicle photo");
    next.type = "button";
    next.setAttribute("aria-label", "Next vehicle photo");
    count.setAttribute("aria-live", "polite");
    controls.append(previous, count, next);

    const selectPhoto = (index) => {
        activeIndex = (index + photos.length) % photos.length;
        image.src = photos[activeIndex];
        image.alt = `${vehicleTitle(car)} photo ${activeIndex + 1} of ${photos.length}`;
        image.classList.toggle("is-contain", car.containPhotos.includes(photos[activeIndex]));
        count.textContent = `${activeIndex + 1} / ${photos.length}`;
        caption.textContent = `Photo ${activeIndex + 1} of ${photos.length}`;
        Array.from(thumbnails.children).forEach((button, buttonIndex) => {
            const isSelected = buttonIndex === activeIndex;
            button.classList.toggle("is-selected", isSelected);
            button.setAttribute("aria-pressed", String(isSelected));
        });
    };

    photos.forEach((photo, index) => {
        const thumbnail = createElement("button", "detail-gallery-thumbnail");
        const thumbnailImage = document.createElement("img");
        thumbnail.type = "button";
        thumbnail.setAttribute("aria-label", `Show photo ${index + 1} of ${photos.length}`);
        thumbnailImage.src = photo;
        thumbnailImage.alt = "";
        thumbnailImage.loading = "lazy";
        thumbnail.append(thumbnailImage);
        thumbnail.addEventListener("click", () => selectPhoto(index));
        thumbnails.append(thumbnail);
    });

    previous.addEventListener("click", () => selectPhoto(activeIndex - 1));
    next.addEventListener("click", () => selectPhoto(activeIndex + 1));
    stage.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
            selectPhoto(activeIndex - 1);
        } else if (event.key === "ArrowRight") {
            selectPhoto(activeIndex + 1);
        }
    });
    stage.tabIndex = 0;
    stage.setAttribute("aria-label", `${vehicleTitle(car)} image gallery. Use arrow keys to change photos.`);
    selectPhoto(0);

    gallery.append(stage);
    if (photos.length > 1) {
        gallery.append(thumbnails);
    } else {
        controls.hidden = true;
    }
    return gallery;
};

const createSpecification = (label, value) => {
    const item = createElement("div", "vehicle-specification");
    item.append(createElement("dt", "", label), createElement("dd", "", value || "Not specified"));
    return item;
};

const createVehicleDetail = (car) => {
    const section = createElement("div", "vehicle-detail-layout");
    const gallery = createPhotoGallery(car);
    const information = createElement("div", "vehicle-information");
    const status = createElement("p", `vehicle-status is-${car.status}`);
    const heading = createElement("h1", "vehicle-title", vehicleTitle(car) || `${car.make} ${car.model}`);
    const price = createElement("p", "vehicle-price", car.price || "Price on request");
    const specs = createElement("dl", "vehicle-specifications");
    const features = createElement("ul", "vehicle-features");
    const actions = createElement("div", "vehicle-actions");
    const backLink = createElement("a", "button button-outline", "Back to Inventory");
    const enquiry = createElement("a", "button button-gold", "Enquire on WhatsApp");
    const priceLine = car.priceNote ? `${price.textContent} · ${car.priceNote}` : price.textContent;
    const messageParts = [
        `Hi Jare Autos, I'm interested in the ${vehicleTitle(car)}.`,
        `Price: ${priceLine}`,
        `Availability: ${formatStatus(car.status)}`,
        car.mileage ? `Mileage: ${car.mileage}` : "",
        car.transmission ? `Transmission: ${car.transmission}` : "",
        car.fuelType ? `Fuel type: ${car.fuelType}` : "",
        car.engineCapacity ? `Engine capacity: ${car.engineCapacity}` : "",
        car.condition ? `Condition: ${car.condition}` : ""
    ].filter(Boolean);

    status.append(createElement("span", "", formatStatus(car.status)));
    information.append(status, heading, price);
    if (car.priceNote) {
        price.append(createElement("span", "vehicle-price-note", car.priceNote));
    }
    specs.append(
        createSpecification("Manufacturing year", car.year && car.year !== "Year to be confirmed" ? car.year : "To be confirmed"),
        createSpecification("Mileage", car.mileage),
        createSpecification("Transmission", car.transmission),
        createSpecification("Fuel type", car.fuelType),
        createSpecification("Engine capacity", car.engineCapacity),
        createSpecification("Condition", car.condition)
    );
    information.append(specs);

    if (car.features.length > 0) {
        features.setAttribute("aria-label", "Vehicle highlights");
        car.features.forEach((feature) => features.append(createElement("li", "", feature)));
        information.append(features);
    }

    backLink.href = "index.html#cars";
    enquiry.href = `https://wa.me/2347046703618?text=${encodeURIComponent(messageParts.join("\n"))}`;
    enquiry.target = "_blank";
    enquiry.rel = "noopener noreferrer";
    actions.append(backLink);
    if (car.status !== "sold") {
        actions.append(enquiry);
    }
    information.append(actions, createElement("p", "vehicle-brokerage-note", "Jare Autos handles all enquiries, viewings, and vehicle sourcing directly."));
    section.append(gallery, information);
    return section;
};

const createSimilarCard = (car) => {
    const link = createElement("a", "similar-card");
    const image = document.createElement("img");
    const details = createElement("div", "similar-card-details");
    const name = createElement("h3", "", vehicleTitle(car) || `${car.make} ${car.model}`);
    const price = createElement("p", "similar-card-price", car.price || "Price on request");
    const status = createElement("span", "similar-card-status", "Available");

    link.href = `vehicle-details.html?id=${encodeURIComponent(car.id)}`;
    if (car.photos.length > 0) {
        image.src = car.photos[0];
        image.alt = `Photo of ${vehicleTitle(car)}`;
    }
    image.loading = "lazy";
    details.append(status, name, price);
    link.append(image, details);
    return link;
};

const showError = (message) => {
    detailRoot.hidden = true;
    similarSection.hidden = true;
    detailMessage.textContent = message;
    detailMessage.hidden = false;
};

const vehicleId = new URLSearchParams(window.location.search).get("id");
if (!vehicleId) {
    showError("No vehicle was selected. Return to the inventory to choose a vehicle.");
} else if (!window.JareInventory) {
    showError("Vehicle details could not be loaded. Please try again later.");
} else {
    window.JareInventory.load()
        .then((cars) => {
            const car = cars.find((item) => String(item.id) === vehicleId);
            if (!car) {
                showError("This vehicle is no longer listed. Please return to the inventory.");
                return;
            }

            detailMessage.hidden = true;
            detailRoot.replaceChildren(createVehicleDetail(car));
            detailRoot.hidden = false;
            document.title = `${vehicleTitle(car)} | Jare Autos`;

            const similarCars = cars
                .filter((item) => String(item.id) !== vehicleId && item.status === "available")
                .sort((left, right) => {
                    const leftScore = (left.type === car.type ? 2 : 0) + (left.make === car.make ? 1 : 0);
                    const rightScore = (right.type === car.type ? 2 : 0) + (right.make === car.make ? 1 : 0);
                    return rightScore - leftScore;
                })
                .slice(0, 3);
            if (similarCars.length > 0) {
                similarListings.replaceChildren(...similarCars.map(createSimilarCard));
                similarSection.hidden = false;
            }
        })
        .catch((error) => {
            console.error("Could not load vehicle details.", error);
            showError("Vehicle details could not be loaded. Please try again later.");
        });
}
