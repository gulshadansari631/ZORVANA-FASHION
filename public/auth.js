
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyC6ljZWr8cDxEtPuziF7DhxQYiykFRocOc",
  authDomain: "zorvana-fashion-new.firebaseapp.com",
  projectId: "zorvana-fashion-new",
  storageBucket: "zorvana-fashion-new.firebasestorage.app",
  messagingSenderId: "328407308597",
  appId: "1:328407308597:web:3a36dbb2e6c80e971ad47c"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

let currentUser = null;
let savedAddresses = [];

const authUI = document.createElement("div");
authUI.id = "zorvanaAuth";
authUI.innerHTML = `
  <div id="authStatus">Checking account...</div>
  <button id="loginOpen">LOGIN / SIGN UP</button>
  <button id="profileBtn" style="display:none">MY PROFILE</button>
  <button id="myOrdersBtn">MY ORDERS</button>
  <button id="logoutBtn" style="display:none">LOGOUT</button>
`;

const header = document.querySelector("header");
if (header) header.after(authUI);

const style = document.createElement("style");
style.textContent = `
#zorvanaAuth{display:none!important}
#zorvanaAuth button{padding:10px 15px;margin:5px;border:0;border-radius:5px;background:#2874f0;color:white;font-weight:bold}
#authModal,#profileModal{display:none;position:fixed;inset:0;background:#000b;z-index:20000;padding:20px;overflow:auto}
.authBox,.profileBox{background:white;color:#222;max-width:400px;margin:40px auto;padding:20px;border-radius:12px}
.authBox button,.profileBox button{width:100%;padding:12px;margin:6px 0;border:0;border-radius:5px;background:#2874f0;color:white}
#profilePhoto{width:90px;height:90px;border-radius:50%;object-fit:cover}
#myOrders{padding:15px;background:white;margin:15px auto;border-radius:12px;max-width:900px;color:#222;min-height:60vh}
body.orders-view .hero,body.orders-view .quick-cats,body.orders-view #shop,body.orders-view .offer-banner,body.orders-view .service-strip,body.orders-view footer{display:none!important}
body.orders-view #subcategoryPanel,
body.orders-view #categoryNav,
body.orders-view #seasonNav,
body.zv-orders-view #subcategoryPanel,
body.zv-orders-view #categoryNav,
body.zv-orders-view #seasonNav {
  display: none !important;
}
body.orders-view #myOrders{display:block!important}
body.orders-view{background:#f6f6f6}
.customerOrder{background:white;border:1px solid #ddd;border-radius:12px;padding:15px;margin:15px 0;color:#222}
.customerOrder img{width:100px;height:100px;object-fit:contain}
.orderProduct{display:flex;gap:15px;align-items:center;margin:15px 0}
.trackLine{display:flex;justify-content:space-between;gap:5px;margin:20px 0}
.trackStep{flex:1;text-align:center;font-size:11px;color:#888}
.trackDot{width:18px;height:18px;border-radius:50%;border:2px solid #aaa;margin:0 auto 7px;background:white}
.trackStep.done .trackDot{background:#16853c;border-color:#16853c}
.trackStep.done{color:#16853c;font-weight:bold}
.trackHistory{background:#f5f6f8;padding:12px;border-radius:8px;margin-top:12px}
#checkoutAddressPanel{
 background:#fff5f7;
 border:1px solid #f1dce2;
 padding:14px;
 margin:12px 0;
 border-radius:14px;
 text-align:left;
}
#checkoutAddressPanel .addressCard{
 background:#fff0f3;
 border:2px solid #c65b78;
 border-radius:12px;
 padding:13px;
 margin:10px 0;
}
#checkoutAddressPanel .addressCard button{
 width:auto;
 padding:10px 13px;
 margin:8px 5px 0 0;
 border-radius:6px;
 font-weight:700;
}
.addressCard{background:white;border:1px solid #ddd;border-radius:9px;padding:12px;margin:10px 0}
`;

document.head.appendChild(style);

const modal = document.createElement("div");
modal.id = "authModal";
modal.innerHTML = `
  <div class="authBox">
    <button id="authClose">✕ CLOSE</button>
    <h2>Customer Login</h2>
    <button id="googleLogin">Continue with Google</button>
    <p id="authMessage"></p>
  </div>
`;
document.body.appendChild(modal);

const profileModal = document.createElement("div");
profileModal.id = "profileModal";
profileModal.innerHTML = `
  <div class="profileBox">
    <button id="profileClose">✕ CLOSE</button>
    <h2>MY PROFILE</h2>
    <img id="profilePhoto" alt="Profile photo">
    <h3 id="profileName"></h3>
    <p id="profileEmail"></p>
    <button id="profileOrders">MY ORDERS</button>
    <div id="savedAddresses"></div>
    <button id="profileLogout" style="background:#d32f2f">LOGOUT</button>
  </div>
`;
document.body.appendChild(profileModal);

function message(text) {
  document.getElementById("authMessage").textContent = text;
}

function openLogin() {
  modal.style.display = "block";
}

document.getElementById("loginOpen").onclick = openLogin;

document.getElementById("authClose").onclick = () => {
  modal.style.display = "none";
};

document.getElementById("googleLogin").onclick = async () => {
  try {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
    modal.style.display = "none";
  } catch (error) {
    message(error.message);
  }
};

document.getElementById("profileBtn").onclick = async () => {
  if (!currentUser) return;

  document.getElementById("profileName").textContent =
    currentUser.displayName || "Customer";

  document.getElementById("profileEmail").textContent =
    currentUser.email || "";

  const photo = document.getElementById("profilePhoto");
  photo.src = currentUser.photoURL || "";
  photo.style.display = currentUser.photoURL ? "block" : "none";

  profileModal.style.display = "block";
  await renderAddresses();
};

document.getElementById("profileClose").onclick = () => {
  profileModal.style.display = "none";
};

document.getElementById("profileLogout").onclick = async () => {
  try {
    await signOut(auth);
    profileModal.style.display = "none";
  } catch (error) {
    alert(error.message);
  }
};

document.getElementById("profileOrders").onclick = () => {
  profileModal.style.display = "none";
  document.getElementById("myOrdersBtn").click();
};

document.getElementById("logoutBtn").onclick = async () => {
  try {
    await signOut(auth);
    profileModal.style.display = "none";
  } catch (error) {
    alert(error.message);
  }
};

// ADDRESS DATABASE API

async function addressRequest(method = "GET", data = null) {
  if (!currentUser) throw new Error("Please login first.");

  const token = await currentUser.getIdToken();

  const response = await fetch("/api/addresses", {
    method,
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token
    },
    ...(data ? { body: JSON.stringify(data) } : {})
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "Address request failed");
  }

  return result;
}

// PROFILE ADDRESS MANAGEMENT

