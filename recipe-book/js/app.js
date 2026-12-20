(() => {
  const spread = document.querySelector("#spread");
  const zoomValue = document.querySelector("#zoomValue");
  const photoUpload = document.querySelector("#photoUpload");
  const recipePhoto = document.querySelector("#recipePhoto");
  const photoPlaceholder = document.querySelector("#photoPlaceholder");
  let zoom = 1;

  function setZoom(next) {
    zoom = Math.min(1.35, Math.max(0.55, next));
    spread.style.setProperty("--preview-scale", zoom);
    zoomValue.textContent = Math.round(zoom * 100) + "%";
    const viewport = document.querySelector(".spread-viewport");
    viewport.style.minHeight = (210 * zoom + 30) + "mm";
  }

  document.querySelector("#zoomIn").addEventListener("click", () => setZoom(zoom + 0.1));
  document.querySelector("#zoomOut").addEventListener("click", () => setZoom(zoom - 0.1));
  document.querySelector("#printButton").addEventListener("click", () => window.print());

  photoUpload.addEventListener("change", event => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Selecciona un archivo de imagen.");
      return;
    }
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      recipePhoto.src = reader.result;
      recipePhoto.hidden = false;
      photoPlaceholder.hidden = true;
    });
    reader.readAsDataURL(file);
  });

  setZoom(1);
})();