
const SUPABASE_URL = "https://wtvnffslaqaioihgdkef.supabase.co";
const SUPABASE_KEY = "sb_publishable_ufeaLbVgPJ6ibllJYfmH3g_gGudWxvW";

let supabaseClient = null;

document.addEventListener("DOMContentLoaded", function () {

    // MOBILE NAVIGATION

    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");

    if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", function () {
            navMenu.classList.toggle("active");
            menuToggle.textContent =
                navMenu.classList.contains("active") ? "✕" : "☰";
        });

        navMenu.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                navMenu.classList.remove("active");
                menuToggle.textContent = "☰";
            });
        });
    }

    // FEATURE CARD ANIMATION

    const cards = document.querySelectorAll(".feature-card");

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        cards.forEach(function (card) {
            observer.observe(card);
        });
    }

    // SUPABASE INITIALIZATION

    if (window.supabase) {
        supabaseClient = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_KEY
        );
    }

    // INITIALIZE FEATURES

    initializeCommunity();
    initializePhotoWall();
});

// NATHAN AND GEHLEE DESCRIPTIONS

window.showPerson = function (person) {

    const description = document.getElementById("personDescription");

    const stories = {
        nathan: {
            name: "Nathan Garcia 💚",
            story: "Known as the Hustling Swag Stunner ng Cebu, Nathan continues to pursue his dreams in entertainment through modeling, acting, and performing."
        },

        gehlee: {
            name: "Gehlee Dangca 💗",
            story: "From pageantry and modeling to becoming a member of the K-pop group UNIS, Gehlee continues to inspire fans with her talent and passion for performing."
        }
    };

    if (!description || !stories[person]) return;

    description.innerHTML = `
        <h3>${stories[person].name}</h3>
        <p>${stories[person].story}</p>
    `;

    description.style.display = "block";

    description.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
};

// DREAM GARDEN

window.showGardenMessage = function (index) {

    const messages = [
        "Every beautiful memory starts with a little moment. 🌷",
        "Two unique journeys, creating memories fans treasure. 🌸",
        "Keep growing, keep dreaming, and keep shining. 🌻",
        "Some moments are too special to forget. 🌹",
        "A garden of memories, filled with happiness and love. 🌼"
    ];

    const gardenMessage = document.getElementById("gardenMessage");

    if (!gardenMessage || !messages[index]) return;

    gardenMessage.innerHTML = `
        <h3>A Little Message ♡</h3>
        <p>${messages[index]}</p>
    `;

    gardenMessage.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
};

// COMMUNITY WALL

function initializeCommunity() {

    const form = document.getElementById("communityForm");
    const messagesContainer = document.getElementById("communityMessages");
    const status = document.getElementById("communityStatus");

    if (!form || !messagesContainer) return;

    if (!supabaseClient) {
        messagesContainer.textContent =
            "Supabase could not load. Please check your connection.";
        return;
    }

    loadCommunityMessages();

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const nameInput = document.getElementById("fanName");
        const messageInput = document.getElementById("fanMessage");
        const submitButton = form.querySelector('button[type="submit"]');

        const fanName = nameInput.value.trim();
        const fanMessage = messageInput.value.trim();

        if (!fanName || !fanMessage) {
            status.textContent = "Please complete both fields.";
            return;
        }

        if (fanName.length > 30 || fanMessage.length > 300) {
            status.textContent = "Your message or name is too long.";
            return;
        }

        submitButton.disabled = true;
        status.textContent = "Posting your message...";

        try {
            const { error } = await supabaseClient
                .from("community_messages")
                .insert({
                    fan_name: fanName,
                    message: fanMessage
                });

            if (error) throw error;

            form.reset();
            status.textContent = "Your message has been posted! 💚💗";

            await loadCommunityMessages();

        } catch (error) {
            console.error("Community posting error:", error);
            status.textContent =
                "Unable to post your message. Please try again.";
        } finally {
            submitButton.disabled = false;
        }
    });
}

// LOAD FAN MESSAGES

async function loadCommunityMessages() {

    const messagesContainer = document.getElementById("communityMessages");

    if (!supabaseClient || !messagesContainer) return;

    messagesContainer.textContent = "Loading fan messages...";

    try {
        const { data, error } = await supabaseClient
            .from("community_messages")
            .select("id, fan_name, message, created_at")
            .is("photo_url", null)
            .order("created_at", { ascending: false })
            .limit(50);

        if (error) throw error;

        messagesContainer.replaceChildren();

        if (!data || data.length === 0) {
            messagesContainer.textContent =
                "No messages yet. Be the first to share some love! 🌷";
            return;
        }

        data.forEach(function (item) {

            const card = document.createElement("div");
            card.className = "community-message";

            const name = document.createElement("h4");
            name.textContent = item.fan_name;

            const message = document.createElement("p");
            message.textContent = item.message;

            const date = document.createElement("small");
            date.textContent = new Date(item.created_at).toLocaleString();

            card.appendChild(name);
            card.appendChild(message);
            card.appendChild(date);

            messagesContainer.appendChild(card);
        });

    } catch (error) {
        console.error("Community loading error:", error);
        messagesContainer.textContent =
            "Unable to load fan messages. Please refresh the page.";
    }
}

