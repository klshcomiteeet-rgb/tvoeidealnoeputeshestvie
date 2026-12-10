
document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // ТЕКУЩИЙ ГОД
  // ==========================================

  const yearElement = document.getElementById("current-year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }


  // ==========================================
  // МОБИЛЬНОЕ МЕНЮ
  // ==========================================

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


  // ==========================================
  // НАСТРОЙКИ ОТЗЫВОВ
  // ==========================================

  const reviewsContainer = document.getElementById("reviews-container");
  const reviewForm = document.getElementById("review-form");
  const reviewContent = document.getElementById("review-content");
  const reviewMessage = document.getElementById("review-message");

  const db = window.supabaseClient;


  // Защита текста от HTML-вставок
  function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);

  }


  // ==========================================
  // ЗАГРУЗКА ОПУБЛИКОВАННЫХ ОТЗЫВОВ
  // ==========================================

  async function loadReviews() {

    if (!reviewsContainer) return;

    if (!db) {

      reviewsContainer.innerHTML = `
        <div class="reviews-empty">
          Сейчас не удалось загрузить отзывы.
        </div>
      `;

      console.error("Supabase не подключён.");
      return;

    }

    const { data: reviews, error } = await db
      .from("reviews")
      .select("content, created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (error) {

      console.error("Ошибка загрузки отзывов:", error);

      reviewsContainer.innerHTML = `
        <div class="reviews-empty">
          Не удалось загрузить отзывы.
        </div>
      `;

      return;

    }

    if (!reviews || reviews.length === 0) {

      reviewsContainer.innerHTML = `
        <div class="reviews-empty">
          Здесь появятся отзывы наших путешественников.
        </div>
      `;

      return;

    }

    reviewsContainer.innerHTML = reviews.map(review => `

      <article class="review-card">

        <p>${escapeHTML(review.content)}</p>

        <span class="review-anonymous">
          Анонимный отзыв
        </span>

      </article>

    `).join("");

  }


  // Загружаем отзывы при открытии страницы
  loadReviews();


  // ==========================================
  // ОТПРАВКА АНОНИМНОГО ОТЗЫВА
  // ==========================================

  if (reviewForm) {

    reviewForm.addEventListener("submit", async event => {

      event.preventDefault();

      if (!db) {

        if (reviewMessage) {
          reviewMessage.textContent =
            "Не удалось подключиться к базе данных.";
        }

        return;

      }

      const content = reviewContent
        ? reviewContent.value.trim()
        : "";

      if (!content) {

        if (reviewMessage) {
          reviewMessage.textContent =
            "Пожалуйста, напишите текст отзыва.";
        }

        return;

      }

      if (content.length > 2000) {

        if (reviewMessage) {
          reviewMessage.textContent =
            "Отзыв не должен превышать 2000 символов.";
        }

        return;

      }

      const submitButton = reviewForm.querySelector(
        'button[type="submit"]'
      );

      if (!submitButton) return;

      submitButton.disabled = true;
      submitButton.textContent = "Отправляем...";

      if (reviewMessage) {
        reviewMessage.textContent = "";
      }

      try {

        const { error } = await db
          .from("reviews")
          .insert([{
            author_name: "Анонимно",
            content: content,
            status: "pending"
          }]);

        if (error) {
          throw error;
        }

        reviewForm.reset();

        if (reviewMessage) {
          reviewMessage.textContent =
            "Спасибо! Отзыв отправлен анонимно и появится после проверки.";
        }

      } catch (error) {

        console.error("Ошибка отправки отзыва:", error);

        if (reviewMessage) {
          reviewMessage.textContent =
            "Не удалось отправить отзыв. Попробуйте позже.";
        }

      } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Отправить отзыв";

      }

    });

  }

});
