const products = [
    {
        id: 1,
        name: "Official Basketball",
        category: "Basketball",
        price: 850,
        icon: "🏀",
        description: "Durable basketball for indoor and outdoor games."
    },
    {
        id: 2,
        name: "Basketball Shoes",
        category: "Footwear",
        price: 2500,
        icon: "👟",
        description: "Comfortable shoes with excellent court grip."
    },
    {
        id: 3,
        name: "Basketball Jersey",
        category: "Apparel",
        price: 650,
        icon: "👕",
        description: "Lightweight and breathable basketball jersey."
    },
    {
        id: 4,
        name: "Arm Sleeves",
        category: "Accessories",
        price: 250,
        icon: "💪",
        description: "Comfortable sports sleeves for basketball."
    },
    {
        id: 5,
        name: "Basketball Socks",
        category: "Accessories",
        price: 180,
        icon: "🧦",
        description: "Soft and comfortable athletic socks."
    },
    {
        id: 6,
        name: "Sports Bag",
        category: "Accessories",
        price: 950,
        icon: "🎒",
        description: "Spacious bag for your basketball essentials."
    },
    {
        id: 7,
        name: "Knee Support",
        category: "Accessories",
        price: 350,
        icon: "🦵",
        description: "Flexible knee support for sports activities."
    },
    {
        id: 8,
        name: "Basketball Shorts",
        category: "Apparel",
        price: 450,
        icon: "🩳",
        description: "Lightweight shorts for comfortable movement."
    }
];


const DELIVERY_FEE = 50;

let cart = [];
let selectedCategory = "All";

let orders = loadData("courtside_orders", []);

function loadData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);

        if (saved === null) return fallback;

        const parsed = JSON.parse(saved);

        return Array.isArray(parsed) ? parsed : fallback;

    } catch (error) {
        console.error("Storage error:", error);
        return fallback;
    }
}

function saveOrders() {
    try {
        localStorage.setItem(
            "courtside_orders",
            JSON.stringify(orders)
        );

        return true;

    } catch (error) {
        console.error("Unable to save orders:", error);
        showToast("Unable to save records. Check browser storage.");
        return false;
    }
}


function money(amount) {
    return "₱" + Number(amount).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


function displayProducts() {

    const productList = document.getElementById("product-list");

    const search = document
        .getElementById("product-search")
        .value.toLowerCase()
        .trim();

    const filteredProducts = products.filter(product => {

        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(search) ||
            product.category.toLowerCase().includes(search);

        return matchesCategory && matchesSearch;
    });

    if (filteredProducts.length === 0) {
        productList.innerHTML =
            `<p class="empty-message">No products found.</p>`;
        return;
    }

    productList.innerHTML = filteredProducts.map(product => `

        <div class="product-card">

            <div class="product-image">
                ${product.icon}
            </div>

            <div class="product-info">

                <span class="product-category">
                    ${escapeHTML(product.category)}
                </span>

                <h3>${escapeHTML(product.name)}</h3>

                <p>${escapeHTML(product.description)}</p>

                <div class="product-bottom">

                    <span class="price">
                        ${money(product.price)}
                    </span>

                    <button
                        class="add-btn"
                        onclick="addToCart(${product.id})"
                    >
                        + ADD TO CART
                    </button>

                </div>

            </div>

        </div>

    `).join("");
}

document.querySelectorAll(".category").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".category").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        displayProducts();
    });

});


document
    .getElementById("product-search")
    .addEventListener("input", displayProducts);


function addToCart(productId) {

    const product = products.find(p => p.id === productId);

    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {

        if (existingItem.quantity >= 10) {
            showToast("Maximum quantity is 10.");
            return;
        }

        existingItem.quantity++;

    } else {

        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            icon: product.icon,
            quantity: 1
        });

    }

    renderCart();

    showToast(product.name + " added to cart!");
}

function changeQuantity(productId, change) {

    const item = cart.find(p => p.id === productId);

    if (!item) return;

    const newQuantity = item.quantity + change;

    if (newQuantity < 1) {
        showToast("Minimum quantity is 1.");
        return;
    }

    if (newQuantity > 10) {
        showToast("Maximum quantity is 10.");
        return;
    }

    item.quantity = newQuantity;

    renderCart();
}


function removeFromCart(productId) {

    const confirmed = confirm(
        "Are you sure you want to remove this product?"
    );

    if (!confirmed) return;

    cart = cart.filter(item => item.id !== productId);

    renderCart();

    showToast("Product removed from cart.");
}



