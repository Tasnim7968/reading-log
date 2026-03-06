const STORAGE_KEY = "readingLogBooks";

let books = loadBooks();

const titleInput = document.getElementById("title");
const authorInput = document.getElementById("author");
const genreInput = document.getElementById("genre");
const statusInput = document.getElementById("status");
const seriesInput = document.getElementById("series");
const notesInput = document.getElementById("notes");
const addBookBtn = document.getElementById("addBookBtn");

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const filterStatus = document.getElementById("filterStatus");

const bookList = document.getElementById("bookList");
const emptyState = document.getElementById("emptyState");
const bookCount = document.getElementById("bookCount");
const groupSummary = document.getElementById("groupSummary");
const formMessage = document.getElementById("formMessage");
const celebrationBanner = document.getElementById("celebrationBanner");

addBookBtn.addEventListener("click", addBook);
searchInput.addEventListener("input", renderBooks);
sortSelect.addEventListener("change", renderBooks);
filterStatus.addEventListener("change", renderBooks);

renderBooks();

function loadBooks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : getStarterBooks();
}

function saveBooks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

function getStarterBooks() {
  return [
    {
      id: crypto.randomUUID(),
      title: "The Hobbit",
      author: "J.R.R. Tolkien",
      genre: "Fantasy",
      status: "Completed",
      notes: "Classic fantasy adventure.",
      rating: 5,
      series: "Middle-earth"
    },
    {
      id: crypto.randomUUID(),
      title: "Atomic Habits",
      author: "James Clear",
      genre: "Self-Help",
      status: "Reading",
      notes: "Helpful ideas about building habits.",
      rating: 4,
      series: ""
    }
  ];
}

function showFormMessage(message, type = "danger") {
  formMessage.innerHTML = `<div class="alert alert-${type} mb-0">${message}</div>`;
  setTimeout(() => {
    formMessage.innerHTML = "";
  }, 2500);
}

function addBook() {
  const title = titleInput.value.trim();
  const author = authorInput.value.trim();
  const genre = genreInput.value.trim();
  const status = statusInput.value;
  const series = seriesInput.value.trim();
  const notes = notesInput.value.trim();

  if (!title || !author || !genre) {
    showFormMessage("Please fill in title, author, and genre.");
    return;
  }

  const newBook = {
    id: crypto.randomUUID(),
    title,
    author,
    genre,
    status,
    notes,
    rating: 0,
    series
  };

  books.push(newBook);
  saveBooks();
  clearForm();
  renderBooks();
  showFormMessage("Book added successfully.", "success");

  if (status === "Completed") {
    celebrateCompletion();
  }
}

function clearForm() {
  titleInput.value = "";
  authorInput.value = "";
  genreInput.value = "";
  statusInput.value = "To Read";
  seriesInput.value = "";
  notesInput.value = "";
}

function renderBooks() {
  let filteredBooks = [...books];

  const searchText = searchInput.value.trim().toLowerCase();
  const selectedStatus = filterStatus.value;
  const sortValue = sortSelect.value;

  if (searchText) {
    filteredBooks = filteredBooks.filter((book) =>
      book.title.toLowerCase().includes(searchText) ||
      book.author.toLowerCase().includes(searchText)
    );
  }

  if (selectedStatus !== "All") {
    filteredBooks = filteredBooks.filter((book) => book.status === selectedStatus);
  }

  filteredBooks.sort((a, b) => {
    switch (sortValue) {
      case "title":
        return a.title.localeCompare(b.title);
      case "author":
        return a.author.localeCompare(b.author);
      case "genre":
        return a.genre.localeCompare(b.genre);
      case "status":
        return a.status.localeCompare(b.status);
      case "ratingHigh":
        return b.rating - a.rating;
      case "ratingLow":
        return a.rating - b.rating;
      default:
        return 0;
    }
  });

  bookList.innerHTML = "";

  if (filteredBooks.length === 0) {
    emptyState.classList.remove("d-none");
  } else {
    emptyState.classList.add("d-none");
  }

  filteredBooks.forEach((book) => {
    const col = document.createElement("div");
    col.className = "col-12 col-md-6 col-lg-4";

    col.innerHTML = `
      <div class="card book-card shadow-sm">
        <div class="cover-wrapper">
          ${getCoverHTML(book)}
        </div>
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <h3 class="h5 mb-0">${escapeHtml(book.title)}</h3>
            ${getStatusBadge(book.status)}
          </div>

          <p class="book-meta mb-1"><strong>Author:</strong> ${escapeHtml(book.author)}</p>
          <p class="book-meta mb-1"><strong>Genre:</strong> ${escapeHtml(book.genre)}</p>
          <p class="book-meta mb-1"><strong>Series/Group:</strong> ${escapeHtml(book.series || "None")}</p>

          <div class="notes-box mt-2 mb-3">
            <strong>Notes:</strong><br>
            ${escapeHtml(book.notes || "No notes added.")}
          </div>

          <div class="mb-3">
            <strong>Rating:</strong>
            <div>${renderStars(book.id, book.rating)}</div>
          </div>

          <div class="mb-3">
            <label for="status-${book.id}" class="form-label mb-1"><strong>Change Status</strong></label>
            <select id="status-${book.id}" class="form-select" onchange="updateStatus('${book.id}', this.value)">
              <option value="To Read" ${book.status === "To Read" ? "selected" : ""}>To Read</option>
              <option value="Reading" ${book.status === "Reading" ? "selected" : ""}>Reading</option>
              <option value="Completed" ${book.status === "Completed" ? "selected" : ""}>Completed</option>
            </select>
          </div>

          <div class="mt-auto d-flex gap-2 flex-wrap">
            <button class="btn btn-outline-danger btn-sm" onclick="deleteBook('${book.id}')">Delete</button>
          </div>
        </div>
      </div>
    `;

    bookList.appendChild(col);
  });

  bookCount.textContent = `${filteredBooks.length} book${filteredBooks.length === 1 ? "" : "s"}`;
  renderGroupSummary();
}

function getCoverHTML(book) {
  const title = encodeURIComponent(book.title);
  const author = encodeURIComponent(book.author);

  const openLibraryUrl = `https://covers.openlibrary.org/b/title/${title}-L.jpg`;

  return `
    <img
      src="${openLibraryUrl}"
      alt="Cover for ${escapeHtml(book.title)}"
      onerror="this.onerror=null; this.outerHTML='<div class=&quot;no-cover&quot;>No cover found<br><small>${escapeHtml(book.title)}</small></div>';"
    />
  `;
}

function getStatusBadge(status) {
  if (status === "Completed") {
    return `<span class="status-badge status-completed">Completed</span>`;
  }
  if (status === "Reading") {
    return `<span class="status-badge status-reading">Reading</span>`;
  }
  return `<span class="status-badge status-to-read">To Read</span>`;
}

function renderStars(bookId, currentRating) {
  let stars = "";
  for (let i = 1; i <= 5; i++) {
    stars += `
      <button
        class="star-btn ${i <= currentRating ? "" : "inactive"}"
        onclick="updateRating('${bookId}', ${i})"
        aria-label="Rate ${i} star${i > 1 ? "s" : ""}"
        title="Rate ${i} star${i > 1 ? "s" : ""}"
      >★</button>
    `;
  }
  return stars;
}

function updateRating(bookId, rating) {
  const book = books.find((b) => b.id === bookId);
  if (!book) return;

  book.rating = rating;
  saveBooks();
  renderBooks();
}

function updateStatus(bookId, newStatus) {
  const book = books.find((b) => b.id === bookId);
  if (!book) return;

  const oldStatus = book.status;
  book.status = newStatus;
  saveBooks();
  renderBooks();

  if (oldStatus !== "Completed" && newStatus === "Completed") {
    celebrateCompletion();
  }
}

function deleteBook(bookId) {
  books = books.filter((book) => book.id !== bookId);
  saveBooks();
  renderBooks();
}

function renderGroupSummary() {
  const grouped = {};

  books.forEach((book) => {
    const key = book.series.trim() || book.author.trim();
    if (!key) return;

    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(book);
  });

  const groupKeys = Object.keys(grouped);
  groupSummary.innerHTML = "";

  if (groupKeys.length === 0) {
    groupSummary.innerHTML = `<p class="text-muted mb-0">No groups yet.</p>`;
    return;
  }

  groupKeys.forEach((key) => {
    const groupBooks = grouped[key];
    const ratedBooks = groupBooks.filter((book) => book.rating > 0);
    const average =
      ratedBooks.length > 0
        ? (
            ratedBooks.reduce((sum, book) => sum + book.rating, 0) / ratedBooks.length
          ).toFixed(1)
        : "No ratings";

    const col = document.createElement("div");
    col.className = "col-12 col-md-6 col-lg-4";

    col.innerHTML = `
      <div class="group-card h-100">
        <h3 class="h6 mb-2">${escapeHtml(key)}</h3>
        <p class="mb-1"><strong>Books in group:</strong> ${groupBooks.length}</p>
        <p class="mb-0"><strong>Average rating:</strong> ${average === "No ratings" ? average : "⭐ " + average}</p>
      </div>
    `;

    groupSummary.appendChild(col);
  });
}

function celebrateCompletion() {
  celebrationBanner.classList.remove("d-none");

  createConfetti();

  setTimeout(() => {
    celebrationBanner.classList.add("d-none");
  }, 2500);
}

function createConfetti() {
  const colors = ["#f59e0b", "#ef4444", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"];

  for (let i = 0; i < 24; i++) {
    const confetti = document.createElement("div");
    confetti.className = "confetti";
    confetti.style.left = `${Math.random() * 100}vw`;
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
    confetti.style.animationDelay = `${Math.random() * 0.4}s`;
    confetti.style.width = `${8 + Math.random() * 6}px`;
    confetti.style.height = `${12 + Math.random() * 10}px`;

    document.body.appendChild(confetti);

    setTimeout(() => {
      confetti.remove();
    }, 3000);
  }
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}