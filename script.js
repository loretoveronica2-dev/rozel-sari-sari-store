
// ======================================
// ROZEL SARI-SARI STORE
// LESSON 7: TRANSACTION HISTORY
// ======================================


// 1. Starting Balances

let physicalCash = 0;
let gcashBalance = 0;
let mayaBalance = 0;
let maribankBalance = 0;
// SEPARATE BUSINESS BALANCES

let iceBalance = 0;
let printingBalance = 0;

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

/* =================================
   LESSON 3: LOCAL DATABASE
   INDEXEDDB SETUP
================================= */

// Open the local database

const ledgerDatabaseReady = new Promise(function(resolve, reject) {

    let request = indexedDB.open("RozelSariSariStoreDB", 1);

    // Create database storage if it doesn't exist
    request.onupgradeneeded = function(event) {

        let database = event.target.result;

        if (!database.objectStoreNames.contains("ledger")) {

            database.createObjectStore("ledger", {
                keyPath: "id"
            });

        }

    };

    // Database opened successfully
    request.onsuccess = function(event) {

        resolve(event.target.result);

    };

    // Database opening failed
    request.onerror = function() {

        reject(request.error);

    };

});


/* SAVE LEDGER DATA */

async function saveLedgerData() {

    try {

        let database = await ledgerDatabaseReady;

        let ledgerData = {

            id: "current",

            physicalCash: physicalCash,
            gcashBalance: gcashBalance,
            mayaBalance: mayaBalance,
            maribankBalance: maribankBalance,

            iceBalance: iceBalance,
printingBalance: printingBalance,
            totalSales: totalSales,
            totalExpenses: totalExpenses,
            totalFees: totalFees,
            totalTransactions: totalTransactions,

            transactions: transactions,
            icePrices: icePrices

        };

        return new Promise(function(resolve, reject) {

            let transaction = database.transaction(
                ["ledger"],
                "readwrite"
            );

            transaction.objectStore("ledger").put(ledgerData);

            transaction.oncomplete = function() {
                resolve();
            };

            transaction.onerror = function() {
                reject(transaction.error);
            };

        });

    } catch (error) {

        console.error("Unable to save ledger data:", error);

    }

}


/* LOAD LEDGER DATA */

async function loadLedgerData() {

    try {

        let database = await ledgerDatabaseReady;

        return new Promise(function(resolve, reject) {

            let transaction = database.transaction(
                ["ledger"],
                "readonly"
            );

            let request = transaction
                .objectStore("ledger")
                .get("current");

            request.onsuccess = function() {

                let data = request.result;

                if (data) {

                    physicalCash = data.physicalCash ?? 0;
                    gcashBalance = data.gcashBalance ?? 0;
                    mayaBalance = data.mayaBalance ?? 0;
                    maribankBalance = data.maribankBalance ?? 0;
iceBalance = data.iceBalance ?? 0;
printingBalance = data.printingBalance ?? 0;
                    totalSales = data.totalSales ?? 0;
                    totalExpenses = data.totalExpenses ?? 0;
                    totalFees = data.totalFees ?? 0;
                    totalTransactions = data.totalTransactions ?? 0;

                    transactions = Array.isArray(data.transactions)
                        ? data.transactions
                        : [];

                    icePrices = data.icePrices ?? {
                        "1": 0,
                        "2": 0,
                        "5": 0
                    };

                }

                resolve();

            };

            request.onerror = function() {
                reject(request.error);
            };

        });

    } catch (error) {

        console.error("Unable to load ledger data:", error);

    }

}


// 4. Format Philippine Peso

function formatPeso(amount) {
    return "₱" + amount.toFixed(2);
}
// Get today's date in YYYY-MM-DD format

function getDateKey(date) {

    let year = date.getFullYear();

    let month = String(date.getMonth() + 1).padStart(2, "0");

    let day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;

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
document.getElementById("iceBalance").textContent = formatPeso(iceBalance);
document.getElementById("printingBalance").textContent = formatPeso(printingBalance);
    document.getElementById("totalSales").textContent =
        formatPeso(totalSales);

    document.getElementById("totalExpenses").textContent =
        formatPeso(totalExpenses);

    document.getElementById("totalFees").textContent =
        formatPeso(totalFees);

    document.getElementById("totalTransactions").textContent =
        totalTransactions;
}
// ======================================
// UNDO TRANSACTION EFFECT
// ======================================