async function renderAddresses() {
  const box = document.querySelector("#zvPage #zvSavedAddresses") ||
            document.getElementById("savedAddresses");
  if (!box) return;

  box.innerHTML = "<h3>Saved Delivery Addresses</h3>";

  try {
    savedAddresses = await addressRequest("GET");

    const add = document.createElement("button");
    add.textContent = "+ ADD NEW ADDRESS";
    add.onclick = () => showAddressForm();
    box.appendChild(add);

    const formBox = document.createElement("div");
    formBox.id = "addressFormBox";
    box.appendChild(formBox);

    savedAddresses.forEach((a, index) => {
      const card = document.createElement("div");
      card.className = "addressCard";

      const heading = document.createElement("b");
      heading.textContent = a.name + (a.is_default ? " ✓ DEFAULT" : "");

      const details = document.createElement("p");
      details.textContent =
        a.address + ", " + a.district + ", " + a.state + " - " + a.pincode;

      const phone = document.createElement("p");
      phone.textContent = "Phone: " + a.phone;

      const edit = document.createElement("button");
      edit.textContent = "CHANGE ADDRESS";
      edit.onclick = () => showAddressForm(index);

      const remove = document.createElement("button");
      remove.textContent = "DELETE";
      remove.style.background = "#d32f2f";
      remove.onclick = async () => {
        if (!confirm("Delete this address?")) return;
        try {
          await addressRequest("DELETE", { id: a.id });
          await renderAddresses();
        } catch (e) {
          alert(e.message);
        }
      };

      const makeDefault = document.createElement("button");
      makeDefault.textContent = "SET AS DEFAULT";
      makeDefault.onclick = async () => {
        try {
          await addressRequest("PATCH", { id: a.id });
          await renderAddresses();
        } catch (e) {
          alert(e.message);
        }
      };

      card.append(heading, details, phone, edit, remove, makeDefault);
      box.appendChild(card);
    });
  } catch (e) {
    box.innerHTML += "<p>" + e.message + "</p>";
  }
}

