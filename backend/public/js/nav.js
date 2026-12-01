const boton = document.querySelector(".header__toggle");
const menu = document.getElementById("menu-principal");

function actualizarMenu(abierto) {
  menu.classList.toggle("header__nav--abierto", abierto);
  boton.setAttribute("aria-expanded", String(abierto));
  boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  boton.textContent = abierto ? "✕" : "☰";
}

if (boton && menu) {
  boton.addEventListener("click", () => {
    const estaAbierto = boton.getAttribute("aria-expanded") === "true";
    actualizarMenu(!estaAbierto);
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && boton.getAttribute("aria-expanded") === "true") {
      actualizarMenu(false);
      boton.focus();
    }
  });
}
