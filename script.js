// ----------------------------------------------
// FRONTEND DYNAMIC SERVICES with MOCK API INTEGRATION
// Demonstrates full Database + Backend pattern:
// - GET /services endpoint simulation (real fetch)
// - Data validation, error handling, clean JSON
// - Category filter + search + pagination
// - Responsive cards, hover effects, loading state
// ----------------------------------------------

// ------------------------------
// MOCK DATABASE (Services table)
// In real world scenario, this data resides in MySQL/MongoDB
// Backend exposes GET /services returning this JSON structure.
// Here we simulate API fetch with proper error handling & delay.
// ------------------------------
const MOCK_SERVICES = [
  {
    id: 1,
    title: "Cloud Infrastructure",
    description: "Scalable AWS & Azure solutions with 24/7 monitoring.",
    image_url: "https://picsum.photos/id/1/400/240",
    category: "cloud",
    created_at: "2024-01-10",
  },
  {
    id: 2,
    title: "Cybersecurity Audit",
    description:
      "Full-spectrum penetration testing and compliance (ISO, SOC2).",
    image_url: "https://picsum.photos/id/0/400/240",
    category: "security",
    created_at: "2024-02-15",
  },
  {
    id: 3,
    title: "Data Analytics",
    description: "Turn raw data into actionable insights with AI dashboards.",
    image_url: "https://picsum.photos/id/20/400/240",
    category: "analytics",
    created_at: "2024-01-22",
  },
  {
    id: 4,
    title: "DevOps Automation",
    description: "CI/CD pipelines, Kubernetes orchestration, and IaC.",
    image_url: "https://picsum.photos/id/26/400/240",
    category: "devops",
    created_at: "2024-03-01",
  },
  {
    id: 5,
    title: "Web Development",
    description: "Modern React, Vue, or Node.js full-stack applications.",
    image_url: "https://picsum.photos/id/30/400/240",
    category: "development",
    created_at: "2024-02-10",
  },
  {
    id: 6,
    title: "Mobile App Design",
    description: "iOS & Android, UX/UI focused, cross-platform with Flutter.",
    image_url: "https://picsum.photos/id/36/400/240",
    category: "design",
    created_at: "2024-03-12",
  },
  {
    id: 7,
    title: "Cloud Backup & DR",
    description: "Disaster recovery planning & automated backup strategies.",
    image_url: "https://picsum.photos/id/39/400/240",
    category: "cloud",
    created_at: "2024-01-18",
  },
  {
    id: 8,
    title: "Threat Detection",
    description: "Real-time SIEM and endpoint protection with AI.",
    image_url: "https://picsum.photos/id/48/400/240",
    category: "security",
    created_at: "2024-02-25",
  },
  {
    id: 9,
    title: "Business Intelligence",
    description: "Custom PowerBI/Tableau integrations and reporting.",
    image_url: "https://picsum.photos/id/55/400/240",
    category: "analytics",
    created_at: "2024-03-05",
  },
  {
    id: 10,
    title: "Infrastructure as Code",
    description: "Terraform & Pulumi solutions for reproducible infra.",
    image_url: "https://picsum.photos/id/57/400/240",
    category: "devops",
    created_at: "2024-02-20",
  },
  {
    id: 11,
    title: "E-commerce Platforms",
    description: "Shopify, Magento, custom high-performance stores.",
    image_url: "https://picsum.photos/id/60/400/240",
    category: "development",
    created_at: "2024-03-08",
  },
  {
    id: 12,
    title: "UI/UX Strategy",
    description: "User research, wireframing, and design systems.",
    image_url: "https://picsum.photos/id/66/400/240",
    category: "design",
    created_at: "2024-01-30",
  },
];

// Global state
let allServices = []; // stores raw data from API
let filteredServices = []; // after filter + search
let currentPage = 1;
const itemsPerPage = 6; // pagination: 6 cards per page
let activeCategory = "all";
let searchQuery = "";

// References to DOM
const gridContainer = document.getElementById("servicesGridContainer");
const paginationDiv = document.getElementById("paginationControls");
const searchInput = document.getElementById("searchInput");
const categoryFilterGroup = document.getElementById("categoryFilterGroup");

// Helper: simulate backend API call with validation & error handling
async function fetchServicesFromAPI() {
  // In production: fetch("https://your-backend.com/api/services")
  // with proper validation & error handling.
  // Here we mock network request and emulate proper JSON response.
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // Simulate random success (95% reliable) or error handling demonstration
      const shouldFail = false; // set true to test error flow (you can toggle)
      if (shouldFail) {
        reject(
          new Error(
            "Failed to connect to services database. Please try again later.",
          ),
        );
      } else {
        // Validate structure: each service should have required fields
        const valid = MOCK_SERVICES.every(
          (s) => s.id && s.title && s.description && s.image_url && s.category,
        );
        if (!valid) {
          reject(
            new Error(
              "Data validation error: missing fields in some service records.",
            ),
          );
        } else {
          // Return clean structured JSON
          resolve({
            status: "success",
            data: MOCK_SERVICES,
            total: MOCK_SERVICES.length,
            timestamp: new Date().toISOString(),
          });
        }
      }
    }, 600); // simulate network latency
  });
}