// FAN PHOTO WALL

function initializePhotoWall() {

    const form = document.getElementById("photoUploadForm");
    const gallery = document.getElementById("fanPhotoGallery");
    const status = document.getElementById("photoUploadStatus");

    if (!form || !gallery) return;

    if (!supabaseClient) {
        gallery.textContent =
            "Supabase could not load. Please check your connection.";
        return;
    }

    loadFanPhotos();

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const nameInput = document.getElementById("photoFanName");
        const captionInput = document.getElementById("photoCaption");
        const photoInput = document.getElementById("fanPhoto");
        const submitButton = document.getElementById("photoUploadButton");

        const fanName = nameInput.value.trim();
        const caption = captionInput.value.trim();
        const photo = photoInput.files[0];

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        if (!fanName || !caption || !photo) {
            status.textContent = "Please complete all fields and choose a photo.";
            return;
        }

        if (fanName.length > 30 || caption.length > 300) {
            status.textContent = "Your name or caption is too long.";
            return;
        }

        if (!allowedTypes.includes(photo.type)) {
            status.textContent =
                "Please choose a JPG, PNG, WEBP, or GIF image.";
            return;
        }

        if (photo.size > 50 * 1024 * 1024) {
    status.textContent =
        "Your photo is too large. Maximum size is 50 MB.";
    return;
}

        submitButton.disabled = true;
        status.textContent = "Uploading your photo... Please wait.";

        let uploadedFilePath = null;

        try {

            const fileExtension = photo.type === "image/jpeg"
                ? "jpg"
                : photo.type.split("/")[1];

            const fileName =
                `${Date.now()}-${crypto.randomUUID()}.${fileExtension}`;

            uploadedFilePath = fileName;

            const { error: uploadError } = await supabaseClient
                .storage
                .from("fan-photos")
                .upload(fileName, photo, {
                    contentType: photo.type,
                    upsert: false
                });

            if (uploadError) throw uploadError;

            const { data: publicData } = supabaseClient
                .storage
                .from("fan-photos")
                .getPublicUrl(fileName);

            const photoUrl = publicData.publicUrl;

            const { error: insertError } = await supabaseClient
                .from("community_messages")
                .insert({
                    fan_name: fanName,
                    message: caption,
                    photo_url: photoUrl
                });

            if (insertError) {
                await supabaseClient
                    .storage
                    .from("fan-photos")
                    .remove([uploadedFilePath]);

                throw insertError;
            }

            form.reset();

            status.textContent =
                "Your photo has been shared successfully! 💚💗";

            await loadFanPhotos();

        } catch (error) {
            console.error("Photo upload error:", error);

            status.textContent =
                error.message || "Unable to upload your photo. Please try again.";
        } finally {
            submitButton.disabled = false;
        }
    });
}

// LOAD FAN PHOTOS

async function loadFanPhotos() {

    const gallery = document.getElementById("fanPhotoGallery");

    if (!supabaseClient || !gallery) return;

    gallery.textContent = "Loading fan photos...";

    try {

        const { data, error } = await supabaseClient
            .from("community_messages")
            .select("id, fan_name, message, photo_url, created_at")
            .not("photo_url", "is", null)
            .order("created_at", { ascending: false })
            .limit(60);

        if (error) throw error;

        gallery.replaceChildren();

        if (!data || data.length === 0) {
            gallery.textContent =
                "No fan photos yet. Be the first to share a memory! 🌷";
            return;
        }

        data.forEach(function (item) {

            const card = document.createElement("article");
            card.className = "fan-photo-card";

            const image = document.createElement("img");
            image.src = item.photo_url;
            image.alt = "Photo shared by " + item.fan_name;
            image.loading = "lazy";

            image.addEventListener("error", function () {
                image.alt = "Photo could not be loaded";
                image.classList.add("photo-load-error");
            });

            const details = document.createElement("div");
            details.className = "fan-photo-details";

            const name = document.createElement("h4");
            name.textContent = item.fan_name;

            const caption = document.createElement("p");
            caption.textContent = item.message;

            const date = document.createElement("small");
            date.textContent =
                new Date(item.created_at).toLocaleDateString();

            details.appendChild(name);
            details.appendChild(caption);
            details.appendChild(date);

            card.appendChild(image);
            card.appendChild(details);

            gallery.appendChild(card);
        });

    } catch (error) {
        console.error("Fan photo loading error:", error);

        gallery.textContent =
            "Unable to load fan photos. Please refresh the page.";
    }
}
