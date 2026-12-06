
// ======================================
// ROZEL SARI-SARI STORE
// LESSON 7: TRANSACTION HISTORY
// ======================================


// 1. Starting Balances

let physicalCash = 0;
let gcashBalance = 0;
let mayaBalance = 0;
let maribankBalance = 0;

let physicalCash = 0;
let gcashBalance = 0;
let mayaBalance = 0;
let maribankBalance = 0;


// ICE SELLING PRICES
let icePrices = {
    "1": 0,
    "2": 0,
    "5": 0
};

// 2. Daily Summary

let totalSales = 0;
let totalExpenses = 0;
let totalFees = 0;
let totalTransactions = 0;


// 3. Transaction Records

let transactions = [];


// 4. Format Philippine Peso

function formatPeso(amount) {
    return "₱" + amount.toFixed(2);
}


// 5. Update Dashboard

function updateDashboard() {

    document.getElementById("physicalCash").textContent =
        formatPeso(physicalCash);

    document.getElementById("gcashBalance").textContent =
        formatPeso(gcashBalance);

    document.getElementById("mayaBalance").textContent =
        formatPeso(mayaBalance);

    document.getElementById("maribankBalance").textContent =
        formatPeso(maribankBalance);

    document.getElementById("totalSales").textContent =
        formatPeso(totalSales);

    document.getElementById("totalExpenses").textContent =
        formatPeso(totalExpenses);

    document.getElementById("totalFees").textContent =
        formatPeso(totalFees);

    document.getElementById("totalTransactions").textContent =
        totalTransactions;
}


// 6. Display Transaction History

function displayTransactions() {

    let transactionList =
        document.getElementById("transactionList");

    transactionList.innerHTML = "";

    if (transactions.length === 0) {

        transactionList.innerHTML = `
            <tr>
                <td colspan="4">No transactions yet.</td>
            </tr>
        `;

        return;
    }

    transactions.forEach(function(transaction) {

        let row = document.createElement("tr");

        row.innerHTML = `
            <td>${transaction.date}</td>
            <td>${transaction.type}</td>
            <td>${transaction.description}</td>
            <td>${formatPeso(transaction.amount)}</td>
        `;

        transactionList.appendChild(row);

    });
}


// 7. Add Item Sold Transaction

document.getElementById("itemForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let itemName =
        document.getElementById("itemName").value.trim();

    let itemPrice =
        parseFloat(document.getElementById("itemPrice").value);

    if (
        itemName === "" ||
        !Number.isFinite(itemPrice) ||
        itemPrice <= 0
    ) {

        alert("Please enter a valid item name and price.");

        return;
    }


    // Update Store Balances

    physicalCash += itemPrice;

    totalSales += itemPrice;

    totalTransactions++;


    // Get Current Date and Time

    let currentDate = new Date();

    let dateTime = currentDate.toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short"
    });


    // Save Transaction

    let newTransaction = {

        date: dateTime,

        type: "Item Sold",

        description: itemName,

        amount: itemPrice

    };

    transactions.unshift(newTransaction);


    // Refresh Dashboard and History

    updateDashboard();

    displayTransactions();


    // Confirmation

    alert(
        itemName + " successfully sold for " +
        formatPeso(itemPrice)
    );


    // Clear Form

    document.getElementById("itemForm").reset();

});

/* 8. ADD STORE EXPENSE */

document.getElementById("expenseForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let expenseName = document.getElementById("expenseName").value.trim();

    let expenseAmount = parseFloat(document.getElementById("expenseAmount").value);

    // Check if the expense details are valid
    if (
        expenseName === "" ||
        !Number.isFinite(expenseAmount) ||
        expenseAmount <= 0
    ) {
        alert("Please enter a valid expense description and amount.");
        return;
    }

    // Check if there is enough physical cash
    if (expenseAmount > physicalCash) {
        alert("Not enough Physical Cash for this expense!");
        return;
    }

    // Deduct expense from Physical Cash
    physicalCash -= expenseAmount;

    // Update Daily Summary
    totalExpenses += expenseAmount;
    totalTransactions++;

    // Get current date and time
    let currentDate = new Date();

    let dateTime = currentDate.toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short"
    });

    // Create transaction record
    let newTransaction = {
        date: dateTime,
        type: "Expense",
        description: expenseName,
        amount: expenseAmount
    };

    // Add to Transaction History
    transactions.unshift(newTransaction);

    // Refresh Dashboard and History
    updateDashboard();
    displayTransactions();

    alert(expenseName + " expense recorded successfully!");

    // Clear the form
    document.getElementById("expenseForm").reset();

});

