// DOM Elements 
var modalTitle = document.getElementById("addContactModalLabel");
var photoInput = document.getElementById("photoInput");
var fullName = document.getElementById("fullName");
var phoneNumber = document.getElementById("phoneNumber");
var emailAddress = document.getElementById("emailAddress");
var address = document.getElementById("address");
var group = document.getElementById("group");
var notes = document.getElementById("notes");
var isFavorite = document.getElementById("isFavorite");
var isEmergency = document.getElementById("isEmergency");

var saveContactBtn = document.getElementById("saveContactBtn");
var updateContactBtn = document.getElementById("updateContactBtn");
var rowData = document.getElementById("rowData");
var searchInput = document.getElementById("searchInput");
var addContactModal = document.getElementById("addContactModal");

var favContainer = document.getElementById("favContainer");
var emerContainer = document.getElementById("emerContainer");

//  Validation Patterns 
var VALIDATION_REGEX = {
    fullName: /^[A-Za-z ]{2,50}$/,
    phoneNumber: /^(?:\+20|0)?1[0125]\d{8}$/,
    emailAddress: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    address: /^.{3,}$/,
    group: /^.*$/,
    notes: /^.*$/
};

//  App State 
var contacts = JSON.parse(localStorage.getItem("contacts")) || [];
var currentID = null;

// Initial Render 
displayContacts(contacts);
updateCounters();

//  REUSABLE FUNCTIONS 

function saveToLocalStorage() {
    localStorage.setItem("contacts", JSON.stringify(contacts));
}

function resetModalHeader() {
    if (modalTitle) {
        modalTitle.innerText = "Add New Contact";
    }
    saveContactBtn.classList.remove("d-none");
    updateContactBtn.classList.add("d-none");
}

function getInitials(name) {
    if (!name || !name.trim()) return "?";
    var parts = name.trim().split(" ");
    var first = parts[0].charAt(0).toUpperCase();
    var last = parts.length > 1 ? parts[parts.length - 1].charAt(0).toUpperCase() : "";
    return first + last;
}

function getContactFromForm(currentID) {
    return {
        id: currentID || Date.now().toString(),
        photo: photoInput.value,
        fullName: fullName.value,
        phoneNumber: phoneNumber.value,
        emailAddress: emailAddress.value.trim().toLowerCase(),
        address: address.value,
        group: group.value,
        notes: notes.value,
        isFavorite: isFavorite.checked,
        isEmergency: isEmergency.checked
    };
}

function isPhoneNumberDuplicate(phoneVal, excludeIndex) {
    var targetPhone = phoneVal.trim();
    return contacts.some(function (contact, index) {
        if (excludeIndex !== undefined && index === excludeIndex) return false;
        return contact.phoneNumber.trim() === targetPhone;
    });
}

function buildBadgeHTML(isFav, isEmerg) {
    var badges = "";
    if (isFav) {
        badges += `
      <span class="position-absolute top-0 start-100 translate-middle badge rounded-circle bg-warning text-dark border border-2 border-white d-flex align-items-center justify-content-center" style="width: 22px; height: 22px; padding: 0;" title="Favorite">
        <i class="fa-solid fa-star" style="font-size: 9px;"></i>
      </span>`;
    }
    if (isEmerg) {
        badges += `
      <span class="position-absolute top-100 start-100 translate-middle badge rounded-circle bg-danger text-white border border-2 border-white d-flex align-items-center justify-content-center" style="width: 22px; height: 22px; padding: 0;" title="Emergency">
        <i class="fa-solid fa-heart-pulse" style="font-size: 9px;"></i>
      </span>`;
    }
    return badges;
}

// reset modal when closing
if (addContactModal) {
    addContactModal.addEventListener("hidden.bs.modal", function () {
        fillFormInputs();
        resetModalHeader();
        currentID = null;
    });
}

// toggle error message
function toggleErrorSpan(element, showError) {
    var errorSpan = element.nextElementSibling;
    if (errorSpan && errorSpan.classList.contains("text-danger")) {
        if (showError) {
            errorSpan.classList.remove("d-none");
        } else {
            errorSpan.classList.add("d-none");
        }
    }
}

// template generator for Sidebar Cards
function createSidebarCardHTML(contact, badgeColor, btnClass) {
    var initial = getInitials(contact.fullName);
    return `
    <div class="sidebar-contact-card">
      <div class="sidebar-contact-avatar" style="background: ${badgeColor}">
        ${initial}
      </div>
      <div class="sidebar-contact-info">
        <h5>${contact.fullName}</h5>
        <p>${contact.phoneNumber}</p>
      </div>
      <a href="tel:${contact.phoneNumber}" class="sidebar-call-btn ${btnClass}">
        <i class="fas fa-phone"></i>
      </a>
    </div>`;
}

