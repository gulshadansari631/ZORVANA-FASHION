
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

#savedAddresses input,#savedAddresses textarea,
#checkoutAddressPanel input,#checkoutAddressPanel textarea{
  width:100%;
  box-sizing:border-box;
  padding:12px;
  margin:6px 0;
  border:1px solid #e2e2e2;
  border-radius:10px;
  font-size:14px;
}

#checkoutAddressPanel{
  background:#fff;
  padding:16px;
  margin:12px 0;
  border-radius:16px;
  text-align:left;
  color:#222;
  box-shadow:0 4px 18px #0000000d;
}

#checkoutAddressPanel .addressCard{
  background:#fff;
  border:1px solid #dedee3;
  border-radius:15px;
  padding:15px;
  margin:12px 0;
  color:#222;
}

#checkoutAddressPanel .addressCard.selected{
  border:2px solid #d71936;
  background:#fff6f7;
}

#checkoutAddressPanel button{
  cursor:pointer;
  border-radius:9px;
  padding:11px 13px;
  font-weight:600;
}

#checkoutAddressPanel .addressAdd{
  width:100%;
  background:#fff5f6;
  color:#c8102e;
  border:1px dashed #d71936;
  padding:15px;
  margin-top:12px;
}

#checkoutAddressPanel .addressActions{
  display:flex;
  gap:12px;
  justify-content:flex-end;
  border-top:1px solid #eee;
  padding-top:10px;
  margin-top:12px;
}


.zv-checkout-steps{
  display:flex;
  align-items:center;
  justify-content:center;
  width:100%;
  gap:5px;
  margin:8px 0 22px;
}
.zv-step{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:7px;
  min-width:58px;
  color:#d71936;
  font-size:12px;
}
.zv-step span{
  display:flex;
  align-items:center;
  justify-content:center;
  width:32px;
  height:32px;
  border-radius:50%;
  background:#d71936;
  color:#fff;
  font-size:17px;
  font-weight:bold;
}
.zv-step-line{
  height:3px;
  flex:1;
  max-width:75px;
  background:#d71936;
  border-radius:5px;
  margin-top:-18px;
}
.zv-step.active {
  color: #d71936;
}

.zv-step.active span {
  background: #d71936;
  color: #fff;
}

.zv-step.pending {
  color: #999;
}

.zv-step.pending span {
  background: #e5e5e5;
  color: #777;
}

.zv-checkout-steps .zv-step-line {
  background: #ddd;
}
/* ZORVANA CHECKOUT DESIGN */
#checkoutAddressPanel{
  border:1px solid #f1c5ce;
  background:#fff8f9;
}

#checkoutAddressPanel h3{
  color:#d71936;
  font-size:16px;
  margin-bottom:12px;
}

#checkoutAddressPanel .addressCard{
  box-shadow:0 3px 12px #d7193610;
  transition:all .2s ease;
}

#checkoutAddressPanel .addressCard.selected{
  border:2px solid #d71936;
  background:#fff1f3;
}

#checkoutAddressPanel .addressAdd{
  font-weight:700;
  border-radius:12px;
}

#checkoutAddressPanel .addressActions button{
  flex:1;
  min-width:0;
}

.zv-checkout-steps{
  background:#fff1f3;
  padding:14px 8px;
  border-radius:12px;
}

.zv-step{
  font-weight:700;
}

#checkoutAddressPanel input:focus,
#checkoutAddressPanel textarea:focus{
  outline:none;
  border:1px solid #d71936;
  box-shadow:0 0 0 3px #d7193615;
}

@media(max-width:480px){
  #checkoutAddressPanel{
    padding:12px;
  }

  #checkoutAddressPanel .addressActions{
    gap:7px;
  }

  .zv-step{
    min-width:55px;
    font-size:11px;
  }
}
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

    [
    "customer_name",
    "phone",
    "address",
    "state",
    "district",
    "pincode"
  ].forEach(name => {
    const field = checkoutForm.querySelector(`[name="${name}"]`);
        if (field) {
      field.style.display = "none";

      const label = field.previousElementSibling;
      if (label && label.tagName === "LABEL") {
        label.style.display = "none";
      }
    }
  });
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
    