/* 9. GCASH TRANSACTIONS */

document.getElementById("gcashForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let gcashType = document.getElementById("gcashType").value;
    let gcashDescription = document.getElementById("gcashDescription").value.trim();
    let gcashAmount = parseFloat(document.getElementById("gcashAmount").value);
    let gcashFee = parseFloat(document.getElementById("gcashFee").value);

    // Validate inputs
    if (
        gcashType === "" ||
        gcashDescription === "" ||
        !Number.isFinite(gcashAmount) ||
        gcashAmount <= 0 ||
        !Number.isFinite(gcashFee) ||
        gcashFee < 0
    ) {
        alert("Please enter valid GCash transaction details.");
        return;
    }

    // Check available balances
    if (gcashType === "Cash In" && gcashBalance < gcashAmount) {
        alert("Not enough GCash Balance for this Cash In!");
        return;
    }

    if (gcashType === "Cash Out" && physicalCash < gcashAmount) {
        alert("Not enough Physical Cash for this Cash Out!");
        return;
    }

    // Calculate balances
    if (gcashType === "Cash In") {
        physicalCash += gcashAmount;
        gcashBalance -= gcashAmount;
    }

    else if (gcashType === "Cash Out") {
        physicalCash -= gcashAmount;
        gcashBalance += gcashAmount;
    }

    else if (gcashType === "Payment") {
        gcashBalance += gcashAmount;
    }

    // Add transaction fee to Physical Cash
    physicalCash += gcashFee;
    totalFees += gcashFee;

    // Update transaction count
    totalTransactions++;

    // Get date and time
    let currentDate = new Date();

    let dateTime = currentDate.toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short"
    });

    // Create transaction record
    let newTransaction = {
        date: dateTime,
        type: "GCash - " + gcashType,
        description: gcashDescription,
        amount: gcashAmount
    };

    transactions.unshift(newTransaction);

    // Update Dashboard and History
    updateDashboard();
    displayTransactions();

    alert("GCash transaction recorded successfully!");

    // Clear form
    document.getElementById("gcashForm").reset();

});

/* 10. MAYA TRANSACTIONS */

document.getElementById("mayaForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let mayaType = document.getElementById("mayaType").value;
    let mayaDescription = document.getElementById("mayaDescription").value.trim();
    let mayaAmount = parseFloat(document.getElementById("mayaAmount").value);
    let mayaFee = parseFloat(document.getElementById("mayaFee").value);

    // Validate inputs
    if (
        mayaType === "" ||
        mayaDescription === "" ||
        !Number.isFinite(mayaAmount) ||
        mayaAmount <= 0 ||
        !Number.isFinite(mayaFee) ||
        mayaFee < 0
    ) {
        alert("Please enter valid Maya transaction details.");
        return;
    }

    // Check available balances
    if (mayaType === "Cash In" && mayaBalance < mayaAmount) {
        alert("Not enough Maya Balance for this Cash In!");
        return;
    }

    if (mayaType === "Cash Out" && physicalCash < mayaAmount) {
        alert("Not enough Physical Cash for this Cash Out!");
        return;
    }

    // Calculate balances
    if (mayaType === "Cash In") {
        physicalCash += mayaAmount;
        mayaBalance -= mayaAmount;
    }

    else if (mayaType === "Cash Out") {
        physicalCash -= mayaAmount;
        mayaBalance += mayaAmount;
    }

    else if (mayaType === "Payment") {
        mayaBalance += mayaAmount;
    }

    // Add transaction fee to Physical Cash
    physicalCash += mayaFee;
    totalFees += mayaFee;

    // Update transaction count
    totalTransactions++;

    // Get date and time
    let currentDate = new Date();

    let dateTime = currentDate.toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short"
    });

    // Create transaction record
    let newTransaction = {
        date: dateTime,
        type: "Maya - " + mayaType,
        description: mayaDescription,
        amount: mayaAmount
    };

    transactions.unshift(newTransaction);

    // Update Dashboard and History
    updateDashboard();
    displayTransactions();

    alert("Maya transaction recorded successfully!");

    // Clear form
    document.getElementById("mayaForm").reset();

});