function showAddressForm(editIndex = -1) {
  const box = document.getElementById("addressFormBox");
  if (!box) return;

  const old = editIndex >= 0 ? savedAddresses[editIndex] : {};

  box.innerHTML = `
    <h3>${editIndex >= 0 ? "Change Address" : "Add New Address"}</h3>
    <input id="addrName" placeholder="Full Name">
    <input id="addrPhone" placeholder="10 digit mobile number" maxlength="10">
    <input id="addrPin" placeholder="6 digit PIN code" maxlength="6">
    <input id="addrState" placeholder="State">
    <input id="addrDistrict" placeholder="District / City">
    <textarea id="addrFull" placeholder="House No., Street, Area and Landmark"></textarea>
    <button id="saveAddress">SAVE ADDRESS</button>
    <button id="cancelAddress" style="background:#777">CANCEL</button>
  `;

  const fields = {
    addrName: old.name,
    addrPhone: old.phone,
    addrPin: old.pincode,
    addrState: old.state,
    addrDistrict: old.district,
    addrFull: old.address
  };

  Object.entries(fields).forEach(([id, value]) => {
    document.getElementById(id).value = value || "";
  });

  document.getElementById("cancelAddress").onclick = () => {
    box.innerHTML = "";
  };

  document.getElementById("saveAddress").onclick = async () => {
    const data = {
      name: document.getElementById("addrName").value.trim(),
      phone: document.getElementById("addrPhone").value.trim(),
      pincode: document.getElementById("addrPin").value.trim(),
      state: document.getElementById("addrState").value.trim(),
      district: document.getElementById("addrDistrict").value.trim(),
      address: document.getElementById("addrFull").value.trim(),
      is_default: editIndex < 0 && savedAddresses.length === 0
    };

    if (Object.values(data).some(v => !String(v).trim())) {
      alert("Please fill all address details.");
      return;
    }

    if (!/^[0-9]{10}$/.test(data.phone)) {
      alert("Enter a valid 10 digit mobile number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(data.pincode)) {
      alert("Enter a valid 6 digit PIN code.");
      return;
    }

    try {
      if (editIndex >= 0) {
        data.id = savedAddresses[editIndex].id;
        await addressRequest("PUT", data);
      } else {
        await addressRequest("POST", data);
      }

      await renderAddresses();
    } catch (e) {
      alert(e.message);
    }
  };
}

// CHECKOUT ADDRESS MANAGEMENT

const checkoutForm = document.querySelector('form[name="orders"]');

if (checkoutForm) {
  const addressPanel = document.createElement("div");
  addressPanel.id = "checkoutAddressPanel";
  checkoutForm.before(addressPanel);

  function fillCheckoutAddress(a) {
    const fields = {
      customer_name: a.name,
      phone: a.phone,
      address: a.address,
      state: a.state,
      district: a.district,
      pincode: a.pincode
    };

    Object.entries(fields).forEach(([name, value]) => {
      const field = checkoutForm.querySelector(`[name="${name}"]`);
      if (field) field.value = value || "";
    });
  }

  async function showCheckoutAddresses() {
    addressPanel.innerHTML = "<h3>Delivering to</h3>";

    if (!currentUser) {
      addressPanel.innerHTML += "<p>Please login to manage saved addresses.</p>";
      return;
    }

    try {
      const addresses = await addressRequest("GET");

      const list = document.createElement("div");
      addressPanel.appendChild(list);

      addresses.forEach(a => {
        const card = document.createElement("div");
        card.className = "addressCard";

        const title = document.createElement("b");
        title.textContent = a.name + (a.is_default ? " ✓ DEFAULT" : "");

        const details = document.createElement("p");
        details.textContent =
          a.address + ", " + a.district + ", " + a.state + " - " + a.pincode;

        const phone = document.createElement("p");
        phone.textContent = "Phone: " + a.phone;

        const deliver = document.createElement("button");
        deliver.type = "button";
        deliver.textContent = "✓ SELECTED ADDRESS";
        deliver.style.background = "#16853c";
        deliver.onclick = async () => {
          fillCheckoutAddress(a);
          try {
            await addressRequest("PATCH", { id: a.id });
            await showCheckoutAddresses();
          } catch (e) {
            alert(e.message);
          }
        };

        const change = document.createElement("button");
        change.type = "button";
        change.textContent = "CHANGE ADDRESS";
        change.onclick = () => showCheckoutAddressForm(a);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "DELETE";
        remove.style.background = "#d32f2f";
        remove.onclick = async () => {
          if (!confirm("Delete this address?")) return;
          try {
            await addressRequest("DELETE", { id: a.id });
            await showCheckoutAddresses();
          } catch (e) {
            alert(e.message);
          }
        };

        card.append(title, details, phone, deliver, change, remove);
        list.appendChild(card);
      });

      if (!addresses.length) {
        list.innerHTML = "<p>No saved address found. Add a delivery address.</p>";
      } else {
        const selected = addresses.find(a => a.is_default) || addresses[0];
        fillCheckoutAddress(selected);
      }

      const add = document.createElement("button");
      add.type = "button";
      add.textContent = "+ ADD NEW ADDRESS";
      add.onclick = () => showCheckoutAddressForm(null);
      addressPanel.appendChild(add);

      const formBox = document.createElement("div");
      formBox.id = "checkoutNewAddress";
      addressPanel.appendChild(formBox);

    } catch (e) {
      addressPanel.innerHTML += "<p>" + e.message + "</p>";
    }
  }

  function showCheckoutAddressForm(old = null) {
    const box = document.getElementById("checkoutNewAddress");
    if (!box) return;

    box.innerHTML = `
      <h3>${old ? "Change Address" : "Add New Address"}</h3>
      <input id="coName" placeholder="Full Name">
      <input id="coPhone" placeholder="Mobile Number" maxlength="10">
      <input id="coPin" placeholder="PIN Code" maxlength="6">
      <input id="coState" placeholder="State">
      <input id="coDistrict" placeholder="District / City">
      <textarea id="coAddress" placeholder="House No., Street, Area and Landmark"></textarea>
      <button type="button" id="coSave">SAVE ADDRESS</button>
      <button type="button" id="coCancel" style="background:#777">CANCEL</button>
    `;

    const values = {
      coName: old?.name,
      coPhone: old?.phone,
      coPin: old?.pincode,
      coState: old?.state,
      coDistrict: old?.district,
      coAddress: old?.address
    };

    Object.entries(values).forEach(([id, value]) => {
      const field = document.getElementById(id);
      field.value = value || "";
    });

    document.getElementById("coCancel").onclick = () => {
      box.innerHTML = "";
    };

    document.getElementById("coSave").onclick = async () => {
      const data = {
        name: document.getElementById("coName").value.trim(),
        phone: document.getElementById("coPhone").value.trim(),
        pincode: document.getElementById("coPin").value.trim(),
        state: document.getElementById("coState").value.trim(),
        district: document.getElementById("coDistrict").value.trim(),
        address: document.getElementById("coAddress").value.trim(),
        is_default: !old
      };

      if (Object.values(data).some(v => !String(v).trim())) {
        alert("Please fill all address details.");
        return;
      }

      if (!/^[0-9]{10}$/.test(data.phone)) {
        alert("Enter a valid 10 digit mobile number.");
        return;
      }

      if (!/^[0-9]{6}$/.test(data.pincode)) {
        alert("Enter a valid 6 digit PIN code.");
        return;
      }

      try {
        if (old) {
          data.id = old.id;
          await addressRequest("PUT", data);
        } else {
          await addressRequest("POST", data);
        }

        await showCheckoutAddresses();
      } catch (e) {
        alert(e.message);
      }
    };
  }

  window.showCheckoutAddresses = showCheckoutAddresses;
}
// ===============================
// THREE STEP CHECKOUT
// ===============================

(function () {
  const form = document.querySelector('form[name="orders"]');
  if (!form) return;

  const orderButton = document.getElementById("orderButton");
  if (!orderButton) return;

  let currentStep = 1;

  const style = document.createElement("style");
  style.textContent = `
    .zor-stepper {
      display:flex;
      justify-content:space-between;
      gap:8px;
      margin:20px 0;
    }
    .zor-step {
      flex:1;
      text-align:center;
      padding:12px 5px;
      border-radius:8px;
      background:#eee;
      color:#555;
      font-weight:600;
    }
    .zor-step.active {
      background:#16853c;
      color:white;
    }
    .zor-panel {
      display:none;
      padding:15px 0;
    }
    .zor-panel.active {
      display:block;
    }
    .zor-actions {
      display:flex;
      gap:10px;
      margin-top:20px;
    }
    .zor-actions button {
      flex:1;
      padding:13px;
      border:0;
      border-radius:6px;
      cursor:pointer;
    }
  `;
  document.head.appendChild(style);

  const stepper = document.createElement("div");
  stepper.className = "zor-stepper";
  stepper.innerHTML = `
    <div class="zor-step active">1. ADDRESS</div>
    <div class="zor-step">2. PAYMENT</div>
    <div class="zor-step">3. CONFIRM</div>
  `;

  const panels = document.createElement("div");
  panels.innerHTML = `
    <section class="zor-panel" id="zorAddress"></section>
    <section class="zor-panel" id="zorPayment"></section>
    <section class="zor-panel" id="zorConfirm"></section>
  `;

  form.prepend(stepper);
  form.insertBefore(panels, orderButton);

  const addressPanel = document.getElementById("checkoutAddressPanel");
  const addressSection = document.getElementById("zorAddress");
  const paymentSection = document.getElementById("zorPayment");
  const confirmSection = document.getElementById("zorConfirm");

  // Move saved address panel into step 1
  if (addressPanel) {
    addressSection.prepend(addressPanel);
  }

  // Move address fields into step 1
  const addressFields = [
    "customer_name",
    "phone",
    "address",
    "state",
    "district",
    "pincode"
  ];

   addressFields.forEach(name => {
    const field = form.querySelector(`[name="${name}"]`);
    if (!field) return;

    const label = field.previousElementSibling;
    const wrapper = document.createElement("div");
    wrapper.className = "zor-field-group";

    if (label && label.tagName === "LABEL") {
      addressSection.appendChild(wrapper);
      wrapper.appendChild(label);
      wrapper.appendChild(field);
    } else {
      addressSection.appendChild(wrapper);
      wrapper.appendChild(field);
    }
  }); 
  // Payment section
  const paymentField = form.querySelector('[name="payment"]');
  const paymentLabel = paymentField?.previousElementSibling;

  paymentSection.innerHTML = `
    <h3>Payment Method</h3>
    <div class="zor-payment-card">
      <strong>Cash on Delivery (COD)</strong>
      <p>Pay when your order is delivered.</p>
    </div>
  `;

  if (paymentField) {
    const paymentWrapper = document.createElement("div");
    paymentWrapper.className = "zor-field-group";
    paymentSection.appendChild(paymentWrapper);

    if (paymentLabel?.tagName === "LABEL") {
      paymentWrapper.appendChild(paymentLabel);
    }

    paymentWrapper.appendChild(paymentField);
  }

  // Confirmation section
  confirmSection.innerHTML = `
    <h3>Review Your Order</h3>
    <div id="zorOrderSummary"></div>
    <p>Please check your delivery details and payment method before placing the order.</p>
  `;

  const actions = document.createElement("div");
  actions.className = "zor-actions";
  actions.innerHTML = `
    <button type="button" id="zorBack">BACK</button>
    <button type="button" id="zorNext">CONTINUE</button>
  `;
  form.insertBefore(actions, orderButton);

  const steps = [...stepper.querySelectorAll(".zor-step")];

  function showStep(step) {
    currentStep = step;

    [addressSection, paymentSection, confirmSection].forEach((panel, index) => {
      panel.classList.toggle("active", index + 1 === step);
    });

    steps.forEach((item, index) => {
      item.classList.toggle("active", index + 1 === step);
    });

    document.getElementById("zorBack").style.display =
      step === 1 ? "none" : "block";

    document.getElementById("zorNext").style.display =
      step === 3 ? "none" : "block";

    orderButton.style.display = step === 3 ? "block" : "none";

    if (step === 3) {
      const summary = document.getElementById("zorOrderSummary");
      const names = {
        customer_name: "Name",
        phone: "Phone",
        address: "Address",
        district: "District",
        state: "State",
        pincode: "PIN Code"
      };

      summary.innerHTML = "";

      Object.entries(names).forEach(([name, label]) => {
        const field = form.querySelector(`[name="${name}"]`);
        const p = document.createElement("p");
        p.textContent = label + ": " + (field?.value || "Not entered");
        summary.appendChild(p);
      });

      const payment = document.createElement("p");
      payment.textContent = "Payment: Cash on Delivery";
      summary.appendChild(payment);
    }
  }

  function validateAddress() {
    for (const name of addressFields) {
      const field = form.querySelector(`[name="${name}"]`);
      if (!field || !field.value.trim()) {
        alert("Please complete all delivery address details.");
        field?.focus();
        return false;
      }
    }

    const phone = form.querySelector('[name="phone"]').value.trim();
    const pin = form.querySelector('[name="pincode"]').value.trim();

    if (!/^[0-9]{10}$/.test(phone)) {
      alert("Enter a valid 10 digit mobile number.");
      return false;
    }

    if (!/^[0-9]{6}$/.test(pin)) {
      alert("Enter a valid 6 digit PIN code.");
      return false;
    }

    return true;
  }

  document.getElementById("zorNext").onclick = () => {
    if (currentStep === 1 && !validateAddress()) return;
    showStep(currentStep + 1);
  };

  document.getElementById("zorBack").onclick = () => {
    if (currentStep > 1) showStep(currentStep - 1);
  };

  // Prevent order submission before final confirmation
    form.addEventListener("submit", event => {
    if (currentStep !== 3) {
      event.preventDefault();
      event.stopImmediatePropagation();
      alert("Please complete all 3 checkout steps.");
      return;
    }

    if (!validateAddress()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      showStep(1);
    }
  }, true);

  showStep(1);
})();
// LOGIN STATE

function updateLoginUI(user) {
  currentUser = user;

  document.getElementById("authStatus").textContent =
    user ? "Welcome to ZORVANA FASHION" : "Please login to order";

  document.getElementById("loginOpen").style.display =
    user ? "none" : "inline-block";

  document.getElementById("logoutBtn").style.display =
    user ? "inline-block" : "none";

  document.getElementById("profileBtn").style.display =
    user ? "inline-block" : "none";

  if (checkoutForm) {
    showCheckoutAddresses();
  }
}

onAuthStateChanged(auth, updateLoginUI, error => {
  document.getElementById("authStatus").textContent =
    "Login error: " + error.message;
});
// CUSTOMER REVIEW SUBMISSION
document.getElementById("submitReviewBtn")?.addEventListener("click", async () => {
  const btn = document.getElementById("submitReviewBtn");
  const product = document.getElementById("reviewProductName")?.value;
  const rating = Number(document.getElementById("reviewRating")?.value);
  const comment = document.getElementById("reviewComment")?.value.trim();
  const msg = document.getElementById("reviewMessage");

  if (!currentUser) {
    msg.textContent = "Please login first.";
    openLogin();
    return;
  }

  if (!product) {
    msg.textContent = "Product not found. Reopen the product.";
    return;
  }

  if (!comment) {
    msg.textContent = "Please write your review.";
    return;
  }

  btn.disabled = true;
  btn.textContent = "PLEASE WAIT...";

  try {
    const token = await currentUser.getIdToken();

    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify({
        product_name: product,
        rating,
        comment
      })
    });

    const result = await response.json();
    msg.textContent = result.message || result.error || "Something went wrong.";

    if (response.ok) {
      document.getElementById("reviewComment").value = "";
    }
  } catch (error) {
    msg.textContent = "Network error. Please try again.";
  } finally {
    btn.disabled = false;
    btn.textContent = "SUBMIT REVIEW";
  }
});
// BUY NOW LOGIN CHECK

