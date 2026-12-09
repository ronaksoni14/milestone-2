
const FIELDS = "name,alpha2Code,alpha3Code,capital,region,subregion,population,flag,flags,currencies,languages,borders";

const API = `https://countries.dev/countries?fields=${FIELDS}&limit=20&sort=name`;

const container = document.getElementById("countryContainer");
const search = document.getElementById("searchInput");
const region = document.getElementById("regionFilter");
const status = document.getElementById("status");

const homePage = document.getElementById("homePage");
const detailPage = document.getElementById("detailPage");
const details = document.getElementById("countryDetails");

const themeBtn = document.getElementById("themeBtn");
const favoriteBtn = document.getElementById("favoriteBtn");
const wishlistBtn = document.getElementById("wishlistBtn");
const backBtn = document.getElementById("backBtn");

let countries = [];
let selectedCountry = null;
let showWishlist = false;

let favorites = [];

try {
  favorites = JSON.parse(localStorage.getItem("favorites")) || [];
} catch (error) {
  favorites = [];
}

let searchRequestId = 0;
let detailRequestId = 0;


// Show Status

function setStatus(message) {
  status.textContent = message;
}


// Country Unique ID

function getCountryKey(country) {
  return country.alpha3Code || country.name;
}


// Get Flag Image

function getFlagImage(country) {
  if (country.flags?.svg) return country.flags.svg;
  if (country.flags?.png) return country.flags.png;

  if (typeof country.flag === "string" && country.flag.startsWith("http")) {
    return country.flag;
  }

  return "";
}


// Get Country Flag Emoji

function getFlagEmoji(country) {
  if (country.flag && !country.flag.startsWith("http")) {
    return country.flag;
  }

  return "🌍";
}


// Get Countries From API

async function getCountries() {
  try {
    setStatus("Loading countries...");

    const response = await fetch(API);

    if (!response.ok) {
      throw new Error("API request failed: " + response.status);
    }

    countries = await response.json();

    countries.sort((a, b) => a.name.localeCompare(b.name));

    showCountries(countries.slice(0, 240));

    setStatus(`Showing ${countries.length} countries`);

    console.log("Countries:", countries);

  } catch (error) {
    console.log("Error:", error);
    setStatus("Countries could not be loaded.");
  }
}


// Show Country Cards

function showCountries(data) {
  container.innerHTML = "";

  if (data.length === 0) {
    setStatus("No countries found!");
    return;
  }

  data.forEach(country => {
    const card = document.createElement("div");
    const flagImage = getFlagImage(country);

    card.className = `
      bg-white dark:bg-[#111c2e]
      text-slate-900 dark:text-white
      rounded-2xl overflow-hidden
      shadow-md border border-slate-200 dark:border-slate-700
      cursor-pointer hover:-translate-y-2 hover:shadow-xl
      transition duration-300
    `;

    card.innerHTML = `
      ${
        flagImage
          ? `<img
              src="${flagImage}"
              class="w-full h-44 object-cover bg-slate-100"
              alt="${country.name} flag"
            >`
          : `<div class="w-full h-44 flex items-center justify-center text-7xl bg-slate-100 dark:bg-slate-800">
              ${getFlagEmoji(country)}
            </div>`
      }

      <div class="p-5">

        <h2 class="text-xl font-bold mb-4">
          ${country.name}
        </h2>

        <p class="text-sm mb-2">
          <b>Population:</b>
          ${Number(country.population || 0).toLocaleString()}
        </p>

        <p class="text-sm mb-2">
          <b>Region:</b>
          ${country.region || "N/A"}
        </p>

        <p class="text-sm">
          <b>Capital:</b>
          ${country.capital || "N/A"}
        </p>

        <p class="text-blue-600 dark:text-blue-400 font-semibold mt-5">
          View Details →
        </p>

      </div>
    `;

    card.addEventListener("click", function () {
      showDetails(country);
    });

    container.appendChild(card);
  });
}


// Search And Filter Countries Globally

async function filterCountries() {
  const requestId = ++searchRequestId;

  const searchText = search.value.trim();
  const selectedRegion = region.value;

  try {
    let countryList = [];

    if (showWishlist) {
      countryList = favorites.filter(country =>
        country.name.toLowerCase().includes(searchText.toLowerCase())
      );

    } else if (searchText) {
      const response = await fetch(
        `https://countries.dev/name/${encodeURIComponent(searchText)}?fields=${FIELDS}&sort=name`
      );

      countryList = response.ok ? await response.json() : [];

    } else if (selectedRegion) {
      const response = await fetch(
        `https://countries.dev/region/${encodeURIComponent(selectedRegion)}?fields=${FIELDS}&sort=name`
      );

      countryList = response.ok ? await response.json() : [];

    } else {
      countryList = countries;
    }

    if (requestId !== searchRequestId) return;

    if (selectedRegion) {
      countryList = countryList.filter(
        country => country.region === selectedRegion
      );
    }

    countryList.sort((a, b) => a.name.localeCompare(b.name));

    countryList = countryList.slice(0, 20);

    showCountries(countryList);

    if (countryList.length === 0) {
      setStatus("No countries found!");
    } else {
      setStatus(`Showing ${countryList.length} countries`);
    }

  } catch (error) {
    if (requestId !== searchRequestId) return;

    console.log("Search Error:", error);
    setStatus("Search failed. Please try again.");
  }
}


