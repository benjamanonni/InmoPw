
function moverseMiniImagenes() {
    //el punto es para seleccionar la clase sino selecionaria el elemento
    const imagenPrincipal = document.querySelector(".property-imagen-principal img");
    const botones = document.querySelectorAll(".property-detail__thumbnails button");

    for (let c = 0; c < botones.length; c++) {
        botones[c].addEventListener("click", function () {
            botones[c].setAttribute("aria-pressed", "false");
            const miniatura = botones[c].querySelector("img");
            //actualizamos miniatura
            imagenPrincipal.src = miniatura.src;
            imagenPrincipal.alt = miniatura.alt;
            for (let i = 0; i < botones.length; i++) {
                botones[i].setAttribute("aria-pressed", "false");
            }
              // Activar únicamente el botón presionado
        botones[c].setAttribute("aria-pressed", "true");

        });
    }
}
moverseMiniImagenes();