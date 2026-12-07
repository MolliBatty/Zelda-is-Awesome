
function readForm() {
    return {
        name: form.elements.name.value,
        rating: form.elements.rating.value,
        played: form.elements.played.value,
        text: form.elements.text.value,
        recommend: form.elements.recommend.checked,
    };
}

function paintError(field, message) {
    const input = form.elements[field];
    document.getElementById(`${field}-error`).textContent = message ?? "";
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
}

function setupForm() {
    form.elements.played.max = todayISO();

    // Validate a single field when the user leaves it.
    for (const field of FIELDS) {
        form.elements[field].addEventListener("blur", () => {
            paintError(field, validateReview(readForm())[field]);
        });
        form.elements[field].addEventListener("input", () => {
            if (form.elements[field].getAttribute("aria-invalid")) {
                paintError(field, validateReview(readForm())[field]);
            }
        });
    }

    form.elements.text.addEventListener("input", () => {
        textCount.textContent = `${form.elements.text.value.length} / 500`;
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        formStatus.className = "form-status";

        const data = readForm();
        const errors = validateReview(data);
        FIELDS.forEach((f) => paintError(f, errors[f]));

        const firstBad = FIELDS.find((f) => errors[f]);
        if (firstBad) {
            formStatus.textContent = "Please fix the highlighted fields.";
            formStatus.classList.add("is-error");
            form.elements[firstBad].focus();
            return;
        }

        const saved = addReview(gameId, {
            name: data.name.trim(),
            rating: Number(data.rating),
            played: data.played,
            text: data.text.trim(),
            recommend: data.recommend,
        });

        if (!saved) {
            formStatus.textContent = "Couldn't save your review (browser storage is unavailable).";
            formStatus.classList.add("is-error");
            return;
        }

        form.reset();
        textCount.textContent = "0 / 500";
        formStatus.textContent = "Review saved! Thanks, hero.";
        formStatus.classList.add("is-success");
        renderReviews();
    });
}

/* ---------- Init ---------- */

async function init() {
    if (!gameId) {
        showStatus(detail, "No game selected. Pick one from the menu or go back home.", { error: true });
        reviewsSection.hidden = true;
        return;
    }

    showStatus(detail, "Loading game…", { loading: true });

    try {
        const [game, games] = await Promise.all([fetchGameById(gameId), fetchGames()]);
        initDropdown(games);

        if (!game) {
            showStatus(detail, "We couldn't find that game. It may have been lost in the Lost Woods.", { error: true });
            reviewsSection.hidden = true;
            return;
        }

        renderGame(game);
        setupForm();
        renderReviews();
    } catch (error) {
        console.error(error);
        showStatus(detail, "Couldn't reach Hyrule. Check your connection and refresh.", { error: true });
        reviewsSection.hidden = true;
    }
}

init();
