/* ==========================================================================
   Himalayan Bites London — Shared UI, Theme, Carousel, Tabs & Reviews
   ========================================================================== */
$(document).ready(function () {
  var THEME_KEY = "hb_london_theme";
  var WISHLIST_KEY = "hb_london_wishlist";
  var REVIEWS_KEY = "hb_london_reviews";

  // 1. Theme Persistence
  function applyTheme(theme) {
    var mode = theme === "day" ? "day" : "night";
    $("html").attr("data-theme", mode);
    localStorage.setItem(THEME_KEY, mode);
    var isDay = mode === "day";
    $("#theme-toggle-btn")
      .attr("aria-pressed", isDay ? "true" : "false")
      .text(isDay ? "Night Mode" : "Day Mode");
  }

  applyTheme(localStorage.getItem(THEME_KEY) || "night");

  $("#theme-toggle-btn").on("click", function () {
    var current = $("html").attr("data-theme") || "night";
    applyTheme(current === "night" ? "day" : "night");
  });

  // 2. Tasting Wishlist Persistence
  function getWishlist() {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
    } catch (e) {
      return [];
    }
  }

  function saveWishlist(list) {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
    updateWishlistUI();
  }

  function updateWishlistUI() {
    var list = getWishlist();
    $("#wishlist-count, .wishlist-count-display").text(list.length);

    if ($("#wishlist-banner").length) {
      if (list.length > 0) {
        $("#wishlist-banner").show();
        var itemsHtml = list.map(function (item) {
          return "<li>" + $("<div>").text(item).html() + "</li>";
        }).join("");
        $("#wishlist-items-preview").html(itemsHtml);
      } else {
        $("#wishlist-banner").hide();
        $("#wishlist-items-preview").empty();
      }
    }
  }

  updateWishlistUI();

  $(document).on("click", ".add-wishlist-btn", function () {
    var dish = $(this).data("dish");
    if (!dish) return;
    var list = getWishlist();
    if (list.indexOf(dish) === -1) {
      list.push(dish);
      saveWishlist(list);
    }
    var $btn = $(this);
    var origText = $btn.text();
    $btn.text("Added ✓");
    setTimeout(function () {
      $btn.text(origText);
    }, 1200);
  });

  $("#clear-wishlist-btn").on("click", function () {
    saveWishlist([]);
  });

  // 3. Top Sales Horizontal Scroll Buttons
  $("#scroll-right-btn").on("click", function () {
    var track = document.getElementById("top-sales-track");
    if (track) track.scrollBy({ left: 320, behavior: "smooth" });
  });

  $("#scroll-left-btn").on("click", function () {
    var track = document.getElementById("top-sales-track");
    if (track) track.scrollBy({ left: -320, behavior: "smooth" });
  });

  // 4. Thali Details Toggle (Home)
  $("#toggle-thali-btn").on("click", function () {
    var expanded = $(this).attr("aria-expanded") === "true";
    $("#thali-details").slideToggle(220);
    $(this)
      .attr("aria-expanded", !expanded)
      .text(!expanded ? "Hide Thali Components" : "Reveal Thali Components");
  });

  // 5. History Eras Tabs & Next Era Button (About)
  function activateEra(eraId) {
    $(".era-btn").removeClass("active").attr("aria-selected", "false");
    $('.era-btn[data-era="' + eraId + '"]').addClass("active").attr("aria-selected", "true");
    $(".era-panel").removeClass("active-panel");
    $("#" + eraId).addClass("active-panel");
  }

  $(".era-btn").on("click", function () {
    var eraId = $(this).data("era");
    if (eraId) activateEra(eraId);
  });

  $("#next-era-btn").on("click", function () {
    var eras = ["era-1", "era-2", "era-3", "era-4"];
    var currentId = $(".era-panel.active-panel").attr("id") || "era-1";
    var nextIdx = (eras.indexOf(currentId) + 1) % eras.length;
    activateEra(eras[nextIdx]);
  });

  // Step-by-step Heritage Notes Reveal (About)
  var noteStep = 0;
  $("#reveal-next-note-btn").on("click", function () {
    if (noteStep < 3) {
      noteStep++;
      $("#heritage-note-" + noteStep).slideDown(220);
      $(this).text("Reveal Next Heritage Note (" + noteStep + " / 3)");
    }
    if (noteStep === 3) {
      $(this).text("All Heritage Notes Revealed (3 / 3)");
    }
  });

  // 6. Menu Category Filtering (Menu)
  $(".filter-btn").on("click", function () {
    var category = $(this).data("filter");
    $(".filter-btn").removeClass("active");
    $(this).addClass("active");

    if (category === "all") {
      $(".menu-item-card").fadeIn(150);
    } else {
      $(".menu-item-card").hide();
      $('.menu-item-card[data-category="' + category + '"]').fadeIn(150);
    }
  });

  // 7. Directions Toggle (Contact)
  $("#toggle-directions-btn").on("click", function () {
    var expanded = $(this).attr("aria-expanded") === "true";
    $("#directions-panel").slideToggle(200);
    $(this)
      .attr("aria-expanded", !expanded)
      .text(!expanded ? "Hide Tube & Map Guide" : "Show Tube & Map Guide");
  });

  // 8. Contact Form Validation
  $("#contact-form").on("submit", function (e) {
    e.preventDefault();
    var valid = true;
    $(".error-message").text("");
    $("#contact-alert").empty();

    var name = $.trim($("#contact-name").val());
    var email = $.trim($("#contact-email").val());
    var message = $.trim($("#contact-message").val());

    if (name.length < 2) {
      $("#err-contact-name").text("Please enter your name.");
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      $("#err-contact-email").text("Please enter a valid email address.");
      valid = false;
    }
    if (message.length < 10) {
      $("#err-contact-message").text("Message must be at least 10 characters.");
      valid = false;
    }

    if (valid) {
      $("#contact-alert").html('<div class="alert alert-success small">Thank you! Your message to our Fitzrovia team has been recorded.</div>');
      this.reset();
    }
  });

  // 9. Reviews Persistence & Form (Reviews)
  function getStoredReviews() {
    try {
      return JSON.parse(localStorage.getItem(REVIEWS_KEY) || "[]");
    } catch (e) {
      return [];
    }
  }

  function renderStoredReviews() {
    var reviews = getStoredReviews();
    $(".dynamic-review-card").remove();
    reviews.forEach(function (r) {
      var initials = r.name.split(" ").map(function (w) { return w[0] || ""; }).join("").slice(0, 2).toUpperCase() || "HB";
      var stars = "★".repeat(Number(r.rating) || 5);
      var cardHtml =
        '<article class="feature-card mb-3 dynamic-review-card">' +
          '<div class="d-flex justify-content-between align-items-start gap-3 mb-2">' +
            '<div class="d-flex align-items-center gap-3">' +
              '<span class="reviewer-avatar" aria-hidden="true">' + $("<div>").text(initials).html() + '</span>' +
              '<div><h3 class="h6 mb-1">' + $("<div>").text(r.name).html() + '</h3><span class="dietary-tag">Guest Submission</span></div>' +
            '</div>' +
            '<div class="text-end"><span class="menu-price small d-block">' + stars + '</span></div>' +
          '</div>' +
          '<p class="small mb-0">' + $("<div>").text(r.comment).html() + '</p>' +
        '</article>';
      $("#reviews-feed").prepend(cardHtml);
    });
  }

  renderStoredReviews();

  $("#review-form").on("submit", function (e) {
    e.preventDefault();
    var name = $.trim($("#rev-name").val());
    var rating = $("#rev-rating").val();
    var comment = $.trim($("#rev-comment").val());

    if (name.length < 2 || comment.length < 5) {
      $("#rev-status").html('<div class="alert alert-danger small">Please enter your name and a short review (at least 5 characters).</div>');
      return;
    }

    var reviews = getStoredReviews();
    reviews.unshift({ name: name, rating: rating, comment: comment });
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
    renderStoredReviews();
    this.reset();
    $("#rev-status").html('<div class="alert alert-success small">Review posted and saved locally!</div>');
  });
});
