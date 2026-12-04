
document.addEventListener("DOMContentLoaded", () => {

  // ТЕКУЩИЙ ГОД
  const yearElement = document.getElementById("current-year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }


  // МОБИЛЬНОЕ МЕНЮ
  const menuToggle = document.getElementById("menu-toggle");
  const navigation = document.getElementById("navigation");

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      navigation.classList.toggle("active");
    });

    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navigation.classList.remove("active");
      });
    });
  }


  // ОТЗЫВЫ
  const reviewsContainer = document.getElementById("reviews-container");
  const reviewForm = document.getElementById("review-form");
  const reviewName = document.getElementById("review-name");
  const reviewContent = document.getElementById("review-content");
  const reviewMessage = document.getElementById("review-message");

  const db = window.supabaseClient;

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  // ЗАГРУЗКА ОПУБЛИКОВАННЫХ ОТЗЫВОВ
  async function loadReviews() {
    if (!reviewsContainer || !db) return;

    const { data: reviews, error } = await db
      .from("reviews")
      .select("author_name, content, created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Ошибка загрузки отзывов:", error);
      reviewsContainer.innerHTML =
        '<div class="reviews-empty">Не удалось загрузить отзывы.</div>';
      return;
    }

    if (!reviews.length) {
      reviewsContainer.innerHTML = `
        <div class="reviews-empty">
          Здесь появятся отзывы наших путешественников.
        </div>
      `;
      return;
    }

    reviewsContainer.innerHTML = reviews.map(review => `
      <article class="review-card">
        <h3>${escapeHTML(review.author_name)}</h3>
        <p>${escapeHTML(review.content)}</p>
      </article>
    `).join("");
  }

  loadReviews();


  // ОТПРАВКА НОВОГО ОТЗЫВА
  if (reviewForm) {
    reviewForm.addEventListener("submit", async event => {
      event.preventDefault();

      if (!db) {
        reviewMessage.textContent = "Не удалось подключиться к базе данных.";
        return;
      }

      const name = reviewName.value.trim();
      const content = reviewContent.value.trim();

      if (!name || !content) {
        reviewMessage.textContent = "Заполните оба поля.";
        return;
      }

      const submitButton = reviewForm.querySelector('button[type="submit"]');
      submitButton.disabled = true;
      submitButton.textContent = "Отправляем...";

      const { error } = await db
        .from("reviews")
        .insert([{
          author_name: name,
          content: content,
          status: "pending"
        }]);

      submitButton.disabled = false;
      submitButton.textContent = "Отправить отзыв";

      if (error) {
        console.error("Ошибка отправки отзыва:", error);
        reviewMessage.textContent =
          "Не удалось отправить отзыв. Попробуйте позже.";
        return;
      }

      reviewForm.reset();
      reviewMessage.textContent =
        "Спасибо! Отзыв отправлен и появится после проверки.";
    });
  }

});
