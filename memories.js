
document.addEventListener("DOMContentLoaded", function () {
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");

    const memoryCards = document.querySelectorAll(".memory-card");

    const imageModal = document.getElementById("imageModal");
    const closeModal = document.getElementById("closeModal");
    const modalImage = document.getElementById("modalImage");
    const modalTitle = document.getElementById("modalTitle");
    const modalDescription = document.getElementById("modalDescription");

    if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", function () {
            navMenu.classList.toggle("active");
        });
    }

    memoryCards.forEach(function (card, index) {
        card.classList.add("show");
        card.style.opacity = "1";
        card.style.transform = "translateY(0)";

        card.addEventListener("click", function () {
            const image = card.querySelector(".memory-image img");
            const title = card.querySelector("h3");
            const description = card.querySelector("p");

            if (!image || !imageModal || !modalImage) return;

            modalImage.innerHTML = "";

            const enlargedImage = document.createElement("img");
            enlargedImage.src = image.src;
            enlargedImage.alt = image.alt;

            enlargedImage.style.width = "100%";
            enlargedImage.style.maxHeight = "400px";
            enlargedImage.style.objectFit = "contain";

            modalImage.appendChild(enlargedImage);

            modalTitle.textContent = title ? title.textContent : "";
            modalDescription.textContent = description ? description.textContent : "";

            imageModal.classList.add("active");
            document.body.style.overflow = "hidden";
        });
    });

    function closeImageModal() {
        imageModal.classList.remove("active");
        document.body.style.overflow = "";
    }

    if (closeModal) {
        closeModal.addEventListener("click", closeImageModal);
    }

    if (imageModal) {
        imageModal.addEventListener("click", function (event) {
            if (event.target === imageModal) {
                closeImageModal();
            }
        });
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeImageModal();
        }
    });
});
