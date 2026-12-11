/**
 * ADDA & BITES — Frontend-Only Table Reservation
 */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("reservation-form");
  const dateInput = document.getElementById("res-date");
  const timeInput = document.getElementById("res-time");
  const guestsInput = document.getElementById("res-guests");
  const errorBox = document.getElementById("res-error");
  const confirmHost = document.getElementById("res-confirmation");
  if (!form || !dateInput) return;

  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const todayStr = `${yyyy}-${mm}-${dd}`;
  dateInput.min = todayStr;
  if (!dateInput.value) dateInput.value = todayStr;

  function showError(msg) {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.hidden = !msg;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    showError("");

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const chosenDate = dateInput.value;
    if (chosenDate < todayStr) {
      showError("Please choose today or a future date.");
      return;
    }

    const chosenTime = timeInput.value;
    if (chosenTime < "11:00" || chosenTime > "23:30") {
      showError("Opening hours are 11:00 AM to 11:30 PM. Please select a time within those hours.");
      return;
    }

    const guests = Number(guestsInput.value);
    if (!Number.isFinite(guests) || guests < 1 || guests > 20) {
      showError("Guest count must be between 1 and 20.");
      return;
    }

    const payload = {
      name: document.getElementById("res-name").value.trim(),
      phone: document.getElementById("res-phone").value.trim(),
      email: document.getElementById("res-email").value.trim(),
      date: chosenDate,
      time: chosenTime,
      guests,
      seating: document.getElementById("res-seating").value,
      occasion: document.getElementById("res-occasion").value,
      requests: document.getElementById("res-notes").value.trim()
    };

    const saved = await window.AddaAPI.createReservation(payload);
    form.hidden = true;
    if (confirmHost) {
      const esc = window.AddaUI.escapeHtml;
      confirmHost.hidden = false;
      confirmHost.innerHTML = `
        <div class="demo-confirm-card">
          <h2>Reservation Request Recorded Locally</h2>
          <p class="confirm-id">Reference ID: <strong>${esc(saved.id)}</strong></p>
          <p class="confirm-disclaimer">Note: This request was saved locally in your browser and has <strong>not</strong> been sent to a real restaurant or guaranteed a table.</p>
          <div class="confirm-details">
            <div><span>Guest</span><strong>${esc(saved.name)} (${saved.guests} Guests)</strong></div>
            <div><span>Date &amp; Time</span><strong>${esc(saved.date)} at ${esc(saved.time)}</strong></div>
            <div><span>Seating</span><strong>${esc(saved.seating)}</strong></div>
            <div><span>Occasion</span><strong>${esc(saved.occasion)}</strong></div>
          </div>
          <div class="confirm-actions">
            <button type="button" class="btn btn--primary" id="new-res-btn">Make Another Request</button>
            <a href="menu.html" class="btn btn--secondary">Explore Menu</a>
          </div>
        </div>
      `;
      document.getElementById("new-res-btn")?.addEventListener("click", () => {
        confirmHost.hidden = true;
        form.hidden = false;
        form.reset();
        dateInput.value = todayStr;
      });
    }
  });
});
