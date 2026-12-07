/* ==========================================================================
   CONECTA EMPLEO - LÓGICA DE INTERACCIÓN, CONTROL HUMANO-IA Y ACCESIBILIDAD
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const htmlRoot = document.documentElement;
  const liveAnnouncer = document.getElementById("live-announcer");
  const toastEl = document.getElementById("toast-feedback");

  let voiceEnabled = false;
  let toastTimeout = null;

  /**
   * Anuncia mensajes en región ARIA live y mediante Web Speech API si Voz está activa.
   */
  function notifyUser(message, speak = true) {
    liveAnnouncer.textContent = "";
    setTimeout(() => {
      liveAnnouncer.textContent = message;
    }, 40);

    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.hidden = true;
    }, 3400);

    if (voiceEnabled && speak && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = "es-PE";
      window.speechSynthesis.speak(utterance);
    }
  }

  /* ========================================================================
     1. BARRA TRANSVERSAL DE ACCESIBILIDAD (A+ Texto, Contraste, Voz)
     ======================================================================== */
  const btnTextSize = document.getElementById("btn-text-size");
  const btnContrast = document.getElementById("btn-contrast");
  const btnVoice = document.getElementById("btn-voice");

  btnTextSize.addEventListener("click", () => {
    const isLarge = htmlRoot.classList.toggle("text-large");
    btnTextSize.setAttribute("aria-pressed", String(isLarge));
    notifyUser(isLarge ? "Tamaño de texto ampliado activado" : "Tamaño de texto estándar restaurado");
  });

  btnContrast.addEventListener("click", () => {
    const isHigh = htmlRoot.classList.toggle("high-contrast");
    btnContrast.setAttribute("aria-pressed", String(isHigh));
    notifyUser(isHigh ? "Modo de alto contraste activado" : "Contraste estándar restaurado");
  });

  btnVoice.addEventListener("click", () => {
    voiceEnabled = !voiceEnabled;
    btnVoice.setAttribute("aria-pressed", String(voiceEnabled));
    if (voiceEnabled) {
      notifyUser("Lectura por voz activada. Se anunciarán las acciones en pantalla.");
    } else {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      notifyUser("Lectura por voz desactivada", false);
    }
  });

  /* ========================================================================
     2. NAVEGACIÓN ENTRE LOS 3 SEGMENTOS (Menú desplegable + Pills P1/P2/P3)
     ======================================================================== */
  const btnSegmentMenu = document.getElementById("btn-segment-menu");
  const segmentDropdown = document.getElementById("segment-dropdown");
  const segmentOptions = document.querySelectorAll(".segment-option");
  const pillSwitches = document.querySelectorAll(".pill-switch");
  const currentSegmentLabel = document.getElementById("current-segment-label");

  const segmentTitles = {
    "screen-1": "Vista: Estudiantes y recién egresados",
    "screen-2": "Vista: Profesionales con experiencia",
    "screen-3": "Vista: Empresas y reclutadores"
  };

  function switchSegment(targetId) {
    // Mostrar/ocultar pantallas
    document.querySelectorAll(".screen-view").forEach((section) => {
      section.hidden = section.id !== targetId;
      section.classList.toggle("active", section.id === targetId);
    });

    // Mostrar/ocultar barra inferior correspondiente al segmento
    document.querySelectorAll(".bottom-nav").forEach((nav) => {
      nav.hidden = nav.id !== `nav-${targetId}`;
    });

    // Actualizar estados activos en menú y pills
    segmentOptions.forEach((opt) => {
      opt.classList.toggle("active", opt.dataset.target === targetId);
    });
    pillSwitches.forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.target === targetId);
    });

    currentSegmentLabel.textContent = segmentTitles[targetId];
    segmentDropdown.hidden = true;
    btnSegmentMenu.setAttribute("aria-expanded", "false");
    notifyUser(`Cambiaste a ${segmentTitles[targetId]}`);
  }

  btnSegmentMenu.addEventListener("click", () => {
    const expanded = btnSegmentMenu.getAttribute("aria-expanded") === "true";
    btnSegmentMenu.setAttribute("aria-expanded", String(!expanded));
    segmentDropdown.hidden = expanded;
  });

  segmentOptions.forEach((opt) => {
    opt.addEventListener("click", () => switchSegment(opt.dataset.target));
  });

  pillSwitches.forEach((pill) => {
    pill.addEventListener("click", () => switchSegment(pill.dataset.target));
  });

  // Cerrar menú desplegable con Escape o clic fuera
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !segmentDropdown.hidden) {
      segmentDropdown.hidden = true;
      btnSegmentMenu.setAttribute("aria-expanded", "false");
      btnSegmentMenu.focus();
    }
  });

  /* ========================================================================
     3. PANTALLA 1: ESTUDIANTES Y RECIÉN EGRESADOS
     ======================================================================== */
  // Chips interactivos
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const pressed = chip.getAttribute("aria-pressed") === "true";
      chip.setAttribute("aria-pressed", String(!pressed));
      notifyUser(`Filtro ${chip.dataset.filter} ${!pressed ? "activado" : "desactivado"}`);
    });
  });

  // Control Humano-IA: Editar criterio y Descartar sugerencia
  const btnEditAiS1 = document.getElementById("btn-edit-ai-s1");
  const aiEditorS1 = document.getElementById("ai-editor-s1");
  const selectCriterioS1 = document.getElementById("select-criterio-s1");
  const btnApplyAiS1 = document.getElementById("btn-apply-ai-s1");
  const aiReasonText = document.getElementById("ai-reason-text");

  btnEditAiS1.addEventListener("click", () => {
    aiEditorS1.hidden = !aiEditorS1.hidden;
  });

  btnApplyAiS1.addEventListener("click", () => {
    aiReasonText.textContent = selectCriterioS1.value;
    aiEditorS1.hidden = true;
    notifyUser("Criterio de recomendación IA actualizado");
  });

  const aiCardS1 = document.getElementById("ai-card-s1");
  const aiDiscardedMsg = document.getElementById("ai-discarded-msg");
  const btnDiscardAiS1 = document.getElementById("btn-discard-ai-s1");
  const btnRestoreAiS1 = document.getElementById("btn-restore-ai-s1");

  btnDiscardAiS1.addEventListener("click", () => {
    aiCardS1.hidden = true;
    aiDiscardedMsg.hidden = false;
    notifyUser("Recomendación IA descartada");
  });

  btnRestoreAiS1.addEventListener("click", () => {
    aiDiscardedMsg.hidden = true;
    aiCardS1.hidden = false;
    notifyUser("Nueva sugerencia IA cargada");
  });

  // Guardar convocatoria y actualizar contador (3) -> (4)
  const btnSaveS1 = document.getElementById("btn-save-s1");
  const savedCounterLabel = document.getElementById("saved-counter-label");
  let savedCount = 3;

  btnSaveS1.addEventListener("click", () => {
    const isSaved = btnSaveS1.getAttribute("aria-pressed") === "true";
    btnSaveS1.setAttribute("aria-pressed", String(!isSaved));
    savedCount = !isSaved ? savedCount + 1 : savedCount - 1;
    btnSaveS1.textContent = !isSaved ? "🔖 Guardado" : "🔖 Guardar";
    savedCounterLabel.textContent = `(${savedCount})`;
    notifyUser(!isSaved ? "Oferta guardada con alerta de vencimiento" : "Oferta eliminada de guardados");
  });

  // Postulación en 1 clic con prevención de doble envío y visibilidad del estado
  const btnApplyS1 = document.getElementById("btn-apply-s1");
  const lastAppText = document.getElementById("last-app-text");

  btnApplyS1.addEventListener("click", () => {
    btnApplyS1.disabled = true;
    btnApplyS1.textContent = "✓ POSTULACIÓN REGISTRADA";
    lastAppText.innerHTML =
      '<span class="check-icon" aria-hidden="true">☑</span> CV enviado a Empresa Palermo <strong>(Recibido)</strong>';
    notifyUser("Postulación enviada con éxito a Empresa Palermo. Envío duplicado bloqueado.");
  });

  /* ========================================================================
     4. PANTALLA 2: PROFESIONALES CON EXPERIENCIA
     ======================================================================== */
  const btnApplyS2A = document.getElementById("btn-apply-s2-a");
  btnApplyS2A.addEventListener("click", () => {
    btnApplyS2A.disabled = true;
    btnApplyS2A.textContent = "✓ Postulación rápida enviada";
    notifyUser("Postulación rápida completada para Líder de proyectos TI");
  });

  const chkShareCv = document.getElementById("chk-share-cv");
  const chkHideSalary = document.getElementById("chk-hide-salary");

  chkShareCv.addEventListener("change", () => {
    notifyUser(
      chkShareCv.checked
        ? "Permiso activado: Compartir CV y experiencia"
        : "Permiso revocado: CV oculto para reclutadores"
    );
  });

  chkHideSalary.addEventListener("change", () => {
    notifyUser(
      chkHideSalary.checked
        ? "Privacidad activada: Dirección y expectativa salarial ocultas"
        : "Dirección y salario visibles en perfil"
    );
  });

  /* ========================================================================
     5. PANTALLA 3: EMPRESAS Y RECLUTADORES
     ======================================================================== */
  const btnClearLanguage = document.getElementById("btn-clear-language");
  const jargonTranslatedBox = document.getElementById("jargon-translated-box");

  btnClearLanguage.addEventListener("click", () => {
    const isApplied = !jargonTranslatedBox.hidden;
    jargonTranslatedBox.hidden = isApplied;
    btnClearLanguage.textContent = isApplied
      ? "Aplicar lenguaje claro"
      : "✓ Lenguaje claro aplicado (Revertir)";
    notifyUser(
      isApplied
        ? "Traducción de tecnicismos revertida"
        : "Lenguaje claro aplicado a la vacante"
    );
  });

  const chkMandatoryOnly = document.getElementById("chk-mandatory-only");
  const candidateSkillsDetail = document.getElementById("candidate-skills-detail");

  chkMandatoryOnly.addEventListener("change", () => {
    candidateSkillsDetail.textContent = chkMandatoryOnly.checked
      ? "Cumple: HTML5, CSS3, JavaScript, Git (Requisitos indispensables)"
      : "Cumple: HTML5, CSS3, JS, Git + Deseables: Figma, Scrum";
    notifyUser(
      chkMandatoryOnly.checked
        ? "Mostrando solo requisitos indispensables"
        : "Mostrando todos los requisitos y habilidades deseables"
    );
  });

  const btnSendFeedback = document.getElementById("btn-send-feedback");
  btnSendFeedback.addEventListener("click", () => {
    btnSendFeedback.disabled = true;
    btnSendFeedback.textContent = "✓ Feedback notificado a Ana M.";
    notifyUser("Actualización de estado enviada a la candidata Ana M.");
  });

  /* ========================================================================
     6. RETROALIMENTACIÓN EN BARRAS DE NAVEGACIÓN INFERIORES
     ======================================================================== */
  document.querySelectorAll(".bottom-nav").forEach((nav) => {
    const items = nav.querySelectorAll(".nav-item");
    items.forEach((item) => {
      item.addEventListener("click", () => {
        items.forEach((i) => {
          i.classList.remove("active");
          i.removeAttribute("aria-current");
        });
        item.classList.add("active");
        item.setAttribute("aria-current", "page");
        notifyUser(`Sección activa: ${item.dataset.nav}`);
      });
    });
  });
});