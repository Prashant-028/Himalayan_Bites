$(document).ready(function () {
  var BOOKINGS_KEY = "hb_london_bookings";
  var WISHLIST_KEY = "hb_london_wishlist";

  // Set minimum booking date to today
  var todayStr = new Date().toISOString().split("T")[0];
  if ($("#booking-date").length) {
    $("#booking-date").attr("min", todayStr);
  }

  function getBookings() {
    try {
      return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]");
    } catch (e) {
      return [];
    }
  }

  function saveBookings(list) {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
    renderBookings();
  }

  function renderBookings() {
    var $container = $("#confirmed-bookings-list");
    if (!$container.length) return;

    var list = getBookings();
    if (!list.length) {
      $container.html('<p class="small text-muted mb-0">No saved reservations yet. Submit the form to create one.</p>');
      return;
    }

    var html = list.map(function (b, idx) {
      var dishesText = b.dishes && b.dishes.length
        ? '<p class="small mb-1"><strong>Wishlist:</strong> ' + $("<div>").text(b.dishes.join(", ")).html() + '</p>'
        : "";
      var notesText = b.notes
        ? '<p class="small mb-0"><strong>Notes:</strong> ' + $("<div>").text(b.notes).html() + '</p>'
        : "";
      return (
        '<div class="reservation-card">' +
          '<div class="d-flex justify-content-between align-items-start">' +
            '<h3 class="h6 mb-1">' + $("<div>").text(b.name).html() + ' (' + b.guests + ' guests)</h3>' +
            '<button type="button" class="btn btn-sm btn-outline-secondary cancel-booking-btn" data-index="' + idx + '">Cancel</button>' +
          '</div>' +
          '<p class="small mb-1">' + $("<div>").text(b.date + " at " + b.time).html() + '</p>' +
          '<p class="small mb-1">' + $("<div>").text(b.email + " • " + b.phone).html() + '</p>' +
          dishesText +
          notesText +
        '</div>'
      );
    }).join("");

    $container.html(html);
  }

  renderBookings();

  $("#reservation-form").on("submit", function (e) {
    e.preventDefault();
    $(".error-message").text("");
    $("#form-status-alert").empty();

    var name = $.trim($("#guest-name").val());
    var email = $.trim($("#guest-email").val());
    var phone = $.trim($("#guest-phone").val());
    var guests = parseInt($("#guest-count").val(), 10);
    var date = $("#booking-date").val();
    var time = $("#booking-time").val();
    var notes = $.trim($("#special-notes").val());
    var valid = true;

    if (name.length < 2) {
      $("#error-name").text("Please enter your full name.");
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      $("#error-email").text("Please enter a valid email address.");
      valid = false;
    }
    if (!/^[0-9+\s()-]{7,18}$/.test(phone)) {
      $("#error-phone").text("Please enter a valid UK telephone number.");
      valid = false;
    }
    if (isNaN(guests) || guests < 1 || guests > 12) {
      $("#error-guests").text("Guests must be between 1 and 12.");
      valid = false;
    }
    if (!date) {
      $("#error-date").text("Please select a reservation date.");
      valid = false;
    }
    if (!time) {
      $("#error-time").text("Please choose a seating time.");
      valid = false;
    }

    if (!valid) {
      $("#form-status-alert").html('<div class="alert alert-danger small">Please fix the highlighted fields above.</div>');
      return;
    }

    var wishlist = [];
    try {
      wishlist = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
    } catch (e) {}

    var bookings = getBookings();
    bookings.unshift({
      name: name,
      email: email,
      phone: phone,
      guests: guests,
      date: date,
      time: time,
      notes: notes,
      dishes: wishlist
    });
    saveBookings(bookings);

    $("#form-status-alert").html('<div class="alert alert-success small">Table reservation confirmed and saved to your browser!</div>');
    this.reset();
    $("#guest-count").val(2);
    if ($("#booking-date").length) $("#booking-date").attr("min", todayStr);
  });

  $(document).on("click", ".cancel-booking-btn", function () {
    var idx = parseInt($(this).data("index"), 10);
    var bookings = getBookings();
    if (!isNaN(idx) && idx >= 0 && idx < bookings.length) {
      bookings.splice(idx, 1);
      saveBookings(bookings);
    }
  });

  $("#clear-bookings-btn").on("click", function () {
    saveBookings([]);
  });
});
