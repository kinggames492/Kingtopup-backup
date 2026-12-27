const res = await fetch("https://kingtopup-backend.onrender.com/api/topup", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    uid: uidInput.value,
    pack: packInput.value,
    trxId: trxInput.value
  })
});
const data = await res.json();
console.log(data);