function reverseTransactionEffect(transaction) {

    let amount = Number(transaction.amount) || 0;
    let fee = Number(transaction.fee) || 0;
    let type = transaction.type;

    // ITEM SOLD
    if (type === "Item Sold") {
        physicalCash -= amount;
        totalSales -= amount;
    }

    // STORE EXPENSE
    else if (type === "Expense") {
        physicalCash += amount;
        totalExpenses -= amount;
    }
  
    // GCASH
    else if (type.startsWith("GCash - ")) {
        let action = type.replace("GCash - ", "");

        if (action === "Cash In") {
            physicalCash -= amount;
            gcashBalance += amount;
        }
        else if (action === "Cash Out") {
            physicalCash += amount;
            gcashBalance -= amount;
        }
        else if (action === "Payment") {
            gcashBalance -= amount;
        }
        else if (action === "Load") {
            physicalCash -= amount;
            gcashBalance += amount;
            totalSales -= amount;
        }

        physicalCash -= fee;
        totalFees -= fee;
    }


    // MAYA
    else if (type.startsWith("Maya - ")) {
        let action = type.replace("Maya - ", "");

        if (action === "Cash In") {
            physicalCash -= amount;
            mayaBalance += amount;
        }
        else if (action === "Cash Out") {
            physicalCash += amount;
            mayaBalance -= amount;
        }
        else if (action === "Payment") {
            mayaBalance -= amount;
        }

        physicalCash -= fee;
        totalFees -= fee;
    }

    // MARIBANK
    else if (type.startsWith("MariBank - ")) {
        let action = type.replace("MariBank - ", "");

        if (action === "Cash In") {
            physicalCash -= amount;
            maribankBalance += amount;
        }
        else if (action === "Cash Out") {
            physicalCash += amount;
            maribankBalance -= amount;
        }
        else if (action === "Payment") {
            maribankBalance -= amount;
        }

        physicalCash -= fee;
        totalFees -= fee;
    }

    // CASH ADJUSTMENT
    else if (type === "Cash Added") {

        physicalCash -= amount;

        if (transaction.account === "GCash") {
            gcashBalance += amount;
        } else if (transaction.account === "Maya") {
            mayaBalance += amount;
        } else if (transaction.account === "MariBank") {
            maribankBalance += amount;
        } else if (transaction.account === "Ice") {
            iceBalance += amount;
        } else if (transaction.account === "Printing") {
            printingBalance += amount;
        }

    }

    else if (type === "Cash Removed") {

        physicalCash += amount;

        if (transaction.account === "GCash") {
            gcashBalance -= amount;
        } else if (transaction.account === "Maya") {
            mayaBalance -= amount;
        } else if (transaction.account === "MariBank") {
            maribankBalance -= amount;
        } else if (transaction.account === "Ice") {
            iceBalance -= amount;
        } else if (transaction.account === "Printing") {
            printingBalance -= amount;
        }

    }

    totalTransactions--;
}
// ======================================
// APPLY TRANSACTION EFFECT
// ======================================

function applyTransactionEffect(transaction) {

    let amount = Number(transaction.amount) || 0;
    let fee = Number(transaction.fee) || 0;
    let type = transaction.type;

    if (type === "Item Sold") {
        physicalCash += amount;
        totalSales += amount;
    }

    else if (type === "Expense") {
        physicalCash -= amount;
        totalExpenses += amount;
    }

    else if (type.startsWith("GCash - ")) {
        let action = type.replace("GCash - ", "");

        if (action === "Cash In") {
            physicalCash += amount;
            gcashBalance -= amount;
        }
        else if (action === "Cash Out") {
            physicalCash -= amount;
            gcashBalance += amount;
        }
        else if (action === "Payment") {
            gcashBalance += amount;
        }

        physicalCash += fee;
        totalFees += fee;
    }

    else if (type.startsWith("Maya - ")) {
        let action = type.replace("Maya - ", "");

        if (action === "Cash In") {
            physicalCash += amount;
            mayaBalance -= amount;
        }
        else if (action === "Cash Out") {
            physicalCash -= amount;
            mayaBalance += amount;
        }
        else if (action === "Payment") {
            mayaBalance += amount;
        }

        physicalCash += fee;
        totalFees += fee;
    }

    else if (type.startsWith("MariBank - ")) {
        let action = type.replace("MariBank - ", "");

        if (action === "Cash In") {
            physicalCash += amount;
            maribankBalance -= amount;
        }
        else if (action === "Cash Out") {
            physicalCash -= amount;
            maribankBalance += amount;
        }
        else if (action === "Payment") {
            maribankBalance += amount;
        }

        physicalCash += fee;
        totalFees += fee;
    }

    else if (type === "Cash Added") {
        physicalCash += amount;
    }

    else if (type === "Cash Removed") {
        physicalCash -= amount;
    }

    else if (type === "Ice Sold") {
        iceBalance += amount;
        totalSales += amount;
    }

    else if (
        type.toLowerCase().includes("print") ||
        type.toLowerCase().includes("photocopy")
    ) {
        printingBalance += amount;
        totalSales += amount;
    }

    totalTransactions++;
}

