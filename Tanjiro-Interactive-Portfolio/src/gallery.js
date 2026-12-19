// ARCHIVE ELEMENTS
const searchInput = document.getElementById("archiveSearch");
const galleryArchive = document.querySelector(".wind-archive");

if (!galleryArchive) {
    console.log("Gallery archive not found. Skipping gallery.js");
} else {
    // Put the existing Gallery JavaScript here.
}
const filterButtons = document.querySelectorAll(".archive-filter");

const archiveCount = document.getElementById("archiveCount");
const emptyMessage = document.getElementById("archiveEmpty");
const randomButton = document.getElementById("randomMemory");

// IMAGE VIEWER
const lightbox = document.getElementById("archiveLightbox");
const lightboxImage = document.getElementById("archivePreviewImage");
const lightboxCategory = document.getElementById("previewCategory");
const lightboxTitle = document.getElementById("previewTitle");
const lightboxDescription = document.getElementById("previewDescription");

const closeButton = document.getElementById("archiveClose");
const previousButton = document.getElementById("archivePrev");
const nextButton = document.getElementById("archiveNext");

let currentImages = [];
let currentIndex = 0;
let selectedCategory = "all";

// =========================================
// SEARCH AND CATEGORY FILTERING
// =========================================

function filterGallery() {

    const keyword = searchInput.value.toLowerCase().trim();

    currentImages = galleryItems.filter(item => {

        const category = item.dataset.category;

        const searchableText = (
            item.dataset.search + " " + item.innerText
        ).toLowerCase();

        const matchesCategory =
            selectedCategory === "all" ||
            category === selectedCategory;

        const matchesSearch =
            searchableText.includes(keyword);

        return matchesCategory && matchesSearch;

    });

    galleryItems.forEach(item => {

        item.hidden = !currentImages.includes(item);

    });

    archiveCount.textContent =
        `${currentImages.length} RECORD${currentImages.length === 1 ? "" : "S"} FOUND`;

    emptyMessage.hidden = currentImages.length !== 0;
}

// LIVE SEARCH
searchInput.addEventListener("input", filterGallery);

// CATEGORY BUTTONS
filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedCategory = button.dataset.filter;

        filterGallery();

    });

});

// =========================================
// IMAGE VIEWER
// =========================================

function openLightbox(index) {

    if (!currentImages.length) return;

    currentIndex =
        (index + currentImages.length) % currentImages.length;

    showImage();

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

}

function showImage() {

    const selectedItem = currentImages[currentIndex];

    if (!selectedItem) return;

    const image = selectedItem.querySelector("img");

    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;

    lightboxCategory.textContent =
        selectedItem.querySelector(".archive-card-info span").textContent;

    lightboxTitle.textContent =
        selectedItem.querySelector("h3").textContent;

    lightboxDescription.textContent =
        selectedItem.querySelector(".archive-card-info p").textContent;

}

// CLICK IMAGE OR VIEW BUTTON
galleryItems.forEach(item => {

    const image = item.querySelector("img");
    const viewButton = item.querySelector(".archive-view");

    image.addEventListener("click", () => {

        openLightbox(currentImages.indexOf(item));

    });

    viewButton.addEventListener("click", () => {

        openLightbox(currentImages.indexOf(item));

    });

});

// =========================================
// NEXT AND PREVIOUS
// =========================================

nextButton.addEventListener("click", () => {

    openLightbox(currentIndex + 1);

});

previousButton.addEventListener("click", () => {

    openLightbox(currentIndex - 1);

});

// =========================================
// RANDOM MEMORY
// =========================================

randomButton.addEventListener("click", () => {

    if (!currentImages.length) return;

    const randomIndex =
        Math.floor(Math.random() * currentImages.length);

    openLightbox(randomIndex);

});

// =========================================
// CLOSE IMAGE VIEWER
// =========================================

function closeLightbox() {

    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

}

closeButton.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", event => {

    if (event.target === lightbox) {
        closeLightbox();
    }

});

// =========================================
// KEYBOARD CONTROLS
// =========================================

document.addEventListener("keydown", event => {

    if (!lightbox.classList.contains("open")) return;

    if (event.key === "Escape") {
        closeLightbox();
    }

    if (event.key === "ArrowRight") {
        openLightbox(currentIndex + 1);
    }

    if (event.key === "ArrowLeft") {
        openLightbox(currentIndex - 1);
    }

});

// INITIALIZE
filterGallery();