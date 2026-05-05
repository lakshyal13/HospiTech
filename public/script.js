// ===============================
const API = "/api";

// ===============================
// PAGE SWITCH (matches your HTML IDs)
function setPage(page) {
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  const el = document.getElementById(`page-${page}`);
  if (el) el.classList.add("active");
}

// ===============================
function setSidebarActive(el) {
  document.querySelectorAll(".sidebar-item").forEach(i => i.classList.remove("active"));
  el.classList.add("active");
}

// ===============================
function setView(type, btn) {
  document.getElementById("table-view").style.display = type === "table" ? "block" : "none";
  document.getElementById("grid-view").style.display = type === "grid" ? "block" : "none";

  document.querySelectorAll(".vt-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}

// ===============================
function refreshList() {
  loadPatients();
}

// ===============================
function clearVitalsForm() {
  document.getElementById("v-bp").value = "";
  document.getElementById("v-o2").value = "";
  document.getElementById("v-sugar").value = "";
  document.getElementById("v-hr").value = "";
  document.getElementById("v-notes").value = "";
}

// ===============================
function clearPatientForm() {
  document.getElementById("np-name").value = "";
  document.getElementById("np-age").value = "";
  document.getElementById("np-gender").value = "";
  document.getElementById("np-contact").value = "";
  document.getElementById("np-blood").value = "";
  document.getElementById("np-ward").value = "";
  document.getElementById("np-diagnosis").value = "";
}

// ===============================
// LOAD ON START
document.addEventListener("DOMContentLoaded", loadPatients);

// ===============================
// ADD PATIENT
async function addPatient() {
  const data = {
    name: document.getElementById("np-name").value,
    age: document.getElementById("np-age").value,
    gender: document.getElementById("np-gender").value,
    contact: document.getElementById("np-contact").value,
    bloodGroup: document.getElementById("np-blood").value,
    ward: document.getElementById("np-ward").value,
    diagnosis: document.getElementById("np-diagnosis").value,
  };

  await fetch(`${API}/patients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  document.getElementById("patient-success").style.display = "block";
  setTimeout(() => {
    document.getElementById("patient-success").style.display = "none";
  }, 2000);

  clearPatientForm();
  loadPatients();
}

// ===============================
// LOAD PATIENTS (FIXED FOR YOUR DESIGN)
async function loadPatients() {
  const res = await fetch(`${API}/patients`);
  const patients = await res.json();

  document.getElementById("sb-count").innerText = patients.length;

  const tbody = document.getElementById("patient-tbody");
  const grid = document.getElementById("patient-grid-container");
  const select = document.getElementById("vitals-patient-select");

  if (tbody) tbody.innerHTML = "";
  if (grid) grid.innerHTML = "";
  if (select) select.innerHTML = `<option value="">— Select Patient —</option>`;

  let critical = 0;
  let stable = 0;

  for (let p of patients) {
    const vres = await fetch(`${API}/vitals/${p._id}`);
    const vitals = await vres.json();
    const latest = vitals[0];

    let status = "Stable";

    if (latest) {
      if (latest.o2 < 90 || latest.hr > 120 || latest.sugar > 250) {
        status = "Critical";
        critical++;
      } else {
        stable++;
      }
    }

    // TABLE (your design)
    if (tbody) {
      tbody.innerHTML += `
        <tr>
          

          <td style="cursor:pointer; color: var(--accent);" onclick="viewVitals('${p._id}')">
            ${p.name}
        </td>



          <td>${p.age} / ${p.gender}</td>
          <td>${p.contact}</td>
          <td>${latest?.bp || "--"}</td>
          <td>${latest?.o2 || "--"}</td>
          <td>${latest?.sugar || "--"}</td>
          <td style="color:${status === "Critical" ? "var(--red)" : "var(--green)"}">${status}</td>
          <td>
            <button onclick="viewVitals('${p._id}')">View</button>
            <button onclick="deletePatient('${p._id}')">Delete</button>
          </td>
        </tr>
      `;
    }

    // GRID (your design)
    if (grid) {
      grid.innerHTML += `
        <div class="patient-card">
          <div><strong>${p.name}</strong></div>
          <div>Age: ${p.age}</div>
          <div>Status: <span style="color:${status === "Critical" ? "red" : "green"}">${status}</span></div>
        </div>
      `;
    }

    // DROPDOWN
    if (select) {
      select.innerHTML += `<option value="${p._id}">${p.name}</option>`;
    }
  }

  // STATS (your dashboard)
  document.getElementById("total-patients").innerText = patients.length;
  document.getElementById("critical-count").innerText = critical;
  document.getElementById("stable-count").innerText = stable;
}

// ===============================
// ADD VITALS
async function submitVitals() {
  const data = {
    patientId: document.getElementById("vitals-patient-select").value,
    bp: document.getElementById("v-bp").value,
    o2: Number(document.getElementById("v-o2").value),
    sugar: Number(document.getElementById("v-sugar").value),
    hr: Number(document.getElementById("v-hr").value),
    notes: document.getElementById("v-notes").value,
  };

  await fetch(`${API}/vitals`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  document.getElementById("vitals-success").style.display = "block";
  setTimeout(() => {
    document.getElementById("vitals-success").style.display = "none";
  }, 2000);

  clearVitalsForm();
  loadPatients();
}

// ===============================


async function viewVitals(patientId) {
  const res = await fetch(`/api/vitals/${patientId}`);
  const vitals = await res.json();

  const modal = document.getElementById("vitals-modal");
  const list = document.getElementById("modal-vitals-list");

  list.innerHTML = "";

  if (vitals.length === 0) {
    list.innerHTML = `<div class="empty-state">No vitals found</div>`;
  } else {
    vitals.forEach(v => {
      list.innerHTML += `
        <div class="vt-entry">
          <div class="vt-header">
            <div class="vt-time">${new Date(v.createdAt).toLocaleString()}</div>
          </div>

          <div class="vt-metrics">
            <div>
              <div class="vt-metric-label">BP</div>
              <div class="vt-metric-value">${v.bp}</div>
            </div>

            <div>
              <div class="vt-metric-label">O₂</div>
              <div class="vt-metric-value">${v.o2}%</div>
            </div>

            <div>
              <div class="vt-metric-label">Sugar</div>
              <div class="vt-metric-value">${v.sugar}</div>
            </div>

            <div>
              <div class="vt-metric-label">HR</div>
              <div class="vt-metric-value">${v.hr}</div>
            </div>
          </div>
        </div>
      `;
    });
  }

  modal.classList.add("open");
}

function closeModal() {
  document.getElementById("vitals-modal").classList.remove("open");
}

document.getElementById("vitals-modal").addEventListener("click", function(e) {
  if (e.target === this) {
    this.classList.remove("open");
  }
});

async function deletePatient(id) {
  const confirmDelete = confirm("Delete this patient?");

  if (!confirmDelete) return;

  await fetch(`/api/patients/${id}`, {
    method: "DELETE"
  });

  alert("Patient deleted 🗑️");

  loadPatients();
}