const originalBuy = window.buy;

window.buy = function(product) {
  if (!currentUser) {
    openLogin();
    message("Login first to place your order.");
    return;
  }

  if (typeof originalBuy === "function") {
    originalBuy(product);
  }
};

// ORDER SUBMISSION

// LOAD APPROVED PRODUCT REVIEWS
async function loadProductReviews() {
  const product = document.getElementById("reviewProductName")?.value;
  const list = document.getElementById("reviewList");
  const averageElement = document.getElementById("reviewAverage");
  const totalElement = document.getElementById("reviewTotal");

  if (!product || !list) return;

  list.textContent = "Loading reviews...";

  try {
    const response = await fetch(
      "/api/reviews?product=" + encodeURIComponent(product),
      { cache: "no-store" }
    );

    if (!response.ok) throw new Error("Could not load reviews");

    const reviews = await response.json();

    const total = reviews.length;
    const average = total
      ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / total
      : 0;

    if (averageElement) {
      averageElement.textContent = average.toFixed(1) + " ★";
    }

    if (totalElement) {
      totalElement.textContent = total + " Customer Reviews";
    }

    list.replaceChildren();

    if (!total) {
      list.textContent = "No approved reviews yet.";
      return;
    }

    reviews.forEach(review => {
      const card = document.createElement("div");
      card.className = "review-item";

      const name = document.createElement("strong");
      name.textContent = review.customer_name || "Customer";

      const stars = document.createElement("div");
      const rating = Math.max(0, Math.min(5, Number(review.rating) || 0));
      stars.textContent = "★".repeat(rating) + "☆".repeat(5 - rating);
      stars.style.color = "#e6a400";

      const comment = document.createElement("p");
      comment.textContent = review.comment || "";

      card.append(name, stars, comment);
      list.appendChild(card);
    });
  } catch (error) {
    list.textContent = "Reviews could not be loaded.";
  }
}
window.loadProductReviews = loadProductReviews;

const orderForm = document.querySelector('form[name="orders"]');

if (orderForm) {
  orderForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentUser) {
      openLogin();
      return;
    }

    const button = document.getElementById("orderButton");

    if (button) {
      button.disabled = true;
      button.textContent = "PLEASE WAIT...";
    }

    try {
      const token = await currentUser.getIdToken();
      const productName = document.getElementById("checkoutProduct")?.value || "";

      const normalize = value =>
        (value || "").toLowerCase().replace(/[^a-z0-9]/g, "");

      const productCard = [...document.querySelectorAll(".card")].find(card => {
        const cardName = normalize(
          card.dataset.name || card.querySelector("h3")?.innerText
        );
        const orderName = normalize(productName);

        return cardName === orderName ||
          cardName.includes(orderName) ||
          orderName.includes(cardName);
      });

      const formData = new FormData(orderForm);

      if (productCard) {
        const img = productCard.querySelector("img");
        const price = productCard.querySelector(".price");

        if (img) formData.append("product_image", img.src);
        if (price) formData.append("product_price", price.innerText);
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + token
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error("Order could not be saved. Please try again.");
      }

      window.location.href = "/order-success.html";

    } catch (error) {
      alert(error.message);
      if (button) {
        button.disabled = false;
        button.textContent = "PLACE ORDER";
      }
    }
  });
}

// MY ORDERS AND TRACKING

