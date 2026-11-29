/* North Star Bakery - Touchstone 4
   Interactive feature: a product favorites list saved in the browser.
   Also: JavaScript validation for the contact form.

   Methods used here are the ones taught in the course tutorials:
   document.getElementById, addEventListener, innerHTML, style.display,
   localStorage.setItem/getItem, split, parseInt, functions, arrays,
   objects, loops.
*/

/* An array of product objects. The Save buttons use these ids.
   value is the number used for the estimated total; null means "quote only". */
var PRODUCT_CATALOG = [
	{ id: "sourdough-loaf", name: "Sourdough Loaf", category: "Artisanal Breads", price: "$6.50", value: 6.50 },
	{ id: "rye-loaf", name: "Rye Loaf", category: "Artisanal Breads", price: "$7.00", value: 7.00 },
	{ id: "french-baguette", name: "French Baguette", category: "Artisanal Breads", price: "$4.50", value: 4.50 },
	{ id: "cookies", name: "Cookies (assorted)", category: "Fresh Pastries", price: "$4.00/lb", value: 4.00 },
	{ id: "donuts", name: "Donuts", category: "Fresh Pastries", price: "$2.50 or $25/dozen", value: 2.50 },
	{ id: "breakfast-muffins", name: "Breakfast Muffins", category: "Fresh Pastries", price: "$3.50", value: 3.50 },
	{ id: "birthday-cakes", name: "Birthday Cakes", category: "Cakes & Specialty Desserts", price: "Made to order", value: null },
	{ id: "wedding-cakes", name: "Wedding Cakes", category: "Cakes & Specialty Desserts", price: "Made to order", value: null },
	{ id: "special-event-desserts", name: "Special Event Desserts", category: "Cakes & Specialty Desserts", price: "Made to order", value: null }
];

var FAVORITES_KEY = "northStarFavorites";

/* ------------------------------------------------------------------
   Favorites: read, write, and change the saved list
------------------------------------------------------------------ */

/* Load the saved items as an array of {id, qty} objects from localStorage.
   Stored text looks like: sourdough-loaf:2,cookies:1 */
function getFavorites() {
	var saved = localStorage.getItem(FAVORITES_KEY);
	if (saved === null || saved === "") {
		return [];
	}

	var entries = saved.split(",");
	var list = [];

	for (var i = 0; i < entries.length; i++) {
		var colon = entries[i].indexOf(":");
		if (colon === -1) {
			/* Older lists stored only ids, so give them a quantity of 1. */
			list.push({ id: entries[i], qty: 1 });
		} else {
			var qty = parseInt(entries[i].substring(colon + 1), 10);
			if (qty < 1 || isNaN(qty)) {
				qty = 1;
			}
			list.push({ id: entries[i].substring(0, colon), qty: qty });
		}
	}

	return list;
}

/* Save the array back to localStorage as one string. */
function saveFavorites(list) {
	var text = "";
	for (var i = 0; i < list.length; i++) {
		if (text !== "") {
			text += ",";
		}
		text += list[i].id + ":" + list[i].qty;
	}
	localStorage.setItem(FAVORITES_KEY, text);
}

/* Find one product object in the catalog by its id. */
function findProduct(id) {
	for (var i = 0; i < PRODUCT_CATALOG.length; i++) {
		if (PRODUCT_CATALOG[i].id === id) {
			return PRODUCT_CATALOG[i];
		}
	}
	return null;
}

/* Check if a product id is already saved. */
function isFavorite(id, list) {
	for (var i = 0; i < list.length; i++) {
		if (list[i].id === id) {
			return true;
		}
	}
	return false;
}

/* Find one saved item so its quantity can be changed. */
function findFavorite(id, list) {
	for (var i = 0; i < list.length; i++) {
		if (list[i].id === id) {
			return list[i];
		}
	}
	return null;
}

/* Add a product to favorites with a quantity of 1, or remove it. */
function toggleFavorite(id) {
	var list = getFavorites();

	if (isFavorite(id, list)) {
		var updated = [];
		for (var i = 0; i < list.length; i++) {
			if (list[i].id !== id) {
				updated.push(list[i]);
			}
		}
		saveFavorites(updated);
	} else {
		list.push({ id: id, qty: 1 });
		saveFavorites(list);
	}

	refreshFavoritesUI();
}

/* Change the quantity of one saved item, keeping it between 1 and 99. */
function updateQuantity(id) {
	var input = document.getElementById("qty-" + id);
	if (input === null) {
		return;
	}

	var qty = parseInt(input.value, 10);
	if (qty < 1 || isNaN(qty)) {
		qty = 1;
	}
	if (qty > 99) {
		qty = 99;
	}

	var list = getFavorites();
	var item = findFavorite(id, list);
	if (item !== null) {
		item.qty = qty;
		saveFavorites(list);
	}

	refreshFavoritesUI();
}

/* Empty the favorites list. */
function clearFavorites() {
	saveFavorites([]);
	refreshFavoritesUI();
}