function hidingModal() {
    var closingModal = document.getElementById("addContactModal");
    if (closingModal) {
        var modalHidden = bootstrap.Modal.getInstance(closingModal) || new bootstrap.Modal(closingModal);
        modalHidden.hide();
    }
}

// main functions

function updateCounters() {
    var total = contacts.length;
    var favs = 0;
    var emerg = 0;

    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i].isFavorite) favs++;
        if (contacts[i].isEmergency) emerg++;
    }

    if (document.getElementById("totalContacts")) document.getElementById("totalContacts").innerText = total;
    if (document.getElementById("contactsCount")) document.getElementById("contactsCount").innerText = total;
    if (document.getElementById("favoritesCount")) document.getElementById("favoritesCount").innerText = favs;
    if (document.getElementById("emergencyCount")) document.getElementById("emergencyCount").innerText = emerg;

    renderSidebarLists();
}

function saveContact() {
    if (validateFormInputs(fullName) && validateFormInputs(phoneNumber)) {
        if (isPhoneNumberDuplicate(phoneNumber.value)) {
            Swal.fire({
                icon: "warning",
                title: "Duplicate Contact",
                text: "A contact with this phone number already exists!"
            });
            return;
        }

        contacts.push(getContactFromForm());
        saveToLocalStorage();
        displayContacts(contacts);
        updateCounters();
        fillFormInputs();
        hidingModal();

        Swal.fire({
            position: "center",
            icon: "success",
            title: "Contact has been added successfully!",
            showConfirmButton: false,
            timer: 1500
        });
    } else {
        Swal.fire({
            icon: "error",
            title: "Invalid Input",
            text: "Please provide a valid Full Name and Phone Number."
        });
    }
}

function fillFormInputs(contact) {
    if (!contact) {
        resetModalHeader();
        currentID = null;
    }
    photoInput.value = contact ? contact.photo || "" : "";
    fullName.value = contact ? contact.fullName : "";
    phoneNumber.value = contact ? contact.phoneNumber : "";
    emailAddress.value = contact ? contact.emailAddress || "" : "";
    address.value = contact ? contact.address || "" : "";
    group.value = contact ? contact.group || "" : "";
    notes.value = contact ? contact.notes || "" : "";
    isFavorite.checked = contact ? contact.isFavorite : false;
    isEmergency.checked = contact ? contact.isEmergency : false;
    // Clear validation classes
    var inputs = [fullName, phoneNumber, emailAddress, address];
    inputs.forEach(function (input) {
        if (input) {
            input.classList.remove("is-valid", "is-invalid");
            toggleErrorSpan(input, false);
        }
    });
}

function displayContacts(list) {
    var displayList = list || contacts;
    var blackBox = "";

    if (displayList.length === 0) {
        rowData.innerHTML = `
      <div id="emptyState" class="col-12 text-center py-5">
        <div class="empty-icon-box mx-auto mb-3 d-flex align-items-center justify-content-center">
          <i class="fa-solid fa-address-book text-secondary"></i>
        </div>
        <h4 class="fw-semibold text-secondary mb-1">No contacts found</h4>
        <p class="text-muted fs-6">Click "Add Contact" to get started</p>
      </div>`;
        return;
    }

    for (var i = 0; i < displayList.length; i++) {
        var contact = displayList[i];
        var initial = getInitials(contact.fullName);
        var badges = buildBadgeHTML(contact.isFavorite, contact.isEmergency);

        blackBox += ` 
      <div class="col-md-6">
        <div class="contact-card">
          <div class="contact-header">
            <div class="contact-avatar bg-info position-relative d-inline-flex align-items-center justify-content-center">
              ${initial}
              ${badges}
            </div>
            <div class="contact-info ms-3">
              <h4>${contact.fullName}</h4>
            </div>
          </div>
          <div class="contact-details">
            <div class="contact-detail phone">
              <i class="fas fa-phone"></i>
              <span>${contact.phoneNumber}</span>
            </div>
            <div class="contact-detail email">
              <i class="fas fa-envelope"></i>
              <span>${contact.emailAddress || 'N/A'}</span>
            </div>
            <div class="contact-detail address">
              <i class="fas fa-map-marker-alt"></i>
              <span>${contact.address || 'N/A'}</span>
            </div>
          </div>
          <div class="contact-tags">
            <span class="tag other">${contact.group || 'General'}</span>
          </div>
          <div class="contact-actions">
            <button class="contact-action call" title="Call">
              <i class="fas fa-phone"></i>
            </button>
            <button class="contact-action email" title="Email">
              <i class="fas fa-envelope"></i>
            </button>
            <button class="contact-action favorite ${contact.isFavorite ? 'active' : ''}" onclick="toggleFavorite(${i})" title="Favorite">
              <i class="${contact.isFavorite ? 'fas' : 'far'} fa-star"></i>
            </button>
            <button class="contact-action emergency ${contact.isEmergency ? 'active' : ''}" onclick="toggleEmergency(${i})" title="Emergency">
              <i class="${contact.isEmergency ? 'fas' : 'far'} fa-heart"></i>
            </button>
            <button class="contact-action" onclick="editContact(${i})" title="Edit" data-bs-toggle="modal" data-bs-target="#addContactModal">
              <i class="fas fa-edit"></i>
            </button>
            <button class="contact-action delete" onclick="deleteContact(${i})" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>`;
    }

    rowData.innerHTML = blackBox;
}

