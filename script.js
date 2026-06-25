let db;
let request = indexedDB.open("budgetDB",1)
request.onupgradeneeded = function(e){
    db = e.target.result;
    db.createObjectStore("transactions", {keyPath: "id", autoIncrement:true})
}

request.onsuccess = function(e){
    db = e.target.result;
    console.log("Database opened successfully");
    displayData()
}


// HANDLE ADD TRANSACTION BUTTON
function addTransaction(){
    let desc = document.querySelector("#desc").value
    let message = document.querySelector(".message")
    let amount = parseFloat(document.querySelector("#amount").value)
    let type = document.querySelector("#type").value
    let date = new Date().toLocaleDateString();

    if(desc == "" || amount == ""){
        message.textContent = "Enter all fields"
        message.classList = "message error"
        setTimeout(()=> {message.textContent = ""},3000)
    }else{
        let transaction = db.transaction(["transactions"], "readwrite");
        let store = transaction.objectStore("transactions")

        store.add({date,desc,amount,type})
        transaction.oncomplete = function(){
            displayData()
            message.textContent = "Transaction added successfully"
            message.classList = "message success"
            document.getElementById("desc").value = ""
            document.getElementById("amount").value = ""
            setTimeout(()=> {message.textContent = ""},3000)
        }
    }
}

function displayData(){
    let income = 0;
    let expense = 0;
    let hasData = false;

    let tableBody = document.getElementById("tableBody")
    tableBody.innerHTML = ""

    let transaction = db.transaction(["transactions"], "readwrite");
    let store = transaction.objectStore("transactions")

    store.openCursor().onsuccess = function(e){
        let cursor = e.target.result;
        
        if(cursor){
            hasData = true
            let data = cursor.value; 
            let row = `
                <tr>
                    <td>${data.date}</td>
                    <td>${data.desc}</td>
                    <td>${data.type}</td>
                    <td>${data.amount}</td>
                    <td>
                        <button class="delete" onclick="deleteData(${data.id})">Delete</button>
                    </td>
                </tr>
            `

            tableBody.innerHTML += row;
            if(data.type == "Income"){
                income+=data.amount
            }else{
                expense+=data.amount
            }
            cursor.continue()
        }else{
            if(!hasData){
                tableBody.innerHTML = "<tr>No data to display</tr>"
            }
            document.getElementById("income").innerText = "$"+income
            document.getElementById("expense").innerText = "$"+expense
            document.getElementById("balance").innerText = "$"+(income - expense)
        }
    }

}

function deleteData(id){
    if(confirm("Will you like to delete the data?")){
        let transaction = db.transaction(["transactions"], "readwrite");
        let store = transaction.objectStore("transactions")
        store.delete(id)

        transaction.oncomplete = function(){
            displayData()
        }
    }
}