document.getElementById("myOrdersBtn").onclick = async () => {
  document.body.classList.add("orders-view");

  if (!currentUser) {
    openLogin();
    return;
  }

  let box = document.getElementById("myOrders");

  if (!box) {
    box = document.createElement("section");
    box.id = "myOrders";
    document.body.appendChild(box);
  }

  box.innerHTML = "<h2>My Orders</h2><p>Loading...</p>";

  try {
    const token = await currentUser.getIdToken();

    const response = await fetch("/api/orders", {
      headers: { "Authorization": "Bearer " + token }
    });

    if (!response.ok) throw new Error("Could not load orders");

    const orders = await response.json();

    box.innerHTML = "<h2>My Orders</h2>";

    if (!orders.length) {
      box.innerHTML += "<p>No orders found.</p>";
      return;
    }

    const steps = [
      "Confirmed",
      "Shipped",
      "Out for Delivery",
      "Delivered"
    ];

    orders.forEach(order => {
      const trackingUpdates = order.tracking || [];
const returnUpdate = [...trackingUpdates].reverse().find(update =>
  ["Return Approved", "Return Rejected"].includes(update.status)
);
const status = returnUpdate ? returnUpdate.status : (order.status || "Pending");
const returnDecision = !!returnUpdate;
const cancelled = status === "Cancelled";

      const item = document.createElement("div");
      item.className = "customerOrder";

      const productRow = document.createElement("div");
      productRow.className = "orderProduct";

      if (order.product_image) {
        const image = document.createElement("img");
        image.src = order.product_image;
        image.alt = order.product || "Product";
        productRow.appendChild(image);
      }

      const info = document.createElement("div");

      const name = document.createElement("h3");
      name.textContent = order.product || "Product";

      const price = document.createElement("p");
      price.textContent = order.product_price || "";

      if (order.size && order.size !== "Not selected" && order.size !== "Not applicable") {
        const size = document.createElement("p");
        size.textContent = "Size: " + order.size;
        info.appendChild(size);
      }

      info.append(name, price);
      productRow.appendChild(info);
      item.appendChild(productRow);
// VIEW PRODUCT BUTTON
const viewProductBtn = document.createElement("button");
viewProductBtn.type = "button";
viewProductBtn.textContent = "VIEW PRODUCT";
viewProductBtn.style.cssText = `
  width:100%;
  padding:12px;
  margin:10px 0;
  background:#d41436;
  color:white;
  border:0;
  border-radius:7px;
  font-weight:bold;
  cursor:pointer;
`;

viewProductBtn.addEventListener("click", () => {
  if (window.zorvanaOpenOrderedProduct) {
    window.zorvanaOpenOrderedProduct(order.product);
  } else {
    alert("Product page is not ready. Please try again.");
  }
});

item.appendChild(viewProductBtn);

      const statusText = document.createElement("h3");
      statusText.textContent = cancelled
        ? "Order Cancelled"
        : "Order " + status;
      item.appendChild(statusText);

      if (order.expected_delivery && !cancelled && !returnDecision) {
        const delivery = document.createElement("p");
        const date = new Date(order.expected_delivery + "T00:00:00");

        delivery.textContent = "Expected Delivery: " +
          date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
          });

        delivery.style.fontWeight = "bold";
        item.appendChild(delivery);
      }

      if (cancelled && order.cancel_reason) {
        const reason = document.createElement("p");
        reason.textContent = "Cancellation Reason: " + order.cancel_reason;
        item.appendChild(reason);
      }

      if (status === "Confirmed") {
        const cancelButton = document.createElement("button");
        cancelButton.textContent = "CANCEL ORDER";
        cancelButton.style.cssText =
          "background:#d32f2f;color:white;padding:10px;border:0;border-radius:6px";

        const panel = document.createElement("div");
        panel.style.display = "none";

        const select = document.createElement("select");
        select.style.cssText = "width:100%;padding:10px;margin:10px 0";
        select.innerHTML = `
          <option value="">Select reason</option>
          <option value="Ordered by mistake">Ordered by mistake</option>
          <option value="Found a better price">Found a better price</option>
          <option value="Delivery taking too long">Delivery taking too long</option>
          <option value="Want to change product or size">Want to change product or size</option>
          <option value="Other">Other</option>
        `;

        const other = document.createElement("textarea");
        other.placeholder = "Enter your reason";
        other.style.cssText = "width:100%;padding:10px;box-sizing:border-box";

        const confirm = document.createElement("button");
        confirm.textContent = "CONFIRM CANCELLATION";
        confirm.style.cssText =
          "background:#d32f2f;color:white;padding:10px;border:0;border-radius:6px;margin:5px";

        const close = document.createElement("button");
        close.textContent = "KEEP ORDER";
        close.style.cssText =
          "background:#777;color:white;padding:10px;border:0;border-radius:6px;margin:5px";

        cancelButton.onclick = () => {
          panel.style.display =
            panel.style.display === "none" ? "block" : "none";
        };

        close.onclick = () => {
          panel.style.display = "none";
          select.value = "";
          other.value = "";
        };

        confirm.onclick = async () => {
          const reason = select.value === "Other"
            ? other.value.trim()
            : select.value;

          if (!reason) {
            alert("Please select or enter a reason.");
            return;
          }

          confirm.disabled = true;
          confirm.textContent = "PLEASE WAIT...";

          try {
            const cancelToken = await currentUser.getIdToken();

            const result = await fetch("/api/orders", {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + cancelToken
              },
              body: JSON.stringify({
                id: order.id,
                cancel_reason: reason
              })
            });

            const data = await result.json();

            if (!result.ok) {
              throw new Error(data.error || "Cancellation failed");
            }

            alert("Order cancelled successfully.");
            document.getElementById("myOrdersBtn").click();

          } catch (error) {
            alert(error.message);
            confirm.disabled = false;
            confirm.textContent = "CONFIRM CANCELLATION";
          }
        };

        panel.append(select, other, confirm, close);
        item.append(cancelButton, panel);
      }

      if (!cancelled && !returnDecision) {
        const timeline = document.createElement("div");
        timeline.className = "trackLine";

        const currentIndex = steps.indexOf(status);

        steps.forEach((step, index) => {
          const stepBox = document.createElement("div");
          stepBox.className = "trackStep";

          if (currentIndex >= index) stepBox.classList.add("done");

          const dot = document.createElement("div");
          dot.className = "trackDot";

          const label = document.createElement("span");
          label.textContent = step;

          stepBox.append(dot, label);
          timeline.appendChild(stepBox);
        });

        item.appendChild(timeline);
      }

      const historyBox = document.createElement("div");
      historyBox.className = "trackHistory";

      const heading = document.createElement("b");
      heading.textContent = "Order Updates";
      historyBox.appendChild(heading);

const visibleUpdates = returnUpdate
  ? trackingUpdates.slice(0, trackingUpdates.indexOf(returnUpdate) + 1)
  : trackingUpdates;

visibleUpdates.forEach(update => {
  const line = document.createElement("p");
  const date = update.updated_at
    ? new Date(update.updated_at).toLocaleString("en-IN")
    : "";

  line.textContent = "✓ " + update.status + " " + date;
  historyBox.appendChild(line);
});
      item.appendChild(historyBox);
      box.appendChild(item);
    });

    box.scrollIntoView({ behavior: "smooth" });

  } catch (error) {
    box.textContent = error.message;
  }
};

// BOTTOM NAVIGATION CONNECTIONS

window.openOrders = function() {
  document.body.classList.add("orders-view");
  document.getElementById("myOrdersBtn").click();
};

window.openProfile = function() {
  document.body.classList.remove("orders-view");

  if (currentUser) {
    document.getElementById("profileBtn").click();
  } else {
    openLogin();
    message("Login to view your profile and saved addresses.");
  }
};