/* ------------------------------------------------------------------
   Favorites: update what the user sees
------------------------------------------------------------------ */

/* Make every Save button match the saved list. */
function updateSaveButtons() {
	var list = getFavorites();

	for (var i = 0; i < PRODUCT_CATALOG.length; i++) {
		var id = PRODUCT_CATALOG[i].id;
		var button = document.getElementById("save-" + id);
		if (button === null) {
			continue;
		}

		if (isFavorite(id, list)) {
			button.innerHTML = "&#9829; Saved";
			button.className = "favorite-btn is-favorite";
		} else {
			button.innerHTML = "&#9825; Save";
			button.className = "favorite-btn";
		}
	}
}

/* Build list items for the full favorites panel on the Products page. */
function getFavoritesHTML() {
	var list = getFavorites();
	var html = "";

	for (var i = 0; i < list.length; i++) {
		var product = findProduct(list[i].id);
		if (product !== null) {
			html += '<li class="favorite-item"><span class="favorite-item-info"><strong>' + product.name +
				'</strong><br><small>' + product.category + " - " + product.price +
				'</small></span><span class="qty-control"><label for="qty-' + product.id +
				'">Qty</label> <input type="number" id="qty-' + product.id +
				'" min="1" max="99" value="' + list[i].qty +
				'"></span><button type="button" class="remove-favorite" id="remove-' + product.id +
				'">Remove</button></li>';
		}
	}

	return html;
}

/* Join the saved product names into one short line for the shared banner. */
function getFavoritesNames() {
	var list = getFavorites();
	var names = "";

	for (var i = 0; i < list.length; i++) {
		var product = findProduct(list[i].id);
		if (product !== null) {
			if (names !== "") {
				names += ", ";
			}
			names += product.name;
			if (list[i].qty > 1) {
				names += " x" + list[i].qty;
			}
		}
	}

	return names;
}

/* Add a click handler to one Remove button after it is created. */
function attachRemoveHandler(id) {
	var button = document.getElementById("remove-" + id);
	if (button !== null) {
		button.addEventListener("click", function () {
			toggleFavorite(id);
		});
	}
}

/* Add a change handler to one quantity input after it is created. */
function attachQuantityHandler(id) {
	var input = document.getElementById("qty-" + id);
	if (input !== null) {
		input.addEventListener("change", function () {
			updateQuantity(id);
		});
	}
}

/* Connect the Remove buttons and quantity inputs shown on this page. */
function attachRemoveHandlers() {
	for (var i = 0; i < PRODUCT_CATALOG.length; i++) {
		attachRemoveHandler(PRODUCT_CATALOG[i].id);
		attachQuantityHandler(PRODUCT_CATALOG[i].id);
	}
}

/* Update the number shown in the navigation and in the favorites panel. */
function updateCounts() {
	var count = getFavorites().length;
	var navCount = document.getElementById("nav-fav-count");
	var panelCount = document.getElementById("panel-fav-count");

	if (navCount !== null) {
		navCount.innerHTML = count;
	}
	if (panelCount !== null) {
		panelCount.innerHTML = count;
	}
}

/* Add up priced items and show an estimated total on the Products page. */
function updateTotal() {
	var row = document.getElementById("favorites-total-row");
	if (row === null) {
		return;
	}

	var list = getFavorites();
	var total = 0;
	var hasCustomItem = false;

	for (var i = 0; i < list.length; i++) {
		var product = findProduct(list[i].id);
		if (product !== null) {
			if (product.value === null) {
				hasCustomItem = true;
			} else {
				total += product.value * list[i].qty;
			}
		}
	}

	row.style.display = (list.length === 0) ? "none" : "block";

	var amount = document.getElementById("favorites-total");
	if (amount !== null) {
		amount.innerHTML = total.toFixed(2);
	}

	var note = document.getElementById("favorites-quote-note");
	if (note !== null) {
		note.style.display = hasCustomItem ? "inline" : "none";
	}
}

/* Rebuild the full favorites panel on the Products page. */
function renderFavoritesPanel() {
	var list = document.getElementById("favorites-list");
	if (list === null) {
		return;
	}

	list.innerHTML = getFavoritesHTML();

	var count = getFavorites().length;
	var emptyMessage = document.getElementById("favorites-empty");
	var clearButton = document.getElementById("clear-favorites");

	if (emptyMessage !== null) {
		emptyMessage.style.display = (count === 0) ? "block" : "none";
	}
	if (clearButton !== null) {
		clearButton.style.display = (count === 0) ? "none" : "inline-block";
	}

	attachRemoveHandlers();
}

/* Show the mini favorites banner on EVERY page when items are saved. */
function renderBanner() {
	var banner = document.getElementById("favorites-banner");
	if (banner === null) {
		return;
	}

	var count = getFavorites().length;
	if (count === 0) {
		banner.style.display = "none";
	} else {
		banner.style.display = "block";
		document.getElementById("banner-fav-count").innerHTML = count;
		document.getElementById("banner-favorites-list").innerHTML = getFavoritesNames();
	}
}