// 6. Display Transaction History

function displayTransactions() {

    let transactionList =
        document.getElementById("transactionList");

    let historyDate =
        document.getElementById("historyDate").value;

    transactionList.innerHTML = "";

    let filteredTransactions = transactions.filter(function(transaction) {

        if (historyDate === "") {
            return true;
        }

        let matchesDateKey = transaction.dateKey === historyDate;
        let matchesDisplayedDate = false;

        if (transaction.date) {
            let parsedDate = new Date(transaction.date);

            if (!isNaN(parsedDate.getTime())) {
                matchesDisplayedDate =
                    getDateKey(parsedDate) === historyDate;
            }
        }

        return matchesDateKey || matchesDisplayedDate;

    });

    // Update the history summary
    updateHistorySummary(filteredTransactions);

    if (filteredTransactions.length === 0) {

        let message = historyDate
            ? "📭 No data recorded for this day."
            : "No transactions yet.";

        transactionList.innerHTML = `
            <tr>
                <td colspan="5" class="no-data-message">
                    ${message}
                </td>
            </tr>
        `;

        return;
    }

    filteredTransactions.forEach(function(transaction) {

        let row = document.createElement("tr");

        let transactionIndex = transactions.indexOf(transaction);

        row.innerHTML = `
            <td>${transaction.date}</td>
            <td>${transaction.type}</td>
            <td>${transaction.description}</td>
            <td>${formatPeso(Number(transaction.amount) || 0)}</td>
            <td>
                <button type="button" class="edit-transaction"
                    data-index="${transactionIndex}">
                    ✏️ Edit
                </button>

                <button type="button" class="delete-transaction"
                    data-index="${transactionIndex}">
                    🗑️ Delete
                </button>
            </td>
        `;

        transactionList.appendChild(row);

    });

}


// CHECK ORIGINAL FEE BEFORE REVERSING

function checkOriginalFee(transaction) {

    let isWalletTransaction =
        transaction.type.startsWith("GCash - ") ||
        transaction.type.startsWith("Maya - ") ||
        transaction.type.startsWith("MariBank - ");

    if (isWalletTransaction && transaction.fee === undefined) {

        let enteredFee = prompt(
            "This older transaction has no saved fee. Enter its original fee (or 0 if there was no fee):",
            "0"
        );

        if (enteredFee === null) return false;

        let fee = Number(enteredFee);

        if (!Number.isFinite(fee) || fee < 0) {
            alert("Please enter a valid fee.");
            return false;
        }

        transaction.fee = fee;
    }

    return true;
}


// DELETE TRANSACTION

async function deleteTransaction(index) {

    let transaction = transactions[index];

    if (!transaction) return;

    let confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    // Check original fee
    if (!checkOriginalFee(transaction)) return;

    // Reverse transaction effect
    reverseTransactionEffect(transaction);

    // Remove transaction
    transactions.splice(index, 1);

    // Refresh dashboard and history
    updateDashboard();
    displayTransactions();

    // Save changes
    await saveLedgerData();

    alert("Transaction deleted successfully!");

}

// EDIT TRANSACTION