/* 11. MARIBANK TRANSACTIONS */

document.getElementById("maribankForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let maribankType = document.getElementById("maribankType").value;
    let maribankDescription = document.getElementById("maribankDescription").value.trim();
    let maribankAmount = parseFloat(document.getElementById("maribankAmount").value);
    let maribankFee = parseFloat(document.getElementById("maribankFee").value);

    // Validate inputs
    if (
        maribankType === "" ||
        maribankDescription === "" ||
        !Number.isFinite(maribankAmount) ||
        maribankAmount <= 0 ||
        !Number.isFinite(maribankFee) ||
        maribankFee < 0
    ) {
        alert("Please enter valid MariBank transaction details.");
        return;
    }

    // Check available balances
    if (maribankType === "Cash In" && maribankBalance < maribankAmount) {
        alert("Not enough MariBank Balance for this Cash In!");
        return;
    }

    if (maribankType === "Cash Out" && physicalCash < maribankAmount) {
        alert("Not enough Physical Cash for this Cash Out!");
        return;
    }

    // Calculate balances
    if (maribankType === "Cash In") {
        physicalCash += maribankAmount;
        maribankBalance -= maribankAmount;
    }

    else if (maribankType === "Cash Out") {
        physicalCash -= maribankAmount;
        maribankBalance += maribankAmount;
    }

    else if (maribankType === "Payment") {
        maribankBalance += maribankAmount;
    }

    // Add transaction fee to Physical Cash
    physicalCash += maribankFee;
    totalFees += maribankFee;

    // Update transaction count
    totalTransactions++;

    // Get date and time
    let currentDate = new Date();

    let dateTime = currentDate.toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short"
    });

    // Create transaction record
    let newTransaction = {
        date: dateTime,
        type: "MariBank - " + maribankType,
        description: maribankDescription,
        amount: maribankAmount
    };

    transactions.unshift(newTransaction);

    // Update Dashboard and History
    updateDashboard();
    displayTransactions();

    alert("MariBank transaction recorded successfully!");

    // Clear form
    document.getElementById("maribankForm").reset();

});

/* 12. CASH ADJUSTMENT */

document.getElementById("cashAdjustmentForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let adjustmentType = document.getElementById("cashAdjustmentType").value;

    let adjustmentDescription = document.getElementById("cashAdjustmentDescription").value.trim();

    let adjustmentAmount = parseFloat(document.getElementById("cashAdjustmentAmount").value);

    // Validate inputs
    if (
        adjustmentType === "" ||
        adjustmentDescription === "" ||
        !Number.isFinite(adjustmentAmount) ||
        adjustmentAmount <= 0
    ) {
        alert("Please enter valid cash adjustment details.");
        return;
    }

    // Check available cash before removing
    if (adjustmentType === "Cash Removed" && adjustmentAmount > physicalCash) {
        alert("Not enough Physical Cash to remove this amount!");
        return;
    }

    // Update Physical Cash
    if (adjustmentType === "Cash Added") {
        physicalCash += adjustmentAmount;
    }

    else if (adjustmentType === "Cash Removed") {
        physicalCash -= adjustmentAmount;
    }

    // Count transaction
    totalTransactions++;

    // Get date and time
    let currentDate = new Date();

    let dateTime = currentDate.toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short"
    });

    // Create transaction record
    let newTransaction = {
        date: dateTime,
        type: adjustmentType,
        description: adjustmentDescription,
        amount: adjustmentAmount
    };

    transactions.unshift(newTransaction);

    // Update Dashboard and History
    updateDashboard();
    displayTransactions();

    alert(adjustmentType + " recorded successfully!");

    // Clear form
    document.getElementById("cashAdjustmentForm").reset();

});
/* 13. ICE PRICE SETTINGS */