/* Refresh every place that depends on the stored favorites. */
function refreshFavoritesUI() {
	updateSaveButtons();
	updateCounts();
	renderFavoritesPanel();
	updateTotal();
	renderBanner();
}

/* Add a click handler to one Save button. */
function attachSaveHandler(id) {
	var button = document.getElementById("save-" + id);
	if (button !== null) {
		button.addEventListener("click", function () {
			toggleFavorite(id);
		});
	}
}

/* Wire up the Save buttons and the favorites panel. */
function initFavorites() {
	for (var i = 0; i < PRODUCT_CATALOG.length; i++) {
		attachSaveHandler(PRODUCT_CATALOG[i].id);
	}

	var clearButton = document.getElementById("clear-favorites");
	if (clearButton !== null) {
		clearButton.addEventListener("click", clearFavorites);
	}

	refreshFavoritesUI();
}

/* ------------------------------------------------------------------
   Contact form validation
------------------------------------------------------------------ */

/* A simple email format check using basic string methods. */
function isValidEmail(value) {
	var at = value.indexOf("@");
	var dot = value.lastIndexOf(".");
	var space = value.indexOf(" ");
	return at > 0 && dot > at + 1 && dot < value.length - 1 && space === -1;
}

/* Return an error message for one field, or "" when it is valid. */
function validateField(id) {
	var value = document.getElementById(id).value.trim();

	if (value === "") {
		if (id === "name") {
			return "Please enter your name.";
		}
		if (id === "email") {
			return "Please enter your email address.";
		}
		if (id === "pickup-date") {
			return "Please choose a pickup date.";
		}
		if (id === "details") {
			return "Please tell us what you would like to order.";
		}
	}

	if (id === "email" && !isValidEmail(value)) {
		return "Please enter a valid email, such as name@example.com.";
	}

	if (id === "details" && value.length < 10) {
		return "Please add a little more detail (at least 10 characters).";
	}

	return "";
}

/* Display (or clear) the error message beside a field. */
function showError(id, message) {
	var error = document.getElementById(id + "-error");
	if (error !== null) {
		error.innerHTML = message;
	}
}

/* Check that one of the two radio buttons is selected. */
function validateRequestType() {
	var preorder = document.getElementById("pre-order");
	var question = document.getElementById("question");
	var message = (preorder.checked || question.checked) ? "" : "Please choose Pre-order or General Question.";
	showError("request-type", message);
	return message === "";
}

/* Check all fields and focus the first one that needs fixing. */
function validateForm() {
	var ids = ["name", "email", "pickup-date", "details"];
	var valid = true;
	var firstInvalid = null;

	for (var i = 0; i < ids.length; i++) {
		var message = validateField(ids[i]);
		showError(ids[i], message);

		if (message !== "") {
			valid = false;
			if (firstInvalid === null) {
				firstInvalid = document.getElementById(ids[i]);
			}
		}
	}

	if (!validateRequestType()) {
		valid = false;
		if (firstInvalid === null) {
			firstInvalid = document.getElementById("pre-order");
		}
	}

	if (firstInvalid !== null) {
		firstInvalid.focus();
	}

	return valid;
}

/* Add live validation to one field so errors can be fixed right away. */
function attachFieldValidation(id) {
	var field = document.getElementById(id);

	field.addEventListener("blur", function () {
		showError(id, validateField(id));
	});
	field.addEventListener("input", function () {
		showError(id, validateField(id));
	});
}

/* Set up the contact form validation. */
function initForm() {
	var form = document.getElementById("contact-form");
	if (form === null) {
		return;
	}

	var ids = ["name", "email", "pickup-date", "details"];
	for (var i = 0; i < ids.length; i++) {
		attachFieldValidation(ids[i]);
	}

	document.getElementById("pre-order").addEventListener("change", validateRequestType);
	document.getElementById("question").addEventListener("change", validateRequestType);

	form.addEventListener("submit", function (event) {
		event.preventDefault(); /* Stop the page from reloading; no server here. */
		var success = document.getElementById("form-success");

		if (!validateForm()) {
			if (success !== null) {
				success.style.display = "none";
			}
			return;
		}

		/* No server is involved, so show a confirmation instead of sending. */
		if (success !== null) {
			success.style.display = "block";
		}
		form.reset();

		for (var j = 0; j < ids.length; j++) {
			showError(ids[j], "");
		}
		showError("request-type", "");
	});
}

/* Let keyboard and mouse users open the Products menu by clicking. */
function initDropdown() {
	var button = document.getElementById("products-menu-button");
	var dropdown = document.getElementById("products-dropdown");
	if (button === null || dropdown === null) {
		return;
	}

	button.addEventListener("click", function () {
		dropdown.classList.toggle("open");
		var expanded = dropdown.classList.contains("open");
		button.setAttribute("aria-expanded", expanded ? "true" : "false");
	});
}

/* Start the page features once the document has loaded. */
window.onload = function () {
	initFavorites();
	initForm();
	initDropdown();
};