async function editTransaction(index) {

    let transaction = transactions[index];

    if (!transaction) return;

    // Check original fee before editing
    if (!checkOriginalFee(transaction)) return;

    let newDescription = prompt(
        "Edit transaction description:",
        transaction.description
    );

    if (newDescription === null) return;

    newDescription = newDescription.trim();

    if (newDescription === "") {
        alert("Description cannot be empty.");
        return;
    }

    let newAmountInput = prompt(
        "Edit transaction amount:",
        transaction.amount
    );

    if (newAmountInput === null) return;

    let newAmount = Number(newAmountInput);

    if (!Number.isFinite(newAmount) || newAmount <= 0) {
        alert("Please enter a valid amount greater than zero.");
        return;
    }

    let oldTransaction = { ...transaction };

   
    // Temporarily reverse the old transaction
    reverseTransactionEffect(oldTransaction);

    // Check whether the edited transaction is affordable
    let type = oldTransaction.type;
    let hasEnoughBalance = true;

  if (type === "Expense" || type === "Cash Removed") {
    hasEnoughBalance = physicalCash >= newAmount;
}

// CHECK CASH ADDED SOURCE ACCOUNT
else if (type === "Cash Added") {

    if (oldTransaction.account === "GCash") {
        hasEnoughBalance = gcashBalance >= newAmount;
    } else if (oldTransaction.account === "Maya") {
        hasEnoughBalance = mayaBalance >= newAmount;
    } else if (oldTransaction.account === "MariBank") {
        hasEnoughBalance = maribankBalance >= newAmount;
    } else if (oldTransaction.account === "Ice") {
        hasEnoughBalance = iceBalance >= newAmount;
    } else if (oldTransaction.account === "Printing") {
        hasEnoughBalance = printingBalance >= newAmount;
    }
}

// CHECK CASH REMOVED DESTINATION ACCOUNT
else if (type === "Cash Removed") {

    if (oldTransaction.account === "GCash") {
        hasEnoughBalance = true;
    } else if (oldTransaction.account === "Maya") {
        hasEnoughBalance = true;
    } else if (oldTransaction.account === "MariBank") {
        hasEnoughBalance = true;
    } else if (oldTransaction.account === "Ice") {
        hasEnoughBalance = true;
    } else if (oldTransaction.account === "Printing") {
        hasEnoughBalance = true;
    }
}
    else if (type.startsWith("GCash - Cash In")) {
        hasEnoughBalance = gcashBalance >= newAmount;
    }

    else if (type.startsWith("Maya - Cash In")) {
        hasEnoughBalance = mayaBalance >= newAmount;
    }

    else if (type.startsWith("MariBank - Cash In")) {
        hasEnoughBalance = maribankBalance >= newAmount;
    }

    else if (
        type.startsWith("GCash - Cash Out") ||
        type.startsWith("Maya - Cash Out") ||
        type.startsWith("MariBank - Cash Out")
    ) {
        hasEnoughBalance = physicalCash >= newAmount;
    }
// CHECK GCASH LOAD
else if (type === "GCash - Load") {
    hasEnoughBalance = gcashBalance >= newAmount;
}

// CHECK CASH ADDED SOURCE ACCOUNT
else if (type === "Cash Added") {

    if (oldTransaction.account === "GCash") {
        hasEnoughBalance = gcashBalance >= newAmount;
    } else if (oldTransaction.account === "Maya") {
        hasEnoughBalance = mayaBalance >= newAmount;
    } else if (oldTransaction.account === "MariBank") {
        hasEnoughBalance = maribankBalance >= newAmount;
    } else if (oldTransaction.account === "Ice") {
        hasEnoughBalance = iceBalance >= newAmount;
    } else if (oldTransaction.account === "Printing") {
        hasEnoughBalance = printingBalance >= newAmount;
    }
}
    if (!hasEnoughBalance) {

        // Restore the original transaction
        applyTransactionEffect(oldTransaction);

        alert("Not enough balance for this edited transaction.");

        return;
    }

    // Prepare edited transaction
    let editedTransaction = {
        ...oldTransaction,
        description: newDescription,
        amount: newAmount
    };

    // Apply edited transaction
    applyTransactionEffect(editedTransaction);


    // Replace original record
    transactions[index] = editedTransaction;

    // Save and refresh
    await saveLedgerData();

    updateDashboard();
    displayTransactions();

    alert("Transaction updated successfully!");
}




// CONNECT EDIT AND DELETE BUTTONS

document.getElementById("transactionList").addEventListener("click", function(event) {

    let index;

    // DELETE BUTTON
    let deleteButton = event.target.closest(".delete-transaction");

    if (deleteButton) {

        index = Number(deleteButton.dataset.index);

        deleteTransaction(index);

        return;
    }

    // EDIT BUTTON
    let editButton = event.target.closest(".edit-transaction");

    if (editButton) {

        index = Number(editButton.dataset.index);

        editTransaction(index);

        return;
    }

});

// ======================================
// TRANSACTION HISTORY SUMMARY
// ======================================