// Search And Region Events

search.addEventListener("input", filterCountries);
region.addEventListener("change", filterCountries);


// Update Wishlist Button

function updateWishlistButton() {
  wishlistBtn.textContent = showWishlist
    ? "← All Countries"
    : `♡ Wishlist (${favorites.length})`;
}


// Wishlist Button Click

wishlistBtn.addEventListener("click", function () {
  showWishlist = !showWishlist;

  updateWishlistButton();

  filterCountries();
});


// Show Country Details

async function showDetails(country) {
  selectedCountry = country;

  const requestId = ++detailRequestId;

  homePage.classList.add("hidden");
  detailPage.classList.remove("hidden");

  const isFavorite = favorites.some(
    item => getCountryKey(item) === getCountryKey(country)
  );

  favoriteBtn.textContent = isFavorite
    ? "♥ Remove Favorite"
    : "♡ Add Favorite";

  const currency = (country.currencies || [])
    .map(item => item.name)
    .filter(Boolean)
    .join(", ") || "N/A";

  const languages = (country.languages || [])
    .map(item => item.name)
    .filter(Boolean)
    .join(", ") || "N/A";

  const flagImage = getFlagImage(country);

  details.innerHTML = `
    <div class="grid md:grid-cols-2 gap-8">

      ${
        flagImage
          ? `<img
              src="${flagImage}"
              class="w-full h-72 object-cover rounded-2xl shadow-lg"
              alt="${country.name} flag"
            >`
          : `<div class="w-full h-72 flex items-center justify-center text-8xl bg-slate-100 dark:bg-slate-800 rounded-2xl">
              ${getFlagEmoji(country)}
            </div>`
      }

      <div class="text-slate-900 dark:text-white">

        <h2 class="text-3xl font-bold mb-7">
          ${country.name}
        </h2>

        <div class="space-y-4">

          <p><b>Population:</b> ${Number(country.population || 0).toLocaleString()}</p>

          <p><b>Region:</b> ${country.region || "N/A"}</p>

          <p><b>Sub Region:</b> ${country.subregion || "N/A"}</p>

          <p><b>Capital:</b> ${country.capital || "N/A"}</p>

          <p><b>Currency:</b> ${currency}</p>

          <p><b>Languages:</b> ${languages}</p>

          <p id="borderCountries"><b>Border Countries:</b> Loading...</p>

        </div>

      </div>

    </div>
  `;

  await loadBorderCountries(country, requestId);
}


// Load Border Country Names

async function loadBorderCountries(country, requestId) {
  const borderElement = document.getElementById("borderCountries");

  if (!borderElement) return;

  const borders = country.borders || [];

  if (borders.length === 0) {
    borderElement.innerHTML = "<b>Border Countries:</b> None";
    return;
  }

  try {
    const borderNames = await Promise.all(
      borders.map(async code => {
        const response = await fetch(
          `https://countries.dev/alpha/${encodeURIComponent(code)}?fields=name`
        );

        if (!response.ok) return code;

        const borderCountry = await response.json();

        return borderCountry.name || code;
      })
    );

    if (requestId !== detailRequestId) return;

    borderElement.innerHTML =
      `<b>Border Countries:</b> ${borderNames.join(", ")}`;

  } catch (error) {
    console.log("Border Error:", error);

    if (requestId === detailRequestId) {
      borderElement.innerHTML =
        `<b>Border Countries:</b> ${borders.join(", ")}`;
    }
  }
}


// Add And Remove Favorites

favoriteBtn.addEventListener("click", function () {
  if (!selectedCountry) return;

  const countryKey = getCountryKey(selectedCountry);

  const isFavorite = favorites.some(
    item => getCountryKey(item) === countryKey
  );

  if (isFavorite) {
    favorites = favorites.filter(
      item => getCountryKey(item) !== countryKey
    );

    favoriteBtn.textContent = "♡ Add Favorite";

  } else {
    favorites.push(selectedCountry);

    favoriteBtn.textContent = "♥ Remove Favorite";
  }

  localStorage.setItem("favorites", JSON.stringify(favorites));

  updateWishlistButton();

  filterCountries();
});


// Back Button

backBtn.addEventListener("click", function () {
  detailPage.classList.add("hidden");
  homePage.classList.remove("hidden");
});


// Dark And Light Mode

function updateThemeButton() {
  const dark = document.documentElement.classList.contains("dark");

  themeBtn.innerHTML = dark
    ? `<i class="fa-regular fa-sun"></i> Light Mode`
    : `<i class="fa-regular fa-moon"></i> Dark Mode`;
}

themeBtn.addEventListener("click", function () {
  document.documentElement.classList.toggle("dark");

  updateThemeButton();
});


// Start Website

updateThemeButton();
updateWishlistButton();
getCountries();