function renderCart() {

    const cartItems = document.getElementById("cart-items");

    let totalQuantity = 0;
    let subtotal = 0;

    cart.forEach(item => {

        totalQuantity += item.quantity;

        subtotal += item.price * item.quantity;

    });

    const delivery = cart.length > 0 ? DELIVERY_FEE : 0;

    const total = subtotal + delivery;

    

    document.getElementById("cart-count").textContent =
        totalQuantity;

    

    document.getElementById("subtotal").textContent =
        money(subtotal);

    document.getElementById("delivery").textContent =
        money(delivery);

    document.getElementById("total").textContent =
        money(total);



    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="empty-message">
                Your cart is empty. Start shopping!
            </p>
        `;

        return;
    }

    

    cartItems.innerHTML = cart.map(item => `

        <div class="cart-item">

            <div>
                <h4>${item.icon} ${escapeHTML(item.name)}</h4>

                <p>${money(item.price * item.quantity)}</p>
            </div>

            <div class="quantity-control">

                <button
                    onclick="changeQuantity(${item.id}, -1)"
                >−</button>

                <strong>${item.quantity}</strong>

                <button
                    onclick="changeQuantity(${item.id}, 1)"
                >+</button>

            </div>

            <button
                class="remove-btn"
                onclick="removeFromCart(${item.id})"
            >
                REMOVE
            </button>

        </div>

    `).join("");
}


function generateOrderNumber() {

    let orderNumber;

    do {
        orderNumber = "CG-" +
            Date.now().toString().slice(-8) +
            Math.floor(Math.random() * 90 + 10);

    } while (orders.some(order => order.id === orderNumber));

    return orderNumber;
}


document
    .getElementById("checkout-form")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        if (cart.length === 0) {
            showToast("Please add products to your cart first.");
            return;
        }

        if (!this.reportValidity()) return;

        const name = document
            .getElementById("customer-name")
            .value.trim();

        const email = document
            .getElementById("customer-email")
            .value.trim();

        const phone = document
            .getElementById("customer-phone")
            .value.trim();

        const address = document
            .getElementById("customer-address")
            .value.trim();

        const payment = document
            .getElementById("payment-method")
            .value;

        if (!name || !email || !phone || !address || !payment) {
            showToast("Please complete all required fields.");
            return;
        }

        if (!/^09\d{9}$/.test(phone)) {
            showToast("Enter a valid 11-digit Philippine mobile number.");
            return;
        }

        const subtotal = cart.reduce((sum, item) => {
            return sum + item.price * item.quantity;
        }, 0);

        const delivery = DELIVERY_FEE;

        const total = subtotal + delivery;

        const order = {

            id: generateOrderNumber(),

            name: name,
            email: email,
            phone: phone,
            address: address,
            payment: payment,

            items: cart.map(item => ({ ...item })),

            subtotal: subtotal,
            delivery: delivery,
            total: total,

            status: "Pending",

            date: new Date().toLocaleString("en-PH")

        };

        const confirmed = confirm(
            "Confirm your order?\n\n" +
            "Customer: " + name + "\n" +
            "Total: " + money(total)
        );

        if (!confirmed) return;

        orders.unshift(order);

        if (!saveOrders()) {
            orders.shift();
            return;
        }

        

        document.getElementById("confirmation-id").textContent =
            order.id;

        document.getElementById("confirmation-name").textContent =
            order.name;

        document.getElementById("confirmation-total").textContent =
            money(order.total);

        document.getElementById("confirmation").hidden = false;


        cart = [];

        this.reset();

        renderCart();
        displayOrders();

        document.getElementById("confirmation")
            .scrollIntoView({ behavior: "smooth" });

        showToast("Your order was successfully placed!");

    });


function displayOrders() {

    const ordersList = document.getElementById("orders-list");

    const search = document
        .getElementById("order-search")
        .value.toLowerCase()
        .trim();

    const statusFilter = document
        .getElementById("status-filter")
        .value;

    const filteredOrders = orders.filter(order => {

        const matchesSearch =
            order.id.toLowerCase().includes(search) ||
            order.name.toLowerCase().includes(search);

        const matchesStatus =
            statusFilter === "All" ||
            order.status === statusFilter;

        return matchesSearch && matchesStatus;

    });

    if (filteredOrders.length === 0) {

        ordersList.innerHTML = `
            <p class="empty-message">
                No matching orders found.
            </p>
        `;

        return;
    }

    ordersList.innerHTML = filteredOrders.map(order => {

        const orderItems = order.items.map(item => `
            <p>
                ${escapeHTML(item.name)}
                × ${Number(item.quantity)}
                — ${money(item.price * item.quantity)}
            </p>
        `).join("");

        const options = [
            "Pending",
            "Processing",
            "Completed",
            "Cancelled"
        ];

        const statusOptions = options.map(status => `
            <option
                value="${status}"
                ${order.status === status ? "selected" : ""}
                ${order.status === "Cancelled" ? "disabled" : ""}
            >
                ${status}
            </option>
        `).join("");

        return `

            <div class="order-card">

                <div class="order-header">

                    <h3>ORDER #${escapeHTML(order.id)}</h3>

                    <span class="status status-${escapeHTML(order.status)}">
                        ${escapeHTML(order.status)}
                    </span>

                </div>

                <p>
                    <strong>Customer:</strong>
                    ${escapeHTML(order.name)}
                </p>

                <p>
                    <strong>Email:</strong>
                    ${escapeHTML(order.email)}
                </p>

                <p>
                    <strong>Date:</strong>
                    ${escapeHTML(order.date)}
                </p>

                <div class="order-products">
                    <strong>Ordered Products:</strong>
                    ${orderItems}
                </div>

                <p>
                    <strong>Address:</strong>
                    ${escapeHTML(order.address)}
                </p>

                <p>
                    <strong>Payment:</strong>
                    ${escapeHTML(order.payment)}
                </p>

                <div class="order-footer">

                    <div>
                        <p>Subtotal: ${money(order.subtotal)}</p>
                        <p>Delivery: ${money(order.delivery)}</p>

                        <h3>
                            Total: ${money(order.total)}
                        </h3>
                    </div>

                </div>

                <div class="order-actions">

                    <select
                        aria-label="Update order status"
                        onchange="updateOrderStatus('${order.id}', this.value)"
                        ${order.status === "Cancelled" ? "disabled" : ""}
                    >
                        ${statusOptions}
                    </select>

                    ${
                        order.status !== "Cancelled" &&
                        order.status !== "Completed"
                        ? `
                            <button
                                class="remove-btn"
                                onclick="cancelOrder('${order.id}')"
                            >
                                CANCEL ORDER
                            </button>
                        `
                        : ""
                    }

                    <button
                        class="delete-btn"
                        onclick="deleteOrder('${order.id}')"
                    >
                        DELETE RECORD
                    </button>

                </div>

            </div>

        `;

    }).join("");

}


function updateOrderStatus(orderId, newStatus) {

    const allowedStatuses = [
        "Pending",
        "Processing",
        "Completed",
        "Cancelled"
    ];

    if (!allowedStatuses.includes(newStatus)) {
        showToast("Invalid order status.");
        return;
    }

    const order = orders.find(item => item.id === orderId);

    if (!order) return;

    if (order.status === "Cancelled") {
        showToast("Cancelled orders cannot be updated.");
        displayOrders();
        return;
    }

    const oldStatus = order.status;

    if (!confirm("Update order status to " + newStatus + "?")) {
        displayOrders();
        return;
    }

    order.status = newStatus;

    if (!saveOrders()) {
        order.status = oldStatus;
        displayOrders();
        return;
    }

    displayOrders();

    showToast("Order status updated successfully!");

}


function cancelOrder(orderId) {

    const order = orders.find(item => item.id === orderId);

    if (!order) return;

    if (order.status === "Completed" ||
        order.status === "Cancelled") {

        showToast("This order cannot be cancelled.");
        return;
    }

    if (!confirm("Are you sure you want to cancel this order?")) {
        return;
    }

    const oldStatus = order.status;

    order.status = "Cancelled";

    if (!saveOrders()) {
        order.status = oldStatus;
        return;
    }

    displayOrders();

    showToast("Order cancelled successfully.");

}


function deleteOrder(orderId) {

    const confirmed = confirm(
        "Are you sure you want to permanently delete this record?"
    );

    if (!confirmed) return;

    const oldOrders = [...orders];

    orders = orders.filter(order => order.id !== orderId);

    if (!saveOrders()) {
        orders = oldOrders;
        return;
    }

    displayOrders();

    showToast("Order record deleted successfully.");

}


document
    .getElementById("order-search")
    .addEventListener("input", displayOrders);

document
    .getElementById("status-filter")
    .addEventListener("change", displayOrders);


displayProducts();

renderCart();

displayOrders();

console.log("Courtside Gear Ordering System is ready!");