function updateHistorySummary(filteredTransactions) {

    let totalCount = filteredTransactions.length;
    let sales = 0;
    let expenses = 0;
    let otherCount = 0;

    // Calculate transaction totals
    filteredTransactions.forEach(function(transaction) {

        let type = String(transaction.type || "").toLowerCase();
        let amount = Number(transaction.amount) || 0;

        // SALES
       if (
    type.includes("item sold") ||
    type.includes("ice") ||
    type.includes("printing") ||
    type.includes("photocopy") ||
    type.includes("print") ||
    type.includes("gcash - load")
) {
            sales += amount;

        }

        // EXPENSES
        else if (type.includes("expense")) {

            expenses += amount;

        }

        // OTHER TRANSACTIONS
        else {

            otherCount++;

        }

    });

    // DISPLAY SUMMARY
    document.getElementById("historyTotalTransactions").textContent =
        totalCount;

    document.getElementById("historyTotalSales").textContent =
        formatPeso(sales);

    document.getElementById("historyTotalExpenses").textContent =
        formatPeso(expenses);

    document.getElementById("historyOtherTransactions").textContent =
        otherCount;

}



// DAILY HISTORY FILTER

document.getElementById("historyDate").addEventListener("change", function() {

    displayTransactions();

});

document.getElementById("clearHistoryFilter").addEventListener("click", function() {

    document.getElementById("historyDate").value = "";

    displayTransactions();

});
// ======================================
// BALANCE MANAGEMENT
// ======================================

function updateBalanceForm() {
    document.getElementById("newPhysicalCash").value = physicalCash.toFixed(2);
    document.getElementById("newGcashBalance").value = gcashBalance.toFixed(2);
    document.getElementById("newMayaBalance").value = mayaBalance.toFixed(2);
    document.getElementById("newMaribankBalance").value = maribankBalance.toFixed(2);
    document.getElementById("newIceBalance").value = iceBalance.toFixed(2);
document.getElementById("newPrintingBalance").value = printingBalance.toFixed(2);
}

document.getElementById("balanceForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    physicalCash = parseFloat(document.getElementById("newPhysicalCash").value);
    gcashBalance = parseFloat(document.getElementById("newGcashBalance").value);
    mayaBalance = parseFloat(document.getElementById("newMayaBalance").value);
    maribankBalance = parseFloat(document.getElementById("newMaribankBalance").value);
iceBalance = parseFloat(document.getElementById("newIceBalance").value);
printingBalance = parseFloat(document.getElementById("newPrintingBalance").value);
    await saveLedgerData();

    updateDashboard();

    alert("All balances updated successfully!");

});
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

        date: dateTime, dateKey: getDateKey(currentDate),

        type: "Item Sold",

        description: itemName,

        amount: itemPrice

    };

    transactions.unshift(newTransaction);

// Save to local database
saveLedgerData();
    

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

let newTransaction = {
    date: dateTime,
    dateKey: getDateKey(currentDate),
    type: "Expense",
    description: expenseName,
    amount: expenseAmount
};
  transactions.unshift(newTransaction);