addressPanel.innerHTML = `
    <div class="zv-checkout-steps">
    <div class="zv-step active">
      <span>1</span>
      <b>Address</b>
    </div>
    <div class="zv-step-line"></div>
    <div class="zv-step pending">
      <span>2</span>
      <b>Payment</b>
    </div>
    <div class="zv-step-line"></div>
    <div class="zv-step pending">
      <span>3</span>
      <b>Confirm</b>
    </div>
  </div>
  <h3>Delivering to</h3>
`;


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
        const selectedAddress =
  addresses.find(x => x.is_default) || addresses[0];

card.className = "addressCard" +
  (a.id === selectedAddress?.id ? " selected" : "");

        const title = document.createElement("b");
        title.textContent = a.name + (a.is_default ? " ✓ DEFAULT" : "");

        const details = document.createElement("p");
        details.textContent =
          a.address + ", " + a.district + ", " + a.state + " - " + a.pincode;

        const phone = document.createElement("p");
        phone.textContent = "Phone: " + a.phone;

        const deliver = document.createElement("button");
        deliver.type = "button";
        deliver.textContent = "DELIVER TO THIS ADDRESS";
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

        const actions = document.createElement("div");
actions.className = "addressActions";

deliver.textContent = a.id === selectedAddress?.id
  ? "✓ SELECTED ADDRESS"
  : "DELIVER TO THIS ADDRESS";

actions.append(change, remove);
card.append(title, details, phone, deliver, actions);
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
      add.className = "addressAdd";
      add.textContent = "+ ADD NEW ADDRESS";
      add.onclick = () => showCheckoutAddressForm(null);
      addressPanel.appendChild(add);

      const formBox = document.createElement("div");
      formBox.id = "checkoutNewAddress";
      addressPanel.appendChild(formBox);
