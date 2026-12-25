//for inputs
let title = document.getElementById("title");
let price = document.getElementById("price");
let taxes = document.getElementById("taxes");
let ads = document.getElementById("ads");
let discount = document.getElementById("discount");
//search input
let search = document.getElementById("search");
//count and category inputs
let count = document.getElementById("count");
let category = document.getElementById("category");


//total message
let total = document.getElementById("total");



//for buttons
let create = document.getElementById("create");
let searchTitle = document.getElementById("search-title");
let searchCategory = document.getElementById("search-category");
let deleteAll = document.getElementById("delete-all");

//for table element
let table = document.getElementById("my-table");



// variables for total output

//remark: i'll use them also for create button values
let priceValue;
let adsValue;
let taxesValue;
let discountValue;
let totalValue;

//index of the product being updated (null = we are not updating)
let updateIndex = null;
//search by "title" or by "category"
let searchMode = "title";



// this function is to find total and displaying it
function findTotal() {
    priceValue = parseFloat(price.value);
    taxesValue = parseFloat(taxes.value);
    adsValue = parseFloat(ads.value);
    //an empty discount means no discount
    discountValue = parseFloat(discount.value) || 0;

    if (!isNaN(priceValue) && !isNaN(taxesValue) && !isNaN(adsValue)) {
        totalValue = priceValue + taxesValue + adsValue - discountValue;
        //avoid results like 0.30000000000000004
        //flaoting point numbers  (nombres reeles) are not exact 
        totalValue = Math.round(totalValue * 100) / 100;
        total.textContent = `Total: ${totalValue}`;
    } else {
        totalValue = NaN;
        total.textContent = "Total:";
    }
}

//those inputs are only numbers
price.oninput = findTotal;
taxes.oninput = findTotal;
ads.oninput = findTotal;
discount.oninput = findTotal;



//create function struction
let products = JSON.parse(localStorage.getItem("products")) || [];


class Product {
    constructor(title, price, taxes, ads, discount, total, category) {
        this.title = title;
        this.price = price;
        this.taxes = taxes;
        this.ads = ads;
        this.discount = discount;
        this.total = total;
        this.category = category;
    }
}


//save the array in localStorage
function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
}

//build a product from the inputs, or return null if something is missing
function readProduct() {
    findTotal();
    if (title.value.trim() === "" || category.value.trim() === "" || isNaN(totalValue)) {
        alert("complete all inputs");
        return null;
    }
    return new Product(title.value.trim(), priceValue, taxesValue, adsValue,
        discountValue, totalValue, category.value.trim());
}

//empty all the inputs after create / update
function clearInputs() {
    for (let input of [title, price, taxes, ads, discount, count, category]) {
        input.value = "";
    }
    findTotal();
}



// button that finalizes the update 
let updateFinal = document.createElement("button");
updateFinal.textContent = "Update";
updateFinal.className = "updateFinal";
updateFinal.style.display = "none";
search.before(updateFinal);


//upadate the content of a product function
function startUpdate(idNum) {
    updateIndex = idNum;
    let product = products[idNum];

    //hiding create and count while updating content
    create.style.display = "none";
    count.style.display = "none";
    updateFinal.style.display = "";

    //changing inputs values to the values of the target product
    title.value = product.title;
    price.value = product.price;
    taxes.value = product.taxes;
    ads.value = product.ads;
    discount.value = product.discount;
    category.value = product.category;

    findTotal();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

//go back to the normal (create) mode
function stopUpdate() {
    updateIndex = null;
    create.style.display = "";
    count.style.display = "";
    updateFinal.style.display = "none";
    clearInputs();
}

updateFinal.onclick = () => {
    let product = readProduct();
    if (product === null) return;

    products[updateIndex] = product;
    saveProducts();
    stopUpdate();
    tableRefresh();
};


function removeProduct(idNum) {
    products.splice(idNum, 1);
    saveProducts();
    //the IDs change after removing, so cancel any update in progress
    if (updateIndex !== null) stopUpdate();
    tableRefresh();
}


//refresh the table appearance
function tableRefresh() {
    for (let i = table.rows.length - 1; i > 0; i--) {
        table.deleteRow(i);
    }

    let word = search.value.trim().toLowerCase();

    for (let i = 0; i < products.length; i++) {
        //skip the products that don't match the search
        if (!String(products[i][searchMode]).toLowerCase().includes(word)) continue;

        let newRow = table.insertRow();
        let values = [i, products[i].title, products[i].price, products[i].taxes,
            products[i].ads, products[i].discount, products[i].total, products[i].category];

        for (let value of values) {
            //textContent: what the user types is shown as text, never run as HTML
            newRow.insertCell().textContent = value;
        }

        let update = document.createElement("button");
        let remove = document.createElement("button");
        update.className = "update";
        remove.className = "remove";
        update.id = `update${i}`;
        remove.id = `remove${i}`;
        update.textContent = "update";
        remove.textContent = "remove";
        update.onclick = () => startUpdate(i);
        remove.onclick = () => removeProduct(i);
        newRow.insertCell().append(update);
        newRow.insertCell().append(remove);
    }
}


create.onclick = () => {
    let product = readProduct();
    if (product === null) return;

    //empty count means create 1 product
    let howMany = count.value === "" ? 1 : Number(count.value);
    if (!Number.isInteger(howMany) || howMany < 1 || howMany > 1000) {
        alert("count must be a whole number from 1 to 1000");
        return;
    }

    for (let i = 0; i < howMany; i++) {
        products.push({ ...product });
    }
    saveProducts();
    clearInputs();
    tableRefresh();
};


//search functions
function setSearchMode(mode) {
    searchMode = mode;
    search.placeholder = `search by ${mode}`;
    search.focus();
    tableRefresh();
}

searchTitle.onclick = () => setSearchMode("title");
searchCategory.onclick = () => setSearchMode("category");
search.oninput = tableRefresh;


//delete all products
deleteAll.onclick = () => {
    products = [];
    saveProducts();
    if (updateIndex !== null) stopUpdate();
    tableRefresh();
};


tableRefresh();