window.onload = function() {
  fetch("http://localhost:3000/admin/orders")
    .then(response => response.json())
    .then(orders => {
      const tableBody = document.getElementById("orders-list");

      orders.forEach(order => {
        const row = document.createElement("tr");

        row.innerHTML = `
          <td>${order.id}</td>
          <td>${order.tgId}</td>
          <td>${order.items.map(item => `${item.name} (${item.size}): x${item.qty}`).join(", ")}</td>
          <td>${order.address}</td>
          <td>${order.paymentMethod === "card" ? "Картой" : "Наличными"}</td>
          <td>${order.status}</td>
        `;

        tableBody.appendChild(row);
      });
    })
    .catch(error => console.error("Error loading orders:", error));
};
window.onload = function() {
  fetch("http://localhost:3000/admin/orders")
    .then(response => response.json())
    .then(orders => {
      const tableBody = document.getElementById("orders-list");

      orders.forEach(order => {
        const row = document.createElement("tr");

        row.innerHTML = `
          <td>${order.id}</td>
          <td>${order.tgId}</td>
          <td>${order.message}</td>
          <td>${order.address}</td>
          <td>${order.payment}</td>
          <td>${order.status || "New"}</td>
        `;

        tableBody.appendChild(row);
      });
    })
    .catch(error => console.error("Error loading orders:", error));
};