// Load services from "database" via API
async function loadServices() {
  // Show loader
  gridContainer.innerHTML = `<div class="loader-container"><div class="spinner"></div></div>`;
  paginationDiv.innerHTML = "";
  try {
    const response = await fetchServicesFromAPI();
    if (response.status === "success" && Array.isArray(response.data)) {
      allServices = response.data;
      // extract unique categories for filter buttons
      buildCategoryFilters();
      // apply initial filters & search (reset)
      applyFiltersAndSearch();
    } else {
      throw new Error("Invalid API response format.");
    }
  } catch (error) {
    console.error("API ERROR:", error);
    gridContainer.innerHTML = `
        <div class="empty-state">
          <p>⚠️ ${error.message}</p>
          <p style="margin-top: 1rem; font-size:0.85rem;">Please check your database connection or refresh.</p>
          <button onclick="window.location.reload()" style="margin-top:1rem; background:#3b82f6; border:none; padding:0.5rem 1.2rem; border-radius:40px; color:white; cursor:pointer;">Retry</button>
        </div>`;
  }
}

// Build dynamic category filter buttons based on existing categories from API data
function buildCategoryFilters() {
  const categoriesSet = new Set(allServices.map((s) => s.category));
  const sortedCategories = Array.from(categoriesSet).sort();
  // keep "all" button, then add dynamic category buttons
  let buttonsHtml = `<button data-category="all" class="filter-btn ${activeCategory === "all" ? "active" : ""}">All</button>`;
  sortedCategories.forEach((cat) => {
    buttonsHtml += `<button data-category="${cat}" class="filter-btn ${activeCategory === cat ? "active" : ""}">${cat.charAt(0).toUpperCase() + cat.slice(1)}</button>`;
  });
  categoryFilterGroup.innerHTML = buttonsHtml;

  // attach event listeners to each filter button
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const category = btn.getAttribute("data-category");
      if (!category) return;
      activeCategory = category;
      currentPage = 1; // reset page on filter change
      // update active UI class
      document
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyFiltersAndSearch();
    });
  });
}

// Apply search + category filters to produce filteredServices
function applyFiltersAndSearch() {
  if (!allServices.length) return;

  let result = [...allServices];

  // Category filter
  if (activeCategory !== "all") {
    result = result.filter((service) => service.category === activeCategory);
  }

  // Search filter (by title or description, case-insensitive)
  if (searchQuery.trim() !== "") {
    const queryLower = searchQuery.toLowerCase();
    result = result.filter(
      (service) =>
        service.title.toLowerCase().includes(queryLower) ||
        service.description.toLowerCase().includes(queryLower),
    );
  }

  filteredServices = result;
  // reset to page 1 if current page exceeds total pages possible
  const totalPages = Math.ceil(filteredServices.length / itemsPerPage);
  if (currentPage > totalPages && totalPages > 0) currentPage = totalPages;
  if (currentPage < 1) currentPage = 1;

  renderCurrentPage();
  renderPaginationControls();
}

// Render services for current page
function renderCurrentPage() {
  if (!filteredServices.length) {
    gridContainer.innerHTML = `<div class="empty-state"><p>✨ No services match your criteria. Try adjusting search or category.</p></div>`;
    return;
  }

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedItems = filteredServices.slice(startIndex, endIndex);

  let cardsHTML = "";
  for (let service of paginatedItems) {
    cardsHTML += `
        <div class="service-card" data-id="${service.id}">
          <img class="card-img" src="${service.image_url}" alt="${service.title}" loading="lazy" onerror="this.onerror=null;this.src='https://picsum.photos/id/1/400/240';">
          <div class="card-content">
            <h3 class="service-title">${escapeHtml(service.title)}</h3>
            <p class="service-desc">${escapeHtml(service.description)}</p>
            <span class="service-category">${escapeHtml(service.category)}</span>
          </div>
        </div>
      `;
  }
  gridContainer.innerHTML = cardsHTML;

  // optional: click on card to simulate "service detail page" (Advanced feature)
  document.querySelectorAll(".service-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      const id = card.getAttribute("data-id");
      alert(
        `✨ Service Detail (advanced preview)\nID: ${id}\nIn production you can navigate to /services/${id} for full details.`,
      );
    });
  });
}

// Render pagination buttons with dynamic update
function renderPaginationControls() {
  const totalItems = filteredServices.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  if (totalPages <= 1) {
    paginationDiv.innerHTML = "";
    return;
  }

  let paginationHtml = "";
  // Previous button
  paginationHtml += `<button class="page-btn" data-page="prev" ${currentPage === 1 ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ""}>‹ Prev</button>`;

  // Show limited page numbers with ellipsis for large sets (optional but nice)
  const maxVisible = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);
  if (endPage - startPage + 1 < maxVisible)
    startPage = Math.max(1, endPage - maxVisible + 1);

  for (let i = startPage; i <= endPage; i++) {
    paginationHtml += `<button class="page-btn ${currentPage === i ? "active-page" : ""}" data-page="${i}">${i}</button>`;
  }

  // Next button
  paginationHtml += `<button class="page-btn" data-page="next" ${currentPage === totalPages ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ""}>Next ›</button>`;

  paginationDiv.innerHTML = paginationHtml;

  // Attach event listeners
  document.querySelectorAll(".page-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pageVal = btn.getAttribute("data-page");
      if (pageVal === "prev" && currentPage > 1) {
        currentPage--;
        applyFiltersAndSearch();
      } else if (pageVal === "next" && currentPage < totalPages) {
        currentPage++;
        applyFiltersAndSearch();
      } else if (!isNaN(parseInt(pageVal))) {
        currentPage = parseInt(pageVal);
        applyFiltersAndSearch();
      }
    });
  });
}

// Helper to prevent XSS
function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/[&<>]/g, function (m) {
      if (m === "&") return "&amp;";
      if (m === "<") return "&lt;";
      if (m === ">") return "&gt;";
      return m;
    })
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function (c) {
      return c;
    });
}

// Event listener for search input with debounce
let debounceTimer;
searchInput.addEventListener("input", (e) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    searchQuery = e.target.value;
    currentPage = 1;
    applyFiltersAndSearch();
  }, 300);
});

// Initialize application: load services from API (database)
loadServices();
