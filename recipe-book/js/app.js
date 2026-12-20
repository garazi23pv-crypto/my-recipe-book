(() => {
  const spread = document.querySelector("#spread");
  const zoomValue = document.querySelector("#zoomValue");
  const photoUpload = document.querySelector("#photoUpload");
  const recipePhoto = document.querySelector("#recipePhoto");
  const photoPlaceholder = document.querySelector("#photoPlaceholder");
  const recipePage = document.querySelector(".page-recipe");
  const categoryCover = document.querySelector("#categoryCover");
  const recipeViewButton = document.querySelector("#recipeViewButton");
  const coverViewButton = document.querySelector("#coverViewButton");
  const categorySelect = document.querySelector("#categorySelect");
  const coverTextButton = document.querySelector("#coverTextButton");
  const coverBlankButton = document.querySelector("#coverBlankButton");
  const cricutExportButton = document.querySelector("#cricutExportButton");
  const cutOutlineButton = document.querySelector("#cutOutlineButton");
  const manualPdfButton = document.querySelector("#manualPdfButton");
  const manualSheet = document.querySelector("#manualSheet");
  const manualPage = document.querySelector("#manualPage");
  const manualArtwork = document.querySelector("#manualArtwork");
  const manualTitle = document.querySelector("#manualTitle");
  const manualTabLabel = document.querySelector("#manualTabLabel");
  const coverTitle = document.querySelector("#coverTitle");
  const categoryArtwork = document.querySelector("#categoryArtwork");
  const categoryTab = document.querySelector("#categoryTab");
  const categoryTabLabel = document.querySelector("#categoryTabLabel");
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

  function showCover(show) {
    recipePage.hidden = show;
    categoryCover.hidden = !show;
    categorySelect.hidden = !show;
    coverTextButton.hidden = !show;
    coverBlankButton.hidden = !show;
    cricutExportButton.hidden = !show;
    cutOutlineButton.hidden = !show;
    manualPdfButton.hidden = !show;
    recipeViewButton.classList.toggle("active", !show);
    coverViewButton.classList.toggle("active", show);
    document.body.classList.toggle("show-cover", show);
  }

  recipeViewButton.addEventListener("click", () => showCover(false));
  coverViewButton.addEventListener("click", () => showCover(true));
  coverTextButton.addEventListener("click", () => {
    categoryCover.classList.remove("blank-cover");
    manualPage.classList.remove("blank-cover");
    coverTextButton.classList.add("active");
    coverBlankButton.classList.remove("active");
  });
  coverBlankButton.addEventListener("click", () => {
    categoryCover.classList.add("blank-cover");
    manualPage.classList.add("blank-cover");
    coverBlankButton.classList.add("active");
    coverTextButton.classList.remove("active");
  });
  const categoryImages = {
    "Desayunos, almuerzos y meriendas": "css/images/category-cover-desayunos.png",
    "Entrantes y aperitivos": "css/images/category-cover-entrantes.png",
    "Sopas, cremas y caldos": "css/images/category-cover-sopas.png",
    "Ensaladas y verduras": "css/images/category-cover-ensaladas.png",
    "Arroces, pastas y legumbres": "css/images/category-cover-arroces.png",
    "Carnes y aves": "css/images/category-cover-carnes.png",
    "Pescados y mariscos": "css/images/category-cover-pescados.png",
    "Guarniciones": "css/images/category-cover-guarniciones.png",
    "Postres y repostería": "css/images/category-cover-pattern.png",
    "Bebidas": "css/images/category-cover-bebidas.png",
    "Básicos, masas y salsas": "css/images/category-cover-basicos.png"
  };
  const categoryOrder = Object.keys(categoryImages);
  const categoryTabLabels = {
    "Desayunos, almuerzos y meriendas": "DESAYUNOS",
    "Entrantes y aperitivos": "ENTRANTES",
    "Sopas, cremas y caldos": "SOPAS",
    "Ensaladas y verduras": "ENSALADAS",
    "Arroces, pastas y legumbres": "ARROCES",
    "Carnes y aves": "CARNES",
    "Pescados y mariscos": "PESCADOS",
    "Guarniciones": "GUARNICIONES",
    "Postres y repostería": "POSTRES",
    "Bebidas": "BEBIDAS",
    "Básicos, masas y salsas": "BÁSICOS"
  };
  function updateCategoryTab(category) {
    const index = categoryOrder.indexOf(category);
    categoryTabLabel.textContent = categoryTabLabels[category];
    categoryTab.style.top = `${10 + (index % 4) * 50}mm`;
  }

  function drawImageCover(context, image, x, y, width, height) {
    const sourceRatio = image.naturalWidth / image.naturalHeight;
    const targetRatio = width / height;
    let sx = 0;
    let sy = 0;
    let sw = image.naturalWidth;
    let sh = image.naturalHeight;

    if (sourceRatio > targetRatio) {
      sw = image.naturalHeight * targetRatio;
      sx = (image.naturalWidth - sw) / 2;
    } else {
      sh = image.naturalWidth / targetRatio;
      sy = (image.naturalHeight - sh) / 2;
    }
    context.drawImage(image, sx, sy, sw, sh, x, y, width, height);
  }

  function wrapCanvasText(context, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let line = "";
    words.forEach(word => {
      const candidate = line ? `${line} ${word}` : word;
      if (line && context.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  async function exportCricutPng() {
    await Promise.all([categoryArtwork.decode(), document.fonts.ready]);
    // Cricut imports PNGs at a larger default scale; calibrate the raster so
    // the A5 body plus 20 mm tab opens at 168 x 210 mm in Design Space.
    const exportDpi = 262.5;
    const pixelsPerMm = exportDpi / 25.4;
    const pageWidth = Math.round(148 * pixelsPerMm);
    const pageHeight = Math.round(210 * pixelsPerMm);
    const tabWidth = Math.round(20 * pixelsPerMm);
    const tabHeight = Math.round(36 * pixelsPerMm);
    const tabTop = Math.round((10 + (categoryOrder.indexOf(categorySelect.value) % 4) * 50) * pixelsPerMm);
    const canvas = document.createElement("canvas");
    canvas.width = pageWidth + tabWidth;
    canvas.height = pageHeight;
    const context = canvas.getContext("2d");

    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(pageWidth, 0);
    context.lineTo(pageWidth, tabTop);
    context.lineTo(pageWidth + tabWidth, tabTop);
    context.lineTo(pageWidth + tabWidth, tabTop + tabHeight);
    context.lineTo(pageWidth, tabTop + tabHeight);
    context.lineTo(pageWidth, pageHeight);
    context.lineTo(0, pageHeight);
    context.closePath();
    context.fillStyle = "#fff";
    context.fill();

    context.save();
    context.beginPath();
    context.rect(0, 0, pageWidth, pageHeight);
    context.clip();
    context.filter = "grayscale(1) contrast(1.25)";
    context.globalCompositeOperation = "multiply";
    drawImageCover(
      context,
      categoryArtwork,
      -2 * pixelsPerMm,
      -2 * pixelsPerMm,
      pageWidth + 4 * pixelsPerMm,
      pageHeight + 4 * pixelsPerMm
    );
    context.restore();

    if (!categoryCover.classList.contains("blank-cover")) {
      const panelWidth = 110 * pixelsPerMm;
      const panelHeight = 76 * pixelsPerMm;
      const panelX = (pageWidth - panelWidth) / 2;
      const panelY = (pageHeight - panelHeight) / 2;
      context.fillStyle = "rgba(255,255,255,.94)";
      context.fillRect(panelX, panelY, panelWidth, panelHeight);
      context.strokeStyle = "#d5d0ce";
      context.lineWidth = .2 * pixelsPerMm;
      context.strokeRect(panelX, panelY, panelWidth, panelHeight);

      const titleFontSize = 23 / 72 * exportDpi;
      context.font = `500 ${titleFontSize}px "Bodoni Moda", Georgia, serif`;
      context.fillStyle = "#252525";
      context.textAlign = "center";
      context.textBaseline = "middle";
      const titleLines = wrapCanvasText(context, categorySelect.value, 94 * pixelsPerMm);
      const lineHeight = titleFontSize * 1.18;
      const titleCenterY = panelY + panelHeight / 2;
      titleLines.forEach((line, index) => {
        const offset = (index - (titleLines.length - 1) / 2) * lineHeight;
        context.fillText(line, pageWidth / 2, titleCenterY + offset);
      });

      context.strokeStyle = "#8b7474";
      context.lineWidth = .18 * pixelsPerMm;
      [panelY + 20 * pixelsPerMm, panelY + 56 * pixelsPerMm].forEach(y => {
        context.beginPath();
        context.moveTo(pageWidth / 2 - 12 * pixelsPerMm, y);
        context.lineTo(pageWidth / 2 + 12 * pixelsPerMm, y);
        context.stroke();
      });
    }

    context.save();
    context.translate(pageWidth + tabWidth / 2, tabTop + tabHeight / 2);
    context.rotate(-Math.PI / 2);
    context.font = `600 ${7 / 72 * exportDpi}px "DM Sans", Arial, sans-serif`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#333";
    context.fillText(categoryTabLabel.textContent, 0, 0, tabHeight - 8 * pixelsPerMm);
    context.restore();

    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("No se pudo crear el archivo PNG.");
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const fileName = categorySelect.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    link.href = url;
    link.download = `portada-${fileName}-168x210mm-cricut.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCutOutlineSvg() {
    const index = categoryOrder.indexOf(categorySelect.value);
    const tabTop = 10 + (index % 4) * 50;
    const tabBottom = tabTop + 36;
    const path = `M 0 0 H 148 V ${tabTop} H 168 V ${tabBottom} H 148 V 210 H 0 Z`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="168mm" height="210mm" viewBox="0 0 168 210"><path d="${path}" fill="none" stroke="#000000" stroke-width="0.2"/></svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const fileName = categorySelect.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    link.href = url;
    link.download = `contorno-${fileName}-168x210mm.svg`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  cricutExportButton.addEventListener("click", async () => {
    cricutExportButton.disabled = true;
    try {
      await exportCricutPng();
    } catch (error) {
      alert("No se pudo generar el archivo para Cricut. Inténtalo otra vez.");
    } finally {
      cricutExportButton.disabled = false;
    }
  });
  cutOutlineButton.addEventListener("click", exportCutOutlineSvg);

  categoryArtwork.src = categoryImages[categorySelect.value];
  manualArtwork.src = categoryImages[categorySelect.value];
  updateCategoryTab(categorySelect.value);
  manualTitle.textContent = categorySelect.value;
  manualTabLabel.textContent = categoryTabLabels[categorySelect.value];
  categorySelect.addEventListener("change", () => {
    categoryCover.dataset.category = categorySelect.value;
    coverTitle.textContent = categorySelect.value;
    categoryArtwork.src = categoryImages[categorySelect.value];
    manualArtwork.src = categoryImages[categorySelect.value];
    updateCategoryTab(categorySelect.value);
    manualTitle.textContent = categorySelect.value;
    manualTabLabel.textContent = categoryTabLabels[categorySelect.value];
  });

  manualPdfButton.addEventListener("click", async () => {
    await Promise.all([manualArtwork.decode(), document.fonts.ready]);
    const previousTitle = document.title;
    const fileName = categorySelect.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    document.title = `portada-${fileName}-A4-guillotina`;
    manualSheet.hidden = false;
    document.body.classList.add("manual-print");
    window.addEventListener("afterprint", () => {
      manualSheet.hidden = true;
      document.body.classList.remove("manual-print");
      document.title = previousTitle;
    }, { once: true });
    window.print();
  });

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
