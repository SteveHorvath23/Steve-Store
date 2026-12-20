const KATEGORIAK = {
  noi: ["Női kabát", "Női nadrág"],
  ferfi: ["Férfi blézer", "Férfi pulóver"]
};

function mutatKategoriat(kategoria) {
  const lista = document.getElementById("kategoria-lista");
  const gombok = document.querySelectorAll(".steve-kategoriak button");
  if (!lista || !KATEGORIAK[kategoria]) return;

  gombok.forEach((b) => b.classList.toggle("aktiv", b.dataset.kategoria === kategoria));
  lista.innerHTML = KATEGORIAK[kategoria].map((nev) => `<p>${nev}</p>`).join("");
}

document.querySelectorAll(".steve-kategoriak button").forEach((b) => {
  b.addEventListener("click", () => mutatKategoriat(b.dataset.kategoria));
});

mutatKategoriat("noi");