document.getElementById("icePriceForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let pricePerKilo = parseFloat(document.getElementById("pricePerKilo").value);
    let priceTwoKilos = parseFloat(document.getElementById("priceTwoKilos").value);
    let priceFiveKilos = parseFloat(document.getElementById("priceFiveKilos").value);

    // Validate prices
    if (
        !Number.isFinite(pricePerKilo) || pricePerKilo <= 0 ||
        !Number.isFinite(priceTwoKilos) || priceTwoKilos <= 0 ||
        !Number.isFinite(priceFiveKilos) || priceFiveKilos <= 0
    ) {
        alert("Please enter valid ice prices.");
        return;
    }

    // Save prices in JavaScript
    icePrices["1"] = pricePerKilo;
    icePrices["2"] = priceTwoKilos;
    icePrices["5"] = priceFiveKilos;

    alert("Ice prices saved successfully!");

});


/* 14. ICE SELLING TRANSACTION */

document.getElementById("iceForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let iceSize = document.getElementById("iceSize").value;
    let iceQuantity = parseInt(document.getElementById("iceQuantity").value);

    // Check if prices have been configured
    if (icePrices[iceSize] <= 0) {
        alert("Please save your ice prices first!");
        return;
    }

    // Validate quantity
    if (!Number.isInteger(iceQuantity) || iceQuantity <= 0) {
        alert("Please enter a valid quantity.");
        return;
    }

    // Calculate total price
    let pricePerPack = icePrices[iceSize];
    let totalAmount = pricePerPack * iceQuantity;

    // Add sale to Physical Cash
    physicalCash += totalAmount;

    // Update Daily Summary
    totalSales += totalAmount;
    totalTransactions++;

    // Get date and time
    let currentDate = new Date();

    let dateTime = currentDate.toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short"
    });

    // Create transaction record
    let newTransaction = {
        date: dateTime,
        type: "Ice Sold",
        description: iceQuantity + " x " + iceSize + " Kilo Ice",
        amount: totalAmount
    };

    transactions.unshift(newTransaction);

    // Update Dashboard and History
    updateDashboard();
    displayTransactions();

    alert(
        "Ice sale recorded successfully!\nTotal: " +
        formatPeso(totalAmount)
    );

    // Clear form
    document.getElementById("iceForm").reset();

});

/* 15. PRINTING SERVICES TRANSACTION */

document.getElementById("printingForm").addEventListener("submit", function(event) {

    event.preventDefault();

    let printingType = document.getElementById("printingType").value;

    let printingDescription = document.getElementById("printingDescription").value.trim();

    let printingAmount = parseFloat(document.getElementById("printingAmount").value);

    // Validate inputs
    if (
        printingType === "" ||
        printingDescription === "" ||
        !Number.isFinite(printingAmount) ||
        printingAmount <= 0
    ) {
        alert("Please enter valid printing service details.");
        return;
    }

    // Add payment to Physical Cash
    physicalCash += printingAmount;

    // Update Daily Summary
    totalSales += printingAmount;
    totalTransactions++;

    // Get date and time
    let currentDate = new Date();

    let dateTime = currentDate.toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short"
    });

    // Create transaction record
    let newTransaction = {
        date: dateTime,
        type: printingType,
        description: printingDescription,
        amount: printingAmount
    };

    transactions.unshift(newTransaction);

    // Update Dashboard and History
    updateDashboard();
    displayTransactions();

    alert(printingType + " transaction recorded successfully!");

    // Clear form
    document.getElementById("printingForm").reset();

});

// 8. Initial Display

updateDashboard();

displayTransactions();
