// game.js  (detail page)
// Reads ?id=... from the URL, shows that game, and hosts the review form.

import { fetchGames, fetchGameById } from "./api.js";
import { isFavorite, toggleFavorite } from "./favorites.js";
import { initDropdown } from "./dropdown.js";
import { addReview, deleteReview, getReviews, todayISO, validateReview } from "./reviews.js";
import { el, formatDate, showStatus } from "./ui.js";

const detail = document.getElementById("game-detail");
const reviewsSection = document.getElementById("reviews-section");
const form = document.getElementById("review-form");
const formStatus = document.getElementById("form-status");
const reviewList = document.getElementById("reviews-list");
const reviewSummary = document.getElementById("review-summary");
const textCount = document.getElementById("text-count");

const FIELDS = ["name", "rating", "played", "text"];
const gameId = new URLSearchParams(window.location.search).get("id");

const gameImages = {
    "ocarina-of-time": "images/ocarina-of-time.webp",
    "breath-of-the-wild": "images/breath-of-the-wild.webp",
    "tears-of-the-kingdom": "images/tears-of-the-kingdom.webp",
};

/* ---------- Game details ---------- */

function renderGame(game) {
    document.title = `${game.name} | Zelda is Awesome`;

    const favButton = el("button", { type: "button", class: "btn fav-wide" });
    const paintFav = () => {
        const fav = isFavorite(game.id);
        favButton.setAttribute("aria-pressed", String(fav));
        favButton.textContent = fav ? "♥ Favorited" : "♡ Add to favorites";
    };
    favButton.addEventListener("click", () => {
        toggleFavorite(game.id);
        paintFav();
    });
    paintFav();

    const imagePath = gameImages[game.id] ?? "images/game-placeholder.webp";

    const gameImage = el("img", {
        class: "game-cover",
        src: imagePath,
        alt: `Cover art for ${game.name}`,
    });

    const gameInfo = el(
        "div",
        { class: "game-info" },
        el("h2", { id: "game-title", text: game.name }),
        el(
            "dl",
            { class: "facts" },
            el("div", {}, el("dt", { text: "Released" }), el("dd", { text: formatDate(game.released_date) })),
            el("div", {}, el("dt", { text: "Developer" }), el("dd", { text: game.developer || "Unknown" })),
            el("div", {}, el("dt", { text: "Publisher" }), el("dd", { text: game.publisher || "Unknown" }))
        ),
        el("p", { text: game.description || "No description available." }),
        favButton
    );

    detail.replaceChildren(
        el("a", { class: "back-link", href: "index.html", text: "← Back to all games" }),
        el("div", { class: "game-layout" }, gameInfo, gameImage)
    );
}

/* ---------- Reviews ---------- */

function stars(n) {
    return "★".repeat(n) + "☆".repeat(5 - n);
}

function renderReviews() {
    const reviews = getReviews(gameId);

    if (!reviews.length) {
        reviewSummary.textContent = "No reviews yet. Be the first!";
        reviewList.replaceChildren();
        return;
    }

    const avg = reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length;
    reviewSummary.textContent = `${reviews.length} review${reviews.length === 1 ? "" : "s"} · average ${avg.toFixed(1)} / 5`;

    reviewList.replaceChildren(
        ...reviews.map((review) =>
            el(
                "li",
                { class: "review" },
                el(