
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

    // COMMUNITY INITIALIZATION

    initializeCommunity();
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

    if (!window.supabase) {
        messagesContainer.textContent =
            "Supabase could not load. Please check your connection.";
        return;
    }

    supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_KEY
    );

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