// ===== ZORVANA MEESHO STYLE ACCOUNT + ORDERS + TRACKING =====
(function () {
  const css = document.createElement("style");
  css.textContent = `
  body.zv-page-mode{background:#f5f5f5!important}
    body.zv-page-mode #bannerSlider,
  body.orders-view #bannerSlider {
    display: none !important;
  }
  body.zv-page-mode .topbar,
  body.zv-page-mode header,
  body.zv-page-mode .hero,
  body.zv-page-mode .quick-cats,
  body.zv-page-mode #shop,
  body.zv-page-mode .offer-banner,
  body.zv-page-mode .service-strip,
  body.zv-page-mode footer{display:none!important}

  #zvPage{display:none;max-width:760px;min-height:80vh;
    margin:auto;padding:16px 13px 95px;color:#222}
  body.zv-account-view #zvPage,
  body.zv-orders-view #zvPage,
  body.zv-detail-view #zvPage{display:block}

  #zvPage .zv-head{display:flex;align-items:center;gap:12px;margin-bottom:18px}
  #zvPage .zv-back{border:0;background:white;border-radius:50%;
    width:40px;height:40px;font-size:25px}
  #zvPage h2{font-size:21px;margin:0}
  .zv-panel,.zv-order{background:white;border:1px solid #eee;
    border-radius:12px;padding:16px;margin:12px 0}
  .zv-account-user{display:flex;align-items:center;gap:13px}
  .zv-avatar{width:58px;height:58px;border-radius:50%;
    object-fit:cover;background:#eee;display:flex;align-items:center;
    justify-content:center;font-size:25px}
  .zv-menu{display:flex;align-items:center;gap:14px;padding:17px 5px;
    border-bottom:1px solid #eee;cursor:pointer}
  .zv-menu:last-child{border-bottom:0}
  .zv-menu-icon{width:28px;text-align:center;font-size:23px}
  .zv-menu b{flex:1;font-size:15px}
  .zv-arrow{color:#999;font-size:20px}
  .zv-order-top{display:flex;justify-content:space-between;
    gap:8px;align-items:center;font-size:13px;color:#666}
  .zv-order-product{display:flex;gap:12px;align-items:center;margin:13px 0}
  .zv-order-product img{width:85px;height:95px;object-fit:contain;
    background:#f7f7f7;border-radius:8px}
  .zv-order-product h3{font-size:15px;margin:0 0 7px}
  .zv-status{color:#16853c;font-weight:bold;font-size:14px}
  .zv-primary{width:100%;padding:13px;border:0;border-radius:7px;
    background:#d71936;color:white;font-weight:bold;margin-top:10px}
  .zv-track{display:flex;justify-content:space-between;gap:3px;
    margin:22px 0 15px;position:relative}
  .zv-track:before{content:"";position:absolute;top:11px;
    left:8%;right:8%;height:3px;background:#ddd}
  .zv-track-step{z-index:1;flex:1;text-align:center;font-size:10px;color:#888}
  .zv-track-dot{width:23px;height:23px;border:2px solid #bbb;
    background:white;border-radius:50%;margin:0 auto 8px;
    display:flex;align-items:center;justify-content:center}
  .zv-track-step.done{color:#16853c;font-weight:bold}
  .zv-track-step.done .zv-track-dot{background:#16853c;
    border-color:#16853c;color:white}
  .zv-detail-label{font-size:12px;color:#777;margin-bottom:5px}
  .zv-address{line-height:1.6;font-size:14px}
  .zv-history p{font-size:13px;border-bottom:1px solid #eee;padding:8px 0;margin:0}
  body.zv-page-mode .bottom-nav{z-index:100}
  @media(max-width:480px){
    .zv-track-step{font-size:9px}
    .zv-order-product img{width:75px;height:85px}
  }`;
  document.head.appendChild(css);

  const page=document.createElement("main");
  page.id="zvPage";
  document.body.appendChild(page);

  const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));

  const dateText=v=>{
    if(!v)return "Date not updated";
    const d=new Date(v);
    return isNaN(d)?"Date not updated":
      d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
  };

  const moneyText=v=>{
    if(!v)return "Cash on Delivery";
    return String(v).includes("₹")?String(v):"₹"+v;
  };

  let cachedOrders=[];

  function showPage(mode,title,body){
    document.body.classList.remove(
      "orders-view","zv-account-view","zv-orders-view","zv-detail-view"
    );
    document.body.classList.add("zv-page-mode",mode);
    page.innerHTML=`
      <div class="zv-head">
        <button class="zv-back" id="zvBack">‹</button>
        <h2>${title}</h2>
      </div>${body}`;
    window.scrollTo({top:0,behavior:"smooth"});
  }

  function menuRow(icon,label,action){
    return `<div class="zv-menu" data-action="${action}">
      <span class="zv-menu-icon">${icon}</span>
      <b>${label}</b><span class="zv-arrow">›</span>
    </div>`;
  }

  async function accountPage(){
    if(!currentUser){
      openLogin();
      message("Login to view your account.");
      return;
    }

    const photo=currentUser.photoURL
      ?`<img class="zv-avatar" src="${safe(currentUser.photoURL)}">`
      :`<div class="zv-avatar">👤</div>`;

    showPage("zv-account-view","Account",`
      <section class="zv-panel zv-account-user">
        ${photo}
        <div>
          <b>${safe(currentUser.displayName||"Customer")}</b>
          <div style="font-size:13px;color:#777;margin-top:5px">
            ${safe(currentUser.email||"")}
          </div>
        </div>
      </section>
      <section class="zv-panel">
        ${menuRow("📦","My Orders","orders")}
        ${menuRow("♡","My Wishlist","wishlist")}
        ${menuRow("📍","Saved Addresses","addresses")}
        ${menuRow("🎧","Help & Support","help")}
        ${menuRow("⚙","Settings","settings")}
        ${menuRow("↪","Logout","logout")}
      </section>
    `);

    page.querySelectorAll("[data-action]").forEach(el=>{
      el.onclick=async()=>{
        const action=el.dataset.action;

        if(action==="orders")ordersPage();

        if(action==="wishlist"){
          document.body.classList.remove("zv-page-mode","zv-account-view");
          if(window.showWishlist)window.showWishlist();
        }

        if(action==="addresses"){
          showPage("zv-account-view","Saved Addresses",
            '<section class="zv-panel"><div id="zvSavedAddresses"></div></section>');
          await renderAddresses();
        }

        if(action==="logout"){
          if(confirm("Are you sure you want to logout?")){
            await signOut(auth);
            document.body.classList.remove("zv-page-mode");
          }
        }

        if(action==="help"){
          showPage("zv-account-view","Help & Support",
            '<section class="zv-panel">Contact ZORVANA FASHION customer support for help.</section>');
        }

        if(action==="settings"){
          showPage("zv-account-view","Settings",
            '<section class="zv-panel">Account settings</section>');
        }
      };
    });

    document.getElementById("zvBack").onclick=()=>window.goHome?.();
  }

  function trackingDate(order,status){
    const rows=Array.isArray(order.tracking)?order.tracking:[];
    const found=rows.find(x=>
      String(x.status||"").toLowerCase()===status.toLowerCase()
    );
    return found?.updated_at||found?.created_at||null;
  }

function statusIndex(status){
  const s=String(status||"Pending").toLowerCase();
  if(s.includes("cancel"))return -1;
  if(s.includes("deliver")&&!s.includes("out"))return 4;
  if(s.includes("out for"))return 3;
  if(s.includes("ship")||s.includes("dispatch"))return 2;
  if(s.includes("confirm"))return 1;
  return 0;
}  

  function orderCard(o,i){
    return `<article class="zv-order">
      <div class="zv-order-top">
        <span>${dateText(o.created_at||o.order_date)}</span>
      </div>
      <div class="zv-order-product">
        ${o.product_image?`<img src="${safe(o.product_image)}" alt="Product">`:""}
        <div>
          <h3>${safe(o.product||"Fashion Product")}</h3>
          <div>${moneyText(o.product_price||o.amount)}</div>
          ${o.size?`<small>Size: ${safe(o.size)}</small>`:""}
        </div>
      </div>
      <div class="zv-status">${safe(o.status||"Pending")}</div>
      <button class="zv-primary" data-detail="${i}">
        TRACK ORDER / VIEW DETAILS
      </button>
    </article>`;
  }

  async function ordersPage(){
    if(!currentUser){
      openLogin();
      message("Login to see your orders.");
      return;
    }

    showPage("zv-orders-view","My Orders",
      '<div class="zv-panel">Loading your orders...</div>');

    try{
      const token=await currentUser.getIdToken();
      const res=await fetch("/api/orders",{
        headers:{"Authorization":"Bearer "+token}
      });
      if(!res.ok)throw new Error("Could not load orders.");

      cachedOrders=await res.json();
      if(!Array.isArray(cachedOrders))cachedOrders=[];

      page.innerHTML=`
        <div class="zv-head">
          <button class="zv-back" id="zvBack">‹</button>
          <h2>My Orders</h2>
        </div>
        ${cachedOrders.length
          ?cachedOrders.map(orderCard).join("")
          :'<section class="zv-panel" style="text-align:center;padding:35px 15px"><div style="font-size:42px">📦</div><h3>No orders yet</h3><p style="color:#777">Your orders will appear here.</p><button class="zv-primary" id="zvShop">START SHOPPING</button></section>'
        }`;

      document.getElementById("zvBack").onclick=accountPage;
      document.getElementById("zvShop")?.addEventListener("click",()=>window.goHome?.());

      page.querySelectorAll("[data-detail]").forEach(btn=>{
        btn.onclick=()=>orderDetails(cachedOrders[Number(btn.dataset.detail)]);
      });

    }catch(e){
      showPage("zv-orders-view","My Orders",
        `<section class="zv-panel">${safe(e.message)}</section>`);
    }
  }

  
