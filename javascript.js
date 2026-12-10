/* ==========================================================================
   VIAJA SUR - JAVASCRIPT.JS
   1. Sistema de 3 Pestañas (Elegir Destino, Registrar Equipaje, Universitarios)
   2. Buscador de Destinos y Tarifas
   3. Registro de Equipaje por Peso
   4. Universitarios: Adjuntar Foto o Tomar Foto del Carnet con Vista Previa
   5. Monitor de Embarque para Público General
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // Fecha mínima de hoy en el buscador
    const travelDateInput = document.getElementById("travelDate");
    if (travelDateInput) {
        const today = new Date().toISOString().split("T")[0];
        travelDateInput.value = today;
        travelDateInput.min = today;
    }

    // ----------------------------------------------------------------------
    // 1. SISTEMA DE 3 PESTAÑAS & NAVIGATION SYSTEM
    // ----------------------------------------------------------------------
    const tabButtons = document.querySelectorAll(".tab-btn");
    const tabPanels = document.querySelectorAll(".tab-panel");

    function activateTab(targetPanelId) {
        tabButtons.forEach(btn => {
            const controls = btn.getAttribute("aria-controls");
            const isSelected = controls === targetPanelId;
            btn.classList.toggle("active", isSelected);
            btn.setAttribute("aria-selected", String(isSelected));
        });

        tabPanels.forEach(panel => {
            const isTarget = panel.id === targetPanelId;
            panel.classList.toggle("active", isTarget);
            if (isTarget) {
                panel.removeAttribute("hidden");
            } else {
                panel.setAttribute("hidden", "");
            }
        });
    }

    tabButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("aria-controls");
            activateTab(targetId);
        });
    });

    // Enlaces del menú superior y footer que abren directamente su pestaña
    document.querySelectorAll("[data-open-tab]").forEach(link => {
        link.addEventListener("click", () => {
            const targetTab = link.getAttribute("data-open-tab");
            activateTab(targetTab);
        });
    });

    // Menú móvil responsive
    const menuToggle = document.getElementById("menuToggle");
    const primaryNav = document.getElementById("primaryNav");

    if (menuToggle && primaryNav) {
        menuToggle.addEventListener("click", () => {
            const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
            menuToggle.setAttribute("aria-expanded", String(!isExpanded));
            primaryNav.classList.toggle("open");
        });

        primaryNav.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                primaryNav.classList.remove("open");
                menuToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    // ----------------------------------------------------------------------
    // 2. PESTAÑA 1: ELEGIR DESTINO (Searching System)
    // ----------------------------------------------------------------------
    const availableSchedules = [
        { code: "VS-102", origin: "Lima", destination: "Arequipa", time: "16:30", service: "Bus Cama 160° • Nocturno Directo", basePrice: 120 },
        { code: "VS-108", origin: "Lima", destination: "Arequipa", time: "20:00", service: "Semicama Ejecutivo • Wi-Fi", basePrice: 90 },
        { code: "VS-204", origin: "Lima", destination: "Cusco", time: "15:00", service: "Bus Cama Panorámico • Directo", basePrice: 140 },
        { code: "VS-301", origin: "Lima", destination: "Ica", time: "08:30", service: "Servicio Express • Aire Acondicionado", basePrice: 45 },
        { code: "VS-410", origin: "Arequipa", destination: "Cusco", time: "21:00", service: "Bus Cama Nocturno", basePrice: 80 },
        { code: "VS-512", origin: "Arequipa", destination: "Tacna", time: "10:15", service: "Semicama Directo", basePrice: 50 },
        { code: "VS-605", origin: "Cusco", destination: "Puno", time: "09:00", service: "Ejecutivo Diurno", basePrice: 55 }
    ];

    const routeSearchForm = document.getElementById("routeSearchForm");
    const searchResultsContainer = document.getElementById("searchResults");

    if (routeSearchForm) {
        routeSearchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const origin = document.getElementById("originSelect").value;
            const destination = document.getElementById("destinationSelect").value;
            const profile = document.getElementById("passengerProfile").value;
            const keyword = document.getElementById("keywordFilter").value.trim().toLowerCase();

            if (origin === destination) {
                searchResultsContainer.innerHTML = `
                    <div class="feedback-warning">
                        El terminal de origen y destino no pueden ser iguales. Selecciona ciudades distintas.
                    </div>`;
                return;
            }

            let matches = availableSchedules.filter(item =>
                item.origin === origin && item.destination === destination
            );

            if (matches.length === 0) {
                matches = [
                    { code: "VS-701", origin, destination, time: "09:30", service: "Semicama Ejecutivo • Wi-Fi", basePrice: 75 },
                    { code: "VS-709", origin, destination, time: "21:15", service: "Bus Cama 160° • Nocturno", basePrice: 105 }
                ];
            }

            if (keyword) {
                matches = matches.filter(item =>
                    item.service.toLowerCase().includes(keyword) ||
                    item.code.toLowerCase().includes(keyword) ||
                    item.time.includes(keyword)
                );
            }

            if (matches.length === 0) {
                searchResultsContainer.innerHTML = `
                    <div class="feedback-warning">
                        No encontramos horarios con el filtro "${keyword}". Intenta limpiar el campo opcional.
                    </div>`;
                return;
            }

            searchResultsContainer.innerHTML = matches.map(route => {
                let finalPrice = route.basePrice.toFixed(2);
                let badgeText = "Tarifa Estándar";

                if (profile === "universitario") {
                    finalPrice = (route.basePrice * 0.5).toFixed(2);
                    badgeText = "50% Dcto. Carnet Universitario";
                } else if (profile === "comerciante") {
                    badgeText = "Incluye 20 kg en bodega";
                } else if (profile === "preferencial") {
                    badgeText = "Asiento 1er Piso + Embarque VIP";
                }

                return `
                    <div class="route-result-item">
                        <div class="route-info">
                            <strong>${route.origin} → ${route.destination} (${route.time} hrs)</strong>
                            <span>Cód. ${route.code} • ${route.service}</span>
                        </div>
                        <div class="route-price">
                            <span class="price-val">S/ ${finalPrice}</span>
                            <span class="price-note">${badgeText}</span>
                        </div>
                    </div>
                `;
            }).join("");
        });
    }

    // ----------------------------------------------------------------------
    // 3. PESTAÑA 2: REGISTRAR EQUIPAJE POR PESO
    // ----------------------------------------------------------------------
    const luggageWeightInput = document.getElementById("luggageWeight");
    const excessWeightText = document.getElementById("excessWeightText");
    const estimatedCostText = document.getElementById("estimatedCostText");

    function calculateLuggageCost(weight) {
        const freeAllowance = 20;
        if (weight <= freeAllowance) {
            return { excess: 0, cost: 0 };
        }
        const excess = weight - freeAllowance;
        const ratePerKg = weight > 50 ? 1.50 : 1.80;
        return { excess, cost: excess * ratePerKg };
    }

    function updateWeightPreview() {
        const weight = parseFloat(luggageWeightInput.value) || 0;
        const { excess, cost } = calculateLuggageCost(weight);
        excessWeightText.textContent = `${excess} kg`;
        estimatedCostText.textContent = `S/ ${cost.toFixed(2)}`;
    }

    if (luggageWeightInput) {
        luggageWeightInput.addEventListener("input", updateWeightPreview);
        updateWeightPreview();
    }

    const luggageForm = document.getElementById("luggageForm");
    const luggageFeedback = document.getElementById("luggageFeedback");
    const registeredLuggageList = document.getElementById("registeredLuggageList");
    const luggageRecords = [];

    if (luggageForm) {
        luggageForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const merchantName = document.getElementById("merchantName").value.trim();
            const ticketOrDni = document.getElementById("ticketOrDni").value.trim().toUpperCase();
            const weight = parseFloat(document.getElementById("luggageWeight").value);
            const packages = parseInt(document.getElementById("packageCount").value, 10);
            const cargoSelect = document.getElementById("cargoType");
            const cargoLabel = cargoSelect.options[cargoSelect.selectedIndex].text;

            const { excess, cost } = calculateLuggageCost(weight);
            const trackingCode = `CARGA-${Math.floor(1000 + Math.random() * 9000)}`;

            luggageRecords.unshift({
                trackingCode,
                merchantName,
                ticketOrDni,
                weight,
                packages,
                cargoLabel,
                cost: cost.toFixed(2)
            });

            luggageFeedback.innerHTML = `
                <div class="feedback-success">
                    <strong>Pre-registro de Carga Confirmado (${trackingCode})</strong><br>
                    Titular: ${merchantName} (${ticketOrDni}) • ${packages} bulto(s) • Peso total: <strong>${weight} kg</strong><br>
                    Exceso facturable: ${excess} kg • Total estimado: <strong>S/ ${cost.toFixed(2)}</strong>
                </div>`;

            registeredLuggageList.innerHTML = luggageRecords.map(item => `
                <div class="luggage-item">
                    <strong>${item.trackingCode} — ${item.merchantName}</strong><br>
                    <span>Doc: ${item.ticketOrDni} | ${item.packages} bultos (${item.weight} kg) | ${item.cargoLabel}</span><br>
                    <strong>Total estimado: S/ ${item.cost}</strong>
                </div>
            `).join("");
        });
    }

    // ----------------------------------------------------------------------
    // 4. PESTAÑA 3: UNIVERSITARIOS (ÚNICAMENTE ADJUNTAR FOTO O TOMAR FOTO)
    // ----------------------------------------------------------------------
    const attachCarnetInput = document.getElementById("attachCarnetInput");
    const takeCarnetPhotoInput = document.getElementById("takeCarnetPhotoInput");
    const carnetPreviewWrapper = document.getElementById("carnetPreviewWrapper");
    const carnetPreviewImg = document.getElementById("carnetPreviewImg");
    const carnetFileName = document.getElementById("carnetFileName");
    const studentPhotoForm = document.getElementById("studentPhotoForm");
    const studentFeedback = document.getElementById("studentFeedback");

    let selectedCarnetFile = null;

    function handlePhotoSelection(file, sourceLabel) {
        if (!file) return;
        selectedCarnetFile = file;
        const reader = new FileReader();
        reader.onload = (event) => {
            carnetPreviewImg.src = event.target.result;
            carnetFileName.textContent = `${sourceLabel}: ${file.name}`;
            carnetPreviewWrapper.removeAttribute("hidden");
            studentFeedback.innerHTML = "";
        };
        reader.readAsDataURL(file);
    }

    if (attachCarnetInput) {
        attachCarnetInput.addEventListener("change", (e) => {
            if (e.target.files && e.target.files[0]) {
                takeCarnetPhotoInput.value = "";
                handlePhotoSelection(e.target.files[0], "Foto adjuntada");
            }
        });
    }

    if (takeCarnetPhotoInput) {
        takeCarnetPhotoInput.addEventListener("change", (e) => {
            if (e.target.files && e.target.files[0]) {
                attachCarnetInput.value = "";
                handlePhotoSelection(e.target.files[0], "Foto tomada");
            }
        });
    }

    if (studentPhotoForm) {
        studentPhotoForm.addEventListener("submit", (e) => {
            e.preventDefault();
            if (!selectedCarnetFile) {
                studentFeedback.innerHTML = `
                    <div class="feedback-warning">
                        Por favor selecciona <strong>Adjuntar Foto</strong> o <strong>Tomar Foto</strong> de tu carnet universitario antes de enviar.
                    </div>`;
                return;
            }

            studentFeedback.innerHTML = `
                <div class="feedback-success">
                    <strong>¡Foto del Carnet Universitario recibida correctamente!</strong><br>
                    Archivo enviado: <strong>${selectedCarnetFile.name}</strong>.<br>
                    Tu descuento universitario del 50% ha quedado registrado sin necesidad de ir a boletería.
                </div>`;
        });
    }

    // ----------------------------------------------------------------------
    // 5. MONITOR DE EMBARQUE PARA PÚBLICO GENERAL
    // ----------------------------------------------------------------------
    const boardingDepartures = [
        { code: "VS-102", route: "Lima → Arequipa", time: "16:30", checkIn: "15:45 hrs", gate: "Andén 04", status: "Embarque Preferencial", badgeClass: "status-preferential" },
        { code: "VS-204", route: "Lima → Cusco", time: "15:00", checkIn: "14:15 hrs", gate: "Andén 02", status: "Abordando Ahora", badgeClass: "status-boarding" },
        { code: "VS-301", route: "Lima → Ica", time: "17:15", checkIn: "16:30 hrs", gate: "Andén 07", status: "A Tiempo", badgeClass: "status-ontime" },
        { code: "VS-410", route: "Arequipa → Cusco", time: "21:00", checkIn: "20:15 hrs", gate: "Puerta B-1", status: "A Tiempo", badgeClass: "status-ontime" },
        { code: "VS-512", route: "Arequipa → Tacna", time: "18:00", checkIn: "17:15 hrs", gate: "Puerta A-3", status: "Embarque Preferencial", badgeClass: "status-preferential" },
        { code: "VS-605", route: "Cusco → Puno", time: "19:30", checkIn: "18:45 hrs", gate: "Andén 05", status: "A Tiempo", badgeClass: "status-ontime" }
    ];

    const boardingTableBody = document.getElementById("boardingTableBody");
    const boardingSearchInput = document.getElementById("boardingSearchInput");

    function renderBoardingTable(filterText = "") {
        if (!boardingTableBody) return;
        const term = filterText.trim().toLowerCase();

        const filtered = boardingDepartures.filter(dep =>
            dep.code.toLowerCase().includes(term) ||
            dep.route.toLowerCase().includes(term) ||
            dep.gate.toLowerCase().includes(term) ||
            dep.status.toLowerCase().includes(term)
        );

        if (filtered.length === 0) {
            boardingTableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align:center; padding:1.25rem; color:#5D4B46;">
                        No se encontraron salidas que coincidan con "${filterText}".
                    </td>
                </tr>`;
            return;
        }

        boardingTableBody.innerHTML = filtered.map(dep => `
            <tr>
                <td><strong>${dep.code}</strong></td>
                <td>${dep.route}</td>
                <td><strong>${dep.time}</strong></td>
                <td>${dep.checkIn}</td>
                <td>${dep.gate}</td>
                <td><span class="status-badge ${dep.badgeClass}">${dep.status}</span></td>
            </tr>
        `).join("");
    }

    if (boardingSearchInput) {
        boardingSearchInput.addEventListener("input", (e) => {
            renderBoardingTable(e.target.value);
        });
    }

    renderBoardingTable();
});