formBox.style.display = "none";
    } catch (e) {
      addressPanel.innerHTML += "<p>" + e.message + "</p>";
    }
  }

  function showCheckoutAddressForm(old = null) {
    const box = document.getElementById("checkoutNewAddress");
    if (!box) return;

    box.style.display = "block";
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
  box.style.display = "none";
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
      const status = order.status || "Pending";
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

      const statusText = document.createElement("h3");
      statusText.textContent = cancelled
        ? "Order Cancelled"
        : "Order " + status;
      item.appendChild(statusText);

      if (order.expected_delivery && !cancelled) {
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

      if (["PIN Verification Pending", "Confirmed"].includes(status)) {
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

      if (!cancelled) {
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

      (order.tracking || []).forEach(update => {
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
body.zv-page-mode .topbar,
body.zv-page-mode header,
body.zv-page-mode .hero,
body.zv-page-mode .quick-cats,
body.zv-page-mode .subcategory-panel,
body.zv-page-mode .shop-toolbar,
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
    if(s.includes("deliver")&&!s.includes("out"))return 3;
    if(s.includes("out for"))return 2;
    if(s.includes("ship")||s.includes("dispatch"))return 1;
    return 0;
  }

    function orderCard(o,i){
    const orderProductName = String(o.product || "")
  .replace(/\s*\(Qty:\s*\d+\)\s*$/i, "")
  .trim()
  .toLowerCase();

const matchedProduct = typeof allProducts !== "undefined"
  ? allProducts.find(p => String(p.name || "").trim().toLowerCase() === orderProductName)
  : null;

const productId = Number(o.product_id) || Number(matchedProduct?.id) || 0;
const hasProduct = productId > 0;
const delivered = String(o.status || "").trim().toLowerCase() === "delivered";

    return `<article class="zv-order">
      <div class="zv-order-top">
        <span>${dateText(o.created_at||o.order_date)}</span>
      </div>

      <div class="zv-order-product">
        ${hasProduct ? `
          <button type="button"
            onclick="openProduct(${productId})"
            style="border:0;background:none;padding:0;cursor:pointer">
            ${o.product_image ? `<img src="${safe(o.product_image)}" alt="Product">` : ""}
          </button>
        ` : (o.product_image ? `<img src="${safe(o.product_image)}" alt="Product">` : "")}

        <div>
          <h3>${hasProduct
            ? `<a href="javascript:void(0)" onclick="openProduct(${productId})">${safe(o.product||"Fashion Product")}</a>`
            : safe(o.product||"Fashion Product")}</h3>
          <div>${moneyText(o.product_price||o.amount)}</div>
          ${o.size?`<small>Size: ${safe(o.size)}</small>`:""}
        </div>
      </div>

      <div class="zv-status">${safe(o.status||"Pending")}</div>

      ${delivered && hasProduct ? `
        <button class="zv-primary"
          type="button"
          onclick="openProduct(${productId});setTimeout(()=>document.getElementById('customerReviews')?.scrollIntoView({behavior:'smooth'}),300)">
          RATE & REVIEW
        </button>
      ` : ""}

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
    const cancelled = String(status).trim().toLowerCase() === "cancelled";
    const idx=statusIndex(status);
    const orderProductName = String(o.product || "")
  .replace(/\s*\(Qty:\s*\d+\)\s*$/i, "")
  .trim()
  .toLowerCase();

const matchedProduct = typeof allProducts !== "undefined"
  ? allProducts.find(p => String(p.name || "").trim().toLowerCase() === orderProductName)
  : null;

const productId = Number(o.product_id) || Number(matchedProduct?.id) || 0;
const hasProduct = productId > 0;
const delivered = String(status).trim().toLowerCase() === "delivered";
const deliveredAt = Date.parse(trackingDate(o, "Delivered") || "");
const withinReturnWindow =
  delivered &&
  Number.isFinite(deliveredAt) &&
  Date.now() <= deliveredAt + 48 * 60 * 60 * 1000;
    const stages=["Order Placed","Shipped","Out for Delivery","Delivered"];
    const statusForDate=["Confirmed","Shipped","Out for Delivery","Delivered"];

    const track=cancelled
  ?""
      :`<div class="zv-track">${
        stages.map((stage,i)=>`
          <div class="zv-track-step ${idx>=i?"done":""}">
            <div class="zv-track-dot">${idx>=i?"✓":""}</div>
            ${stage}
            <div style="margin-top:5px;font-weight:400">
              ${dateText(trackingDate(o,statusForDate[i]))}
            </div>
          </div>`).join("")
      }</div>`;

    const address=[o.address,o.district,o.state,o.pincode]
      .filter(Boolean).join(", ");

    const history=(o.tracking||[]).map(t=>`
      <p>✓ ${safe(t.status)} · ${dateText(t.updated_at||t.created_at)}</p>
    `).join("")||"<p>Order updates will appear here when available.</p>";

    showPage("zv-detail-view","Order Details",`
      <section class="zv-panel">
        <div class="zv-order-top">
          <span>${dateText(o.created_at||o.order_date)}</span>
        </div>
        <div class="zv-order-product">
  ${hasProduct ? `
    <button type="button"
      onclick="openProduct(${productId})"
      style="border:0;background:none;padding:0;cursor:pointer">
      ${o.product_image ? `<img src="${safe(o.product_image)}" alt="Product">` : ""}
    </button>
  ` : (o.product_image ? `<img src="${safe(o.product_image)}" alt="Product">` : "")}
  <div>
    <h3>${hasProduct
      ? `<a href="javascript:void(0)" onclick="openProduct(${productId})">${safe(o.product||"Fashion Product")}</a>`
      : safe(o.product||"Fashion Product")}</h3>
    <b>${moneyText(o.product_price||o.amount)}</b>
    <div style="font-size:12px;color:#777;margin-top:5px">
      Payment: Cash on Delivery
    </div>
  </div>
</div>
            <div style="font-size:12px;color:#777;margin-top:5px">
              Payment: Cash on Delivery
            </div>
          </div>
        </div>
        <div class="zv-status">${cancelled?"Order Cancelled":safe(status)}</div>
        ${delivered && hasProduct ? `
  <button class="zv-primary" type="button"
    onclick="openProduct(${productId});setTimeout(()=>document.getElementById('customerReviews')?.scrollIntoView({behavior:'smooth'}),300)">
    RATE & REVIEW
  </button>
` : ""}
        ${track}
        ${cancelled && o.cancel_reason ? `
  <div style="margin-top:8px;color:#555;font-size:13px">
    <b>Cancellation Reason:</b> ${safe(o.cancel_reason)}
  </div>
` : ""}
      </section>
      ${["PIN Verification Pending", "Confirmed"].includes(status) ? `
        <section class="zv-panel">
          <button id="detailCancelBtn"
            style="background:#d32f2f;color:white;padding:12px;border:0;border-radius:6px;width:100%">
            CANCEL ORDER
          </button>

          <div id="detailCancelPanel" style="display:none">
            <select id="detailCancelReason"
              style="width:100%;padding:12px;margin-top:12px">
              <option value="">Select cancellation reason</option>
              <option>Ordered by mistake</option>
              <option>Found a better price</option>
              <option>Delivery taking too long</option>
              <option>Want to change product or size</option>
              <option>Other</option>
            </select>

            <textarea id="detailCancelOther"
              placeholder="Enter your reason"
              style="width:100%;padding:10px;margin-top:8px;box-sizing:border-box"></textarea>

            <button id="detailConfirmCancel"
              style="background:#d32f2f;color:white;padding:12px;border:0;border-radius:6px;width:100%;margin-top:8px">
              CONFIRM CANCELLATION
            </button>
          </div>
        </section>
      ` : ""}
      
      ${withinReturnWindow ? `
        <section class="zv-panel">
          <b>After Delivery Options</b>

          ${o.post_delivery_cancel_status ? `
            <p>Cancellation Request: ${safe(o.post_delivery_cancel_status)}</p>
          ` : `
            <button id="postCancelBtn"
              style="background:#d32f2f;color:white;padding:12px;border:0;border-radius:6px;width:100%;margin-top:10px">
              CANCEL ORDER
            </button>
            <div id="postCancelPanel" style="display:none">
              <select id="postCancelReason" style="width:100%;padding:12px;margin-top:10px">
                <option value="">Select cancellation reason</option>
                <option>Ordered by mistake</option>
                <option>No longer needed</option>
                <option>Found a better product</option>
                <option>Other</option>
              </select>
              <textarea id="postCancelOther" placeholder="Enter your reason"
                style="width:100%;padding:10px;margin-top:8px;box-sizing:border-box"></textarea>
              <button id="postCancelSubmit"
                style="background:#d32f2f;color:white;padding:12px;border:0;border-radius:6px;width:100%;margin-top:8px">
                SUBMIT REQUEST
              </button>
            </div>
          `}

          ${o.return_status ? `
            <p>Return Request: ${safe(o.return_status)}</p>
          ` : `
            <button id="returnOrderBtn"
              style="background:#222;color:white;padding:12px;border:0;border-radius:6px;width:100%;margin-top:10px">
              RETURN ORDER
            </button>
            <div id="returnOrderPanel" style="display:none">
              <select id="returnReason" style="width:100%;padding:12px;margin-top:10px">
                <option value="">Select return reason</option>
                <option>Wrong product received</option>
                <option>Damaged product received</option>
                <option>Different from description</option>
                <option>Size or fitting issue</option>
                <option>Poor quality</option>
                <option>Received incomplete product</option>
                <option>Other</option>
              </select>
              <textarea id="returnOther" placeholder="Enter your reason"
                style="width:100%;padding:10px;margin-top:8px;box-sizing:border-box"></textarea>
              <button id="returnOrderSubmit"
                style="background:#222;color:white;padding:12px;border:0;border-radius:6px;width:100%;margin-top:8px">
                SUBMIT RETURN REQUEST
              </button>
            </div>
          `}
        </section>
      ` : ""}

      ${o.expected_delivery&&!cancelled?`
        <section class="zv-panel">
          <div class="zv-detail-label">EXPECTED DELIVERY</div>
          <b>${dateText(o.expected_delivery)}</b>
        </section>`:""}

      <section class="zv-panel">
        <div class="zv-detail-label">DELIVERY ADDRESS</div>
        <div class="zv-address">
          <b>${safe(o.customer_name||o.name||"Customer")}</b><br>
          ${safe(address||"Address details unavailable")}<br>
          ${safe(o.phone||"")}
        </div>
      </section>

      <section class="zv-panel zv-history">
        <b>Order Updates</b>${history}
      </section>
    `);
    const detailCancelBtn = document.getElementById("detailCancelBtn");
    const detailCancelPanel = document.getElementById("detailCancelPanel");
    const detailConfirmCancel = document.getElementById("detailConfirmCancel");

    if (detailCancelBtn && detailCancelPanel && detailConfirmCancel) {
      detailCancelBtn.onclick = () => {
        detailCancelPanel.style.display =
          detailCancelPanel.style.display === "none" ? "block" : "none";
      };

      detailConfirmCancel.onclick = async () => {
        const selectedReason =
          document.getElementById("detailCancelReason").value;

        const otherReason =
          document.getElementById("detailCancelOther").value.trim();

        const reason = selectedReason === "Other"
          ? otherReason
          : selectedReason;

        if (!reason) {
          alert("Please select or enter a cancellation reason.");
          return;
        }

        if (!confirm("Are you sure you want to cancel this order?")) return;

        detailConfirmCancel.disabled = true;
        detailConfirmCancel.textContent = "PLEASE WAIT...";

        try {
          const cancelToken = await currentUser.getIdToken();

          const response = await fetch("/api/orders", {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              "Authorization": "Bearer " + cancelToken
            },
            body: JSON.stringify({
              id: o.id,
              cancel_reason: reason
            })
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || "Cancellation failed");
          }

          alert("Order cancelled successfully.");
          ordersPage();

        } catch (error) {
          alert(error.message);
          detailConfirmCancel.disabled = false;
          detailConfirmCancel.textContent = "CONFIRM CANCELLATION";
        }
      };
    }
    document.getElementById("zvBack").onclick=ordersPage;
    
    // Post-delivery cancellation and return handlers
    const postCancelBtn = document.getElementById("postCancelBtn");
    const postCancelPanel = document.getElementById("postCancelPanel");
    const postCancelSubmit = document.getElementById("postCancelSubmit");

    const returnOrderBtn = document.getElementById("returnOrderBtn");
    const returnOrderPanel = document.getElementById("returnOrderPanel");
    const returnOrderSubmit = document.getElementById("returnOrderSubmit");

    if (postCancelBtn && postCancelPanel) {
      postCancelBtn.onclick = () => {
        postCancelPanel.style.display =
          postCancelPanel.style.display === "none" ? "block" : "none";
      };
    }

    if (returnOrderBtn && returnOrderPanel) {
      returnOrderBtn.onclick = () => {
        returnOrderPanel.style.display =
          returnOrderPanel.style.display === "none" ? "block" : "none";
      };
    }

    async function submitDeliveryRequest(action, button, reasonId, otherId) {
      const selectedReason = document.getElementById(reasonId).value;
      const otherReason = document.getElementById(otherId).value.trim();

      const reason = selectedReason === "Other"
        ? otherReason
        : selectedReason;

      if (!reason) {
        alert("Please select or enter a reason.");
        return;
      }

      const message = action === "return"
        ? "Submit this return request?"
        : "Submit this post-delivery cancellation request?";

      if (!confirm(message)) return;

      button.disabled = true;
      button.textContent = "PLEASE WAIT...";

      try {
        const token = await currentUser.getIdToken();

        const response = await fetch("/api/orders", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token
          },
          body: JSON.stringify({
            id: o.id,
            action: action,
            reason: reason
          })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Request failed.");
        }

        alert(data.message || "Request submitted successfully.");
        ordersPage();

      } catch (error) {
        alert(error.message);
        button.disabled = false;
        button.textContent = action === "return"
          ? "SUBMIT RETURN REQUEST"
          : "SUBMIT REQUEST";
      }
    }

    if (postCancelSubmit) {
      postCancelSubmit.onclick = () =>
        submitDeliveryRequest(
          "post_delivery_cancel",
          postCancelSubmit,
          "postCancelReason",
          "postCancelOther"
        );
    }

    if (returnOrderSubmit) {
      returnOrderSubmit.onclick = () =>
        submitDeliveryRequest(
          "return",
          returnOrderSubmit,
          "returnReason",
          "returnOther"
        );
    }

  }

  window.openOrders=ordersPage;
  window.openProfile=accountPage;
  window.zorvanaShowOrders=ordersPage;
  window.zorvanaShowAccount=accountPage;
  
// ================= CUSTOMER REVIEWS SYSTEM =================

let reviewProduct = null;

const REVIEW_CLOUDINARY = "opngws1m";
const REVIEW_UPLOAD_PRESET = "zorvana_products";

function reviewEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}


async function loadProductReviews(productId) {
  const list = document.getElementById("reviewsList");
  const average = document.getElementById("reviewAverage");
  const count = document.getElementById("reviewCount");
  const totalText = document.getElementById("reviewTotal");
  const breakdown = document.getElementById("reviewBreakdown");
  const photos = document.getElementById("reviewPhotos");
  const viewAll = document.getElementById("viewAllReviews");

  if (!list || !average || !count) return;

  list.innerHTML = "Loading reviews...";

  try {
    const response = await fetch(
      `/api/reviews?product_id=${encodeURIComponent(productId)}`
    );
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Reviews could not load");
    }

    const reviews = data.reviews || [];
    const total = Number(data.total || 0);
    const ratingCounts = data.rating_counts || {};
    // Update product details rating from customer reviews
    const detailRating = document.getElementById("detailRating");
    const detailRatingCount = document.getElementById("detailRatingCount");

    if (detailRating && total > 0) {
      detailRating.textContent = Number(data.average_rating || 0).toFixed(1);
    }

    if (detailRatingCount) {
      detailRatingCount.textContent = total > 0
        ? `${total} Customer Ratings`
        : "Customer Rating";
    }
    average.textContent =
      `${Number(data.average_rating || 0).toFixed(1)} ★`;
    count.textContent = `${total} Customer Reviews`;

    if (totalText) {
      totalText.textContent = `${total} reviews`;
    }

    // Rating bars: 5 stars to 1 star
    if (breakdown) {
      const rows = breakdown.querySelectorAll(".review-bar-row");
      const ratings = [5, 4, 3, 2, 1];

      rows.forEach((row, index) => {
        const rating = ratings[index];
        const number = Number(ratingCounts[rating] || 0);
        const percentage = total ? (number / total) * 100 : 0;

        const bar = row.querySelector(".review-bar i");
        const label = row.querySelector("b");

        if (bar) bar.style.width = `${percentage}%`;
        if (label) label.textContent = number;
      });
    }

    // Customer photo gallery
    if (photos) {
      const photoReviews = reviews.filter(review => review.image_url);

      photos.innerHTML = photoReviews.length
        ? photoReviews.map(review => `
            <img
              src="${reviewEscape(review.image_url)}"
              alt="Customer review photo"
              loading="lazy"
              style="width:100px;height:100px;object-fit:cover;border-radius:8px"
            >
          `).join("")
        : "<p>No customer photos yet.</p>";
    }

    if (!reviews.length) {
      list.innerHTML =
        "<p>No reviews yet. Be the first to review!</p>";

      if (viewAll) viewAll.style.display = "none";
      return;
    }

    // First 3 reviews initially
    list.innerHTML = reviews.map((review, index) => {
      const rating = Math.min(
        5,
        Math.max(1, Number(review.rating) || 1)
      );

      const date = review.created_at
        ? new Date(review.created_at).toLocaleDateString()
        : "";

      return `
        <article
          ${index >= 3 ? "hidden" : ""}
          style="border-bottom:1px solid #ddd;padding:14px 0"
        >
          <strong>${reviewEscape(review.customer_name)}</strong>

          <div style="color:#d99b16;margin:6px 0">
            ${"★".repeat(rating)}${"☆".repeat(5 - rating)}
          </div>

          <p>${reviewEscape(review.comment)}</p>

          ${review.image_url ? `
            <img
              src="${reviewEscape(review.image_url)}"
              alt="Customer review photo"
              loading="lazy"
              style="width:110px;height:110px;object-fit:cover;border-radius:8px"
            >
          ` : ""}

          <small>
            Verified purchase
            ${date ? " • " + reviewEscape(date) : ""}
          </small>
        </article>
      `;
    }).join("");

    if (viewAll) {
      viewAll.style.display = reviews.length > 3 ? "block" : "none";
      viewAll.textContent = "VIEW ALL REVIEWS";
    }

  } catch (error) {
    list.innerHTML = `<p>${reviewEscape(error.message)}</p>`;
  }
}

async function submitCustomerReview() {
  const message = document.getElementById("reviewMessage");
  const button = document.getElementById("submitReviewBtn");
  const comment = document.getElementById("reviewComment").value.trim();
  const rating = Number(document.getElementById("reviewRating").value);
  const photo = document.getElementById("reviewPhoto").files[0];

  try {
    if (!reviewProduct?.id) {
      throw new Error("Please open a product first.");
    }

    if (!currentUser) {
      throw new Error("Please login before submitting a review.");
    }

    if (!comment) {
      throw new Error("Please write your review.");
    }

    if (photo && !photo.type.startsWith("image/")) {
      throw new Error("Please select a valid image.");
    }

    if (photo && photo.size > 5 * 1024 * 1024) {
      throw new Error("Photo must be smaller than 5 MB.");
    }

    button.disabled = true;
    message.textContent = "Submitting review...";

    let imageUrl = "";

    if (photo) {
      message.textContent = "Uploading photo...";

      const formData = new FormData();
      formData.append("file", photo);
      formData.append("upload_preset", REVIEW_UPLOAD_PRESET);

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${REVIEW_CLOUDINARY}/image/upload`,
        { method: "POST", body: formData }
      );

      const uploaded = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(uploaded.error?.message || "Photo upload failed.");
      }

      imageUrl = uploaded.secure_url;
    }

    const token = await currentUser.getIdToken();

    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        product_id: Number(reviewProduct.id),
        rating,
        comment,
        image_url: imageUrl
      })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Review submission failed.");
    }

    document.getElementById("reviewComment").value = "";
    document.getElementById("reviewPhoto").value = "";
    document.getElementById("reviewRating").value = "5";

    message.textContent = "Review published successfully!";

    await loadProductReviews(reviewProduct.id);

  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
}