function orderDetails(o){
  if(!o)return;

  const status=o.status||"Pending";
  const idx=statusIndex(status);
  const cancelled=idx===-1;
  const delivered=idx===4;
const canCancel=["PIN Verification Pending","Pending","Confirmed"].includes(status);
  const returnDecision = ["Return Approved", "Return Rejected"].includes(status);
  const stages=[
    "Order Placed","Confirmed","Shipped",
    "Out for Delivery","Delivered"
  ];

  const statusForDate=[
    "Confirmed","Confirmed","Shipped",
    "Out for Delivery","Delivered"
  ];

  const address=[
    o.address,o.district,o.state,o.pincode
  ].filter(Boolean).join(", ");

const trackingList = o.tracking || [];
const decisionIndex = trackingList.findIndex(t =>
  ["Return Approved", "Return Rejected"].includes(t.status)
);

const visibleTracking = decisionIndex >= 0
  ? trackingList.slice(0, decisionIndex + 1)
  : trackingList;

const history = visibleTracking.map(t => `
  <p class="zv-new-history-row">
    <span>✓</span>
    <b>${safe(t.status)}</b>
    <small>${dateText(t.updated_at || t.created_at)}</small>
  </p>
`).join("") || "<p>Order updates will appear here.</p>";  
  const productName=o.product||"Fashion Product";

  showPage("zv-detail-view","Order Details",`
    <style>
      .zv-new-panel{
        background:#fff;border:1px solid #eee;
        border-radius:15px;padding:16px;margin:12px 0;
        box-shadow:0 2px 8px #0000000d;
      }
      .zv-new-product{
        display:flex;align-items:center;gap:12px;
        margin:16px 0;
      }
      .zv-new-product img{
        width:105px;height:110px;object-fit:contain;
        border-radius:12px;background:#f5f5f5;
      }
      .zv-new-product-info{flex:1;min-width:0}
      .zv-new-product-info h3{font-size:16px;margin:0 0 7px}
      .zv-new-product-info strong{
        display:block;font-size:21px;margin:6px 0;
      }
      .zv-new-btn{
        width:100%;padding:14px;border:0;
        border-radius:9px;background:#d71936;
        color:white;font-weight:bold;margin-top:10px;
      }
      .zv-new-delivered{
        background:#effaf0;border-radius:12px;
        padding:14px;color:#087d2c;
      }
      .zv-new-delivered strong{
        display:block;font-size:21px;
      }
      .zv-new-track{
        display:flex;justify-content:space-between;
        gap:3px;margin:25px 0 15px;position:relative;
      }
      .zv-new-track:before{
        content:"";position:absolute;top:13px;
        left:8%;right:8%;height:4px;background:#ddd;
      }
      .zv-new-step{
        z-index:1;flex:1;text-align:center;
        font-size:10px;display:flex;
        flex-direction:column;align-items:center;gap:6px;
      }
      .zv-new-dot{
        width:28px;height:28px;border-radius:50%;
        border:2px solid #bbb;background:white;
        display:grid;place-items:center;
      }
      .zv-new-step.done{color:#087d2c;font-weight:bold}
      .zv-new-step.done .zv-new-dot{
        background:#168b37;color:white;border-color:#168b37;
      }
      .zv-new-step small{font-size:9px;color:#777}
      .zv-new-actions{
        display:grid;grid-template-columns:1fr 1fr;
        gap:10px;margin-top:15px;
      }
      .zv-new-action{
        border:1px solid #d71936;border-radius:10px;
        padding:12px;text-align:center;color:#c8102e;
      }
      .zv-new-action small{display:block;color:#555;margin-top:5px}
      .zv-new-address{line-height:1.7;font-size:14px}
      .zv-new-history-row{
        display:flex;align-items:center;gap:8px;
        border-bottom:1px solid #eee;padding:10px 0;
        font-size:13px;
      }
      .zv-new-history-row span{color:#16853c}
      .zv-new-history-row small{margin-left:auto;color:#777}
      @media(max-width:420px){
        .zv-new-step{font-size:9px}
        .zv-new-step small{font-size:8px}
        .zv-new-product img{width:85px;height:95px}
      }
    </style>

    <section class="zv-new-panel">
      <div class="zv-order-top">
        <span>Ordered on: ${dateText(o.created_at||o.order_date)}</span>
      </div>

      <div class="zv-new-product">
        ${o.product_image?`<img src="${safe(o.product_image)}" alt="Product">`:""}
        <div class="zv-new-product-info">
          <h3>${safe(productName)}</h3>
          <div>${o.size?"Size: "+safe(o.size)+" | ":""}Qty: ${safe(o.quantity||1)}</div>
          <strong>${moneyText(o.product_price||o.amount)}</strong>
          <small>Payment: ${safe(o.payment_method||"Cash on Delivery")}</small>
        </div>
      </div>

      <button class="zv-new-btn" id="zvViewProduct">
        VIEW PRODUCT
      </button>
    </section>

    <section class="zv-new-panel">
      <div class="zv-new-delivered">
        <strong>${cancelled?"Order Cancelled":safe(status)}</strong>
        ${delivered?"Your order has been delivered.":"Order status and tracking updates."}
      </div>

      ${!cancelled && !returnDecision?`
        <div class="zv-new-track">
          ${stages.map((stage,i)=>{
            const done=idx>=[0,1,2,3,4][i];
            return `
              <div class="zv-new-step ${done?"done":""}">
                <span class="zv-new-dot">${done?"✓":""}</span>
                <b>${stage}</b>
                <small>${dateText(trackingDate(o,statusForDate[i]) || (i===0 ? (o.created_at||o.order_date) : null))}</small>
              </div>
            `;
          }).join("")}
        </div>
      `:""}

            ${delivered?`
        <button class="zv-new-btn" id="zvRateReview">
          ☆ RATE & REVIEW
        </button>
                <button class="zv-new-btn" id="zvReturnOrder"
          style="background:#fff;color:#d71936;border:1px solid #d71936">
          ↶ REQUEST RETURN
        </button>
        <small style="display:block;text-align:center;color:#666;margin-top:6px">
          Return within 2 days of delivery.
        </small>
      `:""}

      ${canCancel?`
        <button class="zv-new-btn" id="zvCancelOrder"
          style="background:#d71936;color:white">
          ⊗ CANCEL ORDER
        </button>
      `:""}
    </section>

  ${o.expected_delivery&&!delivered&&!cancelled&&!returnDecision?`
      <section class="zv-new-panel">
        <b>▣ Expected Delivery</b>
        <strong style="float:right">${dateText(o.expected_delivery)}</strong>
      </section>
    `:""}
<section class="zv-new-panel zv-new-address">
      <b>⌖ Delivery Address</b>
        <strong>${safe(o.customer_name||o.name||"Customer")}</strong><br>
        ${safe(address||"Address details unavailable")}<br>
        ${safe(o.phone||"")}
    </section>

    <section class="zv-new-panel">
      <h3>▤ Order Updates</h3>
      ${history}
    </section>
  `);

  document.getElementById("zvBack").onclick=ordersPage;

  document.getElementById("zvViewProduct")?.addEventListener("click",()=>{
    if(typeof window.zorvanaOpenOrderedProduct==="function"){
      window.zorvanaOpenOrderedProduct(productName);
    }else{
      alert("Product page is not available.");
    }
  });

  document.getElementById("zvRateReview")?.addEventListener("click",()=>{
    if(typeof window.zorvanaOpenOrderedProduct==="function"){
      window.zorvanaOpenOrderedProduct(productName);
    }
  });
  
  document.getElementById("zvReturnOrder")?.addEventListener("click",()=>{
    const oldModal=document.getElementById("zvReturnModal");
    if(oldModal)oldModal.remove();

    const modal=document.createElement("div");
    modal.id="zvReturnModal";
    modal.style.cssText="position:fixed;inset:0;z-index:99999;background:#0009;display:flex;align-items:center;justify-content:center;padding:18px";

    modal.innerHTML=`
      <div style="width:100%;max-width:440px;background:#fff;border-radius:16px;padding:20px;color:#222">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <h3 style="margin:0">Request Return</h3>
          <button type="button" id="zvReturnClose" style="border:0;background:#f3f3f3;border-radius:50%;width:34px;height:34px;font-size:20px">×</button>
        </div>
        <p style="font-size:13px;color:#666">Please select your return reason.</p>
        <div style="display:grid;gap:9px">
          ${["Product is damaged","Wrong product received","Product is different from description","Size or fitting issue","Quality is not satisfactory","Other"].map((r,i)=>`
            <label style="display:flex;gap:10px;padding:10px;border:1px solid #e5e5e5;border-radius:9px">
              <input type="radio" name="zvReturnReason" value="${r}" ${i===0?"checked":""}>
              <span>${r}</span>
            </label>
          `).join("")}
        </div>
        <textarea id="zvReturnOther" rows="3" placeholder="Write your reason..." style="display:none;width:100%;box-sizing:border-box;margin-top:11px;padding:11px;border:1px solid #ddd;border-radius:9px"></textarea>
        <p id="zvReturnError" style="display:none;color:#d71936;font-size:12px"></p>
        <div style="display:flex;gap:10px;margin-top:16px">
          <button type="button" id="zvReturnKeep" style="flex:1;padding:13px;border:1px solid #ddd;border-radius:9px;background:#fff">Close</button>
          <button type="button" id="zvReturnSubmit" style="flex:1;padding:13px;border:0;border-radius:9px;background:#d71936;color:white;font-weight:bold">Submit Request</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    const closeModal=()=>modal.remove();
    modal.querySelector("#zvReturnClose").onclick=closeModal;
    modal.querySelector("#zvReturnKeep").onclick=closeModal;
    modal.addEventListener("click",e=>{
      if(e.target===modal)closeModal();
    });

    const otherBox=modal.querySelector("#zvReturnOther");
    modal.querySelectorAll('input[name="zvReturnReason"]').forEach(input=>{
      input.addEventListener("change",()=>{
        otherBox.style.display=input.value==="Other"&&input.checked?"block":"none";
      });
    });

    modal.querySelector("#zvReturnSubmit").onclick=async()=>{
      const selected=modal.querySelector('input[name="zvReturnReason"]:checked');
      const reason=selected?.value==="Other"?otherBox.value.trim():selected?.value;
      const error=modal.querySelector("#zvReturnError");
      if(!reason){
        error.textContent="Please enter your return reason.";
        error.style.display="block";
        return;
      }

      const submit=modal.querySelector("#zvReturnSubmit");
      submit.disabled=true;
      submit.textContent="PLEASE WAIT...";

      try{
        const user=auth.currentUser;
if(!user){
  throw new Error("Please refresh the page and try again.");
}
const token=await user.getIdToken();
const res=await fetch("/api/orders",{
          method:"PATCH",
          headers:{
            "Content-Type":"application/json",
            "Authorization":"Bearer "+token
          },
          body:JSON.stringify({
            id:o.id,
            return_reason:reason
          })
        });
        const data=await res.json();
        if(!res.ok)throw new Error(data.error||"Return request failed");

        closeModal();
        alert("Return request submitted. Awaiting admin approval.");
        ordersPage();
      }catch(e){
        error.textContent=e.message||"Return request failed. Please try again.";
        error.style.display="block";
        submit.disabled=false;
        submit.textContent="Submit Request";
      }
    };
  });

  document.getElementById("zvCancelOrder")?.addEventListener("click",()=>{
    const oldModal=document.getElementById("zvCancelModal");
    if(oldModal)oldModal.remove();

    const modal=document.createElement("div");
    modal.id="zvCancelModal";
    modal.style.cssText="position:fixed;inset:0;z-index:99999;background:#0009;display:flex;align-items:center;justify-content:center;padding:18px";

    modal.innerHTML=`
      <div style="width:100%;max-width:440px;background:#fff;border-radius:16px;padding:20px;box-shadow:0 12px 40px #0003;color:#222">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <h3 style="margin:0;font-size:20px">Cancel Order</h3>
          <button type="button" id="zvCancelClose" style="border:0;background:#f3f3f3;border-radius:50%;width:34px;height:34px;font-size:20px">×</button>
        </div>

        <p style="font-size:13px;color:#666;margin:0 0 15px">Please select a reason for cancelling your order.</p>

        <div style="display:grid;gap:9px">
          ${["Ordered by mistake","Delivery taking too long","Found a better product","Wrong product ordered","Price is too high","Other"].map((r,i)=>`
            <label style="display:flex;align-items:center;gap:10px;padding:11px;border:1px solid #e5e5e5;border-radius:9px;font-size:14px">
              <input type="radio" name="zvCancelReason" value="${r}" ${i===0?"checked":""} style="accent-color:#d71936;width:17px;height:17px">
              <span>${r}</span>
            </label>
          `).join("")}
        </div>

        <textarea id="zvCancelOther" rows="3" placeholder="Write your cancellation reason..." style="display:none;width:100%;box-sizing:border-box;margin-top:11px;padding:11px;border:1px solid #ddd;border-radius:9px;font:14px Arial"></textarea>

        <p id="zvCancelError" style="display:none;color:#d71936;font-size:12px"></p>

        <div style="display:flex;gap:10px;margin-top:17px">
          <button type="button" id="zvCancelKeep" style="flex:1;padding:13px;border:1px solid #ddd;border-radius:9px;background:#fff;font-weight:600">Keep Order</button>
          <button type="button" id="zvCancelSubmit" style="flex:1;padding:13px;border:0;border-radius:9px;background:#d71936;color:#fff;font-weight:700">Submit Cancellation</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal=()=>modal.remove();
    modal.querySelector("#zvCancelClose").onclick=closeModal;
    modal.querySelector("#zvCancelKeep").onclick=closeModal;
    modal.addEventListener("click",e=>{
      if(e.target===modal)closeModal();
    });

    const otherBox=modal.querySelector("#zvCancelOther");

    modal.querySelectorAll('input[name="zvCancelReason"]').forEach(input=>{
      input.addEventListener("change",()=>{
        otherBox.style.display=input.value==="Other"&&input.checked?"block":"none";
      });
    });

    modal.querySelector("#zvCancelSubmit").onclick=async()=>{
      const selected=modal.querySelector('input[name="zvCancelReason"]:checked');
      const reason=selected?.value==="Other"?otherBox.value.trim():selected?.value;
      const error=modal.querySelector("#zvCancelError");

      if(!reason){
        error.textContent="Please write your cancellation reason.";
        error.style.display="block";
        return;
      }

      const submit=modal.querySelector("#zvCancelSubmit");
      submit.disabled=true;
      submit.textContent="PLEASE WAIT...";

      try{
        const token=await currentUser.getIdToken();
        const res=await fetch("/api/orders",{
          method:"PATCH",
          headers:{
            "Content-Type":"application/json",
            "Authorization":"Bearer "+token
          },
          body:JSON.stringify({
            id:o.id,
            cancel_reason:reason
          })
        });

        const data=await res.json();
        if(!res.ok)throw new Error(data.error||"Cancellation failed");

        closeModal();
        alert("Order cancelled successfully.");
        ordersPage();
      }catch(e){
        error.textContent=e.message||"Cancellation failed. Please try again.";
        error.style.display="block";
        submit.disabled=false;
        submit.textContent="Submit Cancellation";
      }
    };
  });

}
  window.openOrders=ordersPage;
  window.openProfile=accountPage;
  window.zorvanaShowOrders=ordersPage;
  window.zorvanaShowAccount=accountPage;
})();