function deleteContact(idx) {
    Swal.fire({
        title: "Delete Contact?",
        text: "This action cannot be undone.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {
            contacts.splice(idx, 1);
            saveToLocalStorage();
            displayContacts(contacts);
            updateCounters();
            Swal.fire({
                position: "center",
                icon: "success",
                title: "Contact deleted successfully",
                showConfirmButton: false,
                timer: 1500
            });
        }
    });
}

function editContact(idx) {
    currentID = idx;
    fillFormInputs(contacts[idx]);
    if (modalTitle) {
        modalTitle.innerText = "Editing Contact";
    }
    saveContactBtn.classList.add("d-none");
    updateContactBtn.classList.remove("d-none");
}

function updateContact() {
    if (validateFormInputs(fullName) && validateFormInputs(phoneNumber)) {
        if (isPhoneNumberDuplicate(phoneNumber.value, currentID)) {
            Swal.fire({
                icon: "warning",
                title: "Duplicate Contact",
                text: "Another contact already uses this phone number!"
            });
            return;
        }

        contacts[currentID] = getContactFromForm();
        saveToLocalStorage();
        displayContacts(contacts);
        updateCounters();
        fillFormInputs();
        resetModalHeader();
        hidingModal();

        saveContactBtn.classList.remove("d-none");
        updateContactBtn.classList.add("d-none");


        Swal.fire({
            position: "center",
            icon: "success",
            title: "Contact updated successfully",
            showConfirmButton: false,
            timer: 1500
        });
    }
}

function validateFormInputs(element) {
    var isMatch = VALIDATION_REGEX[element.id] ? VALIDATION_REGEX[element.id].test(element.value.trim()) : true;

    if (element.type === "checkbox") {
        return true;
    }

    if (isMatch) {
        element.classList.add("is-valid");
        element.classList.remove("is-invalid");
        toggleErrorSpan(element, false);
        return true;
    } else {
        element.classList.add("is-invalid");
        element.classList.remove("is-valid");
        toggleErrorSpan(element, true);
        return false;
    }
}

function toggleFavorite(idx) {
    contacts[idx].isFavorite = !contacts[idx].isFavorite;
    saveToLocalStorage();
    displayContacts(contacts);
    updateCounters();
}

function toggleEmergency(idx) {
    contacts[idx].isEmergency = !contacts[idx].isEmergency;
    saveToLocalStorage();
    displayContacts(contacts);
    updateCounters();
}

function renderSidebarLists() {
    if (favContainer) {
        var favHTML = "";
        for (var i = 0; i < contacts.length; i++) {
            if (contacts[i].isFavorite) {
                favHTML += createSidebarCardHTML(contacts[i], "#3b82f6", "favorites-call");
            }
        }
        favContainer.innerHTML = favHTML || "<p class='text-muted small my-2'>No favorites added.</p>";
    }

    if (emerContainer) {
        var emerHTML = "";
        for (var j = 0; j < contacts.length; j++) {
            if (contacts[j].isEmergency) {
                emerHTML += createSidebarCardHTML(contacts[j], "#ef4444", "emergency-call");
            }
        }
        emerContainer.innerHTML = emerHTML || "<p class='text-muted small my-2'>No emergency contacts.</p>";
    }
}

function searchContact(searchValue) {
    var term = searchValue.toLowerCase().trim();
    if (!term) {
        displayContacts(contacts);
        return;
    }

    var searchContactList = contacts.filter(function (contact) {
        var nameMatch = contact.fullName && contact.fullName.toLowerCase().includes(term);
        var phoneMatch = contact.phoneNumber && contact.phoneNumber.toLowerCase().includes(term);
        var emailMatch = contact.emailAddress && contact.emailAddress.toLowerCase().includes(term);
        var addressMatch = contact.address && contact.address.toLowerCase().includes(term);

        return nameMatch || phoneMatch || emailMatch || addressMatch;
    });

    displayContacts(searchContactList);
}