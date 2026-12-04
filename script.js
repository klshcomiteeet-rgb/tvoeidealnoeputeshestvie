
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

  if (reviewsContainer && reviewsContainer.children.length === 0) {
    reviewsContainer.innerHTML = `
      <div class="reviews-empty">
        Здесь появятся отзывы наших путешественников.
      </div>
    `;
  }

});