window.addEventListener("zorvana:product-opened", event => {
  reviewProduct = event.detail?.product || null;

  if (reviewProduct?.id) {
    loadProductReviews(reviewProduct.id);
  }
});

document.getElementById("submitReviewBtn")?.addEventListener(
  "click",
  submitCustomerReview
);
// VIEW ALL REVIEWS BUTTON
document.getElementById("viewAllReviews")?.addEventListener("click", function () {
  const list = document.getElementById("reviewsList");
  if (!list) return;

  const hiddenReviews = list.querySelectorAll("article[hidden]");

  if (hiddenReviews.length) {
    hiddenReviews.forEach(review => {
      review.hidden = false;
    });

    this.textContent = "SHOW LESS";
  } else {
    const reviews = list.querySelectorAll("article");

    reviews.forEach((review, index) => {
      review.hidden = index >= 3;
    });

    this.textContent = "VIEW ALL REVIEWS";
  }
});
// ================= END CUSTOMER REVIEWS =================
// LOAD ACTUAL RATINGS ON PRODUCT CARDS
const productCardRatingCache = new Map();

async function loadProductCardRatings(root = document) {
  const ratingElements = root.querySelectorAll("[data-product-rating]");

  for (const element of ratingElements) {
    const productId = element.dataset.productRating;
    if (!productId || element.dataset.ratingLoaded) continue;

    element.dataset.ratingLoaded = "true";

    try {
      let data = productCardRatingCache.get(productId);

      if (!data) {
        const response = await fetch(
          `/api/reviews?product_id=${encodeURIComponent(productId)}`
        );
        data = await response.json();

        if (!response.ok || !data.success) continue;

        productCardRatingCache.set(productId, data);
      }

      const total = Number(data.total || 0);

      if (total > 0) {
        element.textContent =
          `⭐ ${Number(data.average_rating).toFixed(1)} (${total})`;
        element.hidden = false;
      }
    } catch (error) {
      console.error("Product card rating error:", error);
    }
  }
}

loadProductCardRatings();

const productCardRatingObserver = new MutationObserver(() => {
  loadProductCardRatings();
});

productCardRatingObserver.observe(document.body, {
  childList: true,
  subtree: true
});
})();