// Save to local database
saveLedgerData();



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
// Check GCash balance before selling Load
if (gcashType === "Load" && gcashBalance < gcashAmount) {
    alert("Not enough GCash Balance to sell this load!");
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

    else if (gcashType === "Load") {
        gcashBalance -= gcashAmount;
        physicalCash += gcashAmount;
        totalSales += gcashAmount;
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

   let newTransaction = {
    date: dateTime,
    dateKey: getDateKey(currentDate),
    type: "GCash - " + gcashType,
    description: gcashDescription,
    amount: gcashAmount,
    fee: gcashFee
};
  transactions.unshift(newTransaction);

// Save to local database
saveLedgerData();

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

   let newTransaction = {
    date: dateTime,
    dateKey: getDateKey(currentDate),
    type: "Maya - " + mayaType,
    description: mayaDescription,
    amount: mayaAmount,
    fee: mayaFee
};

    transactions.unshift(newTransaction);
// Save to local database
saveLedgerData();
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
    dateKey: getDateKey(currentDate),
    type: "MariBank - " + maribankType,
    description: maribankDescription,
    amount: maribankAmount,
    fee: maribankFee
};

    transactions.unshift(newTransaction);
// Save to local database
saveLedgerData();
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
let cashAdjustmentAccount = document.getElementById("cashAdjustmentAccount").value;
   // VALIDATE INPUTS
if (
    adjustmentType === "" ||
    adjustmentDescription === "" ||
    !Number.isFinite(adjustmentAmount) ||
    adjustmentAmount <= 0
) {
    alert("Please enter valid cash adjustment details.");
    return;
}

// CHECK ACCOUNT SELECTION
if (cashAdjustmentAccount === "") {
    alert("Please select an account!");
    return;
}

// CHECK SOURCE BALANCE FOR CASH ADDED
if (adjustmentType === "Cash Added") {

    if (cashAdjustmentAccount === "GCash" && gcashBalance < adjustmentAmount) {
        alert("Not enough GCash Balance!");
        return;
    }

    if (cashAdjustmentAccount === "Maya" && mayaBalance < adjustmentAmount) {
        alert("Not enough Maya Balance!");
        return;
    }

    if (cashAdjustmentAccount === "MariBank" && maribankBalance < adjustmentAmount) {
        alert("Not enough MariBank Balance!");
        return;
    }

    if (cashAdjustmentAccount === "Ice" && iceBalance < adjustmentAmount) {
        alert("Not enough Ice Balance!");
        return;
    }

    if (cashAdjustmentAccount === "Printing" && printingBalance < adjustmentAmount) {
        alert("Not enough Printing Balance!");
        return;
    }
}

// CHECK PHYSICAL CASH FOR CASH REMOVED
if (adjustmentType === "Cash Removed" && physicalCash < adjustmentAmount) {
    alert("Not enough Physical Cash!");
    return;
}
    // Update Physical Cash
   // CASH ADJUSTMENT TRANSFERS

if (adjustmentType === "Cash Added") {

    if (cashAdjustmentAccount === "GCash") {
        gcashBalance -= adjustmentAmount;
    } else if (cashAdjustmentAccount === "Maya") {
        mayaBalance -= adjustmentAmount;
    } else if (cashAdjustmentAccount === "MariBank") {
        maribankBalance -= adjustmentAmount;
    } else if (cashAdjustmentAccount === "Ice") {
        iceBalance -= adjustmentAmount;
    } else if (cashAdjustmentAccount === "Printing") {
        printingBalance -= adjustmentAmount;
    }

    physicalCash += adjustmentAmount;

} else if (adjustmentType === "Cash Removed") {

    physicalCash -= adjustmentAmount;

    if (cashAdjustmentAccount === "GCash") {
        gcashBalance += adjustmentAmount;
    } else if (cashAdjustmentAccount === "Maya") {
        mayaBalance += adjustmentAmount;
    } else if (cashAdjustmentAccount === "MariBank") {
        maribankBalance += adjustmentAmount;
    } else if (cashAdjustmentAccount === "Ice") {
        iceBalance += adjustmentAmount;
    } else if (cashAdjustmentAccount === "Printing") {
        printingBalance += adjustmentAmount;
    }
}

    // Count transaction
    totalTransactions++;

    // Get date and time
    let currentDate = new Date();

    let dateTime = currentDate.toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short"
    });

 let newTransaction = {
    date: dateTime,
    dateKey: getDateKey(currentDate),
    type: adjustmentType,
    account: cashAdjustmentAccount,
    description: adjustmentDescription,
    amount: adjustmentAmount
};

    transactions.unshift(newTransaction);
// Save to local database
saveLedgerData();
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
    saveLedgerData();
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

  // Add sale to Ice Balance
iceBalance += totalAmount;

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
        date: dateTime, dateKey: getDateKey(currentDate),
        type: "Ice Sold",
        description: iceQuantity + " x " + iceSize + " Kilo Ice",
        amount: totalAmount
    };

    transactions.unshift(newTransaction);
// Save to local database
saveLedgerData();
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
// Add payment to Printing Balance
printingBalance += printingAmount;
    // Update Daily Summary
    totalSales += printingAmount;
    totalTransactions++;

    // Get date and time
    let currentDate = new Date();

    let dateTime = currentDate.toLocaleString("en-PH", {
        dateStyle: "medium",
        timeStyle: "short"
    });

 let newTransaction = {
    date: dateTime,
    dateKey: getDateKey(currentDate),
    type: printingType,
    description: printingDescription,
    amount: printingAmount
};

    transactions.unshift(newTransaction);
// Save to local database
saveLedgerData();
    // Update Dashboard and History
    updateDashboard();
    displayTransactions();

    alert(printingType + " transaction recorded successfully!");

    // Clear form
    document.getElementById("printingForm").reset();

});
// 8. Initial Display
async function initializeLedger() {
    await loadLedgerData();

    updateDashboard();
    updateBalanceForm();
    displayTransactions();
}

initializeLedger();
