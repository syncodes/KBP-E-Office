const DEFAULT_STAGES = ["Dispatch", "HR", "Surveyor", "Purchase Incharge", "HOD (Bill)", "Reval", "PMX", "GM (F)", "KT MPL", "VP (O)", "Project Officer", "Colliery Surveyor", "Manager", "Unit Finance", "Area Survey Officer", "SO Mining", "Area Finance"];
const OPENING_STAGES = DEFAULT_STAGES.slice(0, 4);
const APPROVAL_STAGE_START = OPENING_STAGES.length;
const REQUIRED_DOCUMENTS = [
  { id: "lpc-kbp", name: "LPC KBP" },
  { id: "lpc-relit", name: "LPC RELIT" },
  { id: "invoice", name: "Invoice" },
  { id: "quantity-certificate", name: "Quantity Certificate" },
  { id: "form-4a", name: "Form 4A" },
  { id: "firm-figure", name: "Firm Figure" },
  { id: "forwarding", name: "Forwarding" },
  { id: "certificate-of-accuracy", name: "Certificate of accuracy" },
  { id: "mining-charge-calculation", name: "Mining charge calculation" },
  { id: "ime-vtc-deduction", name: "IME & VTC deduction" },
  { id: "room-rent-deduction", name: "Room rent deduction with summary" },
  { id: "insurance-copy", name: "Insurance copy" },
  { id: "explosive-deduction", name: "Explosive Deduction" },
  { id: "labour-license", name: "KBP & RELIT labour license" },
  { id: "kbp-gst", name: "KBP GST" },
  { id: "road-sale-deduction", name: "Road sale deduction calculation" },
  { id: "diesel-rate", name: "Diesel rate" },
  { id: "aggregate-damages-incentives", name: "Aggregate damages & incentives" },
  { id: "survey-documents-plans", name: "Survey related documents and plans" },
  { id: "coal-stock-mb", name: "Coal Stock MB" },
  { id: "ob-mb", name: "OB MB" },
  { id: "transaction-mb", name: "Transaction MB" },
  { id: "institu-mb", name: "Institu MB" },
  { id: "miscellaneous", name: "Miscellaneous" },
  { id: "sanction-order", name: "Sanction order" },
  { id: "sap-entry", name: "SAP Entry" }
];
const ROLE_TO_STAGE = { "Dispatch": 0, "HR": 1, "Surveyor": 2, "Purchase Incharge": 3, "HOD (Bill)": 4, "Reval Desk": 5, "PMX": 6, "GM (F)": 7, "KT MPL": 8, "VP (O)": 9, "Project Officer": 10, "Colliery Surveyor": 11, "Manager": 12, "Unit Finance": 13, "Area Survey Officer": 14, "SO Mining": 15, "Area Finance": 16 };
const DEFAULT_ROLES = [{ name: "Master User", stage: null, builtIn: true }, ...Object.entries(ROLE_TO_STAGE).map(([name, stage]) => ({ name, stage, builtIn: true }))];
const STAGE_REVIEWERS = ["A. Mishra", "N. Rao", "S. Mehta", "R. Kumar", "P. Das", "Arun Sinha", "M. Khanna", "S. Verma", "R. Nair", "V. Rao", "Project Officer", "Colliery Surveyor", "Manager", "Unit Finance", "Area Survey Officer", "SO Mining", "Area Finance"];
const seedBills = [
  { id: "KEP/26-27/0418", vendor: "Eastern Coal Handling Pvt. Ltd.", amount: 1248650, invoice: "ECH/INV/2026/1184", workOrder: "WO/KBP/24-25/083", period: "01–15 Dec 2026", received: "Today, 10:42 AM", age: "2h ago", stage: 5, priority: "Urgent", status: "pending", gst: "18% · ₹1,90,471", department: "Coal Handling Plant", costCentre: "KBP-CHP-04", poValue: "₹38,40,000", priorPaid: "₹26,10,000", quantity: "842.60 MT", rate: "₹1,482 / MT", taxInvoice: "ECH_INV_1184.pdf", measurement: "MBook_Dec_01-15.pdf", dispatch: "Dispatch_Slip_4418.pdf", checks: [{ label: "Purchase order & rate contract", detail: "WO/KBP/24-25/083 · valid through Mar 2027", done: true }, { label: "Quantity reconciliation", detail: "842.60 MT · dispatch slips attached", done: true }, { label: "Tax invoice & GST details", detail: "GSTIN verified · tax breakup matches", done: true }, { label: "Measurement book certification", detail: "Surveyor sign-off recorded", done: true }, { label: "Budget head confirmation", detail: "Finance allocation check required", done: false }], comments: [{ initials: "RK", name: "R. Kumar", role: "Purchase Incharge", time: "Today, 9:18 AM", text: "Rate verified against the current contract. Please confirm the budget head before forwarding." }, { initials: "SM", name: "S. Mehta", role: "Surveyor", time: "Yesterday, 4:32 PM", text: "Measured quantity of 842.60 MT matches the weighbridge slips and site register." }], activity: [{ stage: "Bill received at Reval Desk", detail: "Forwarded by HOD (Bill) for rate and financial scrutiny.", actor: "HOD (Bill) · P. Das", time: "Today, 10:42 AM", done: true }, { stage: "HOD (Bill) review completed", detail: "Cross-functional inputs consolidated for finance verification.", actor: "HOD (Bill) · P. Das", time: "Today, 9:55 AM", done: true }, { stage: "Quantity certified", detail: "Survey quantity matched with the attached measurement book.", actor: "Surveyor · S. Mehta", time: "Yesterday, 4:32 PM", done: true }, { stage: "Rate confirmed", detail: "Rate checked against the active purchase order.", actor: "Purchase Incharge · R. Kumar", time: "Yesterday, 2:08 PM", done: true }] },
  { id: "KEP/26-27/0416", vendor: "Bharat Industrial Fuels Ltd.", amount: 896420, invoice: "BIF/2026-27/076", workOrder: "WO/KBP/25-26/019", period: "01–30 Nov 2026", received: "Today, 9:05 AM", age: "3h ago", stage: 5, priority: "Normal", status: "pending", gst: "18% · ₹1,36,740", department: "Plant & Equipment", costCentre: "KBP-PLT-02", poValue: "₹22,75,000", priorPaid: "₹12,48,000", quantity: "604.33 KL", rate: "₹1,248 / KL", taxInvoice: "BIF_076_TaxInvoice.pdf", measurement: "Fuel_Consumption_Nov.pdf", dispatch: "Tank_Receipt_Log.pdf", checks: [{ label: "Purchase order & rate contract", detail: "WO/KBP/25-26/019 · active contract", done: true }, { label: "Quantity reconciliation", detail: "604.33 KL · tank log reconciled", done: true }, { label: "Tax invoice & GST details", detail: "Invoice details verified", done: true }, { label: "Measurement book certification", detail: "Plant log certified by site in-charge", done: true }, { label: "Budget head confirmation", detail: "Allocation confirmed", done: true }], comments: [{ initials: "AM", name: "A. Mishra", role: "HOD (Bill)", time: "Today, 9:05 AM", text: "All supporting certificates are in place. Please complete final financial scrutiny." }], activity: [{ stage: "Bill received at Reval Desk", detail: "Forwarded by HOD (Bill) for final financial scrutiny.", actor: "HOD (Bill) · P. Das", time: "Today, 9:05 AM", done: true }, { stage: "Bill certified by Dispatch", detail: "Fuel receipt and plant log attached.", actor: "Dispatch · A. Mishra", time: "Yesterday, 3:10 PM", done: true }] },
  { id: "KEP/26-27/0412", vendor: "North Star Logistics", amount: 452800, invoice: "NSL/INV/2916", workOrder: "WO/KBP/25-26/112", period: "November 2026", received: "Yesterday", age: "1d ago", stage: 5, priority: "Normal", status: "pending", gst: "5% · ₹21,562", department: "Rail Dispatch", costCentre: "KBP-RL-01", poValue: "₹8,60,000", priorPaid: "₹4,08,000", quantity: "1,240.00 MT", rate: "₹365 / MT", taxInvoice: "NSL_2916.pdf", measurement: "Rail_Movement_Nov.pdf", dispatch: "RR_Bundle_2916.pdf", checks: [{ label: "Purchase order & rate contract", detail: "WO/KBP/25-26/112 · active contract", done: true }, { label: "Quantity reconciliation", detail: "1,240.00 MT · railway receipts matched", done: true }, { label: "Tax invoice & GST details", detail: "GST details verified", done: true }, { label: "Measurement book certification", detail: "Movement summary signed", done: true }, { label: "Budget head confirmation", detail: "Finance allocation check required", done: false }], comments: [], activity: [{ stage: "Bill received at Reval Desk", detail: "Forwarded by HOD (Bill) for verification.", actor: "HOD (Bill) · P. Das", time: "Yesterday, 4:48 PM", done: true }, { stage: "Dispatch quantity certified", detail: "Railway receipts reconciled against dispatch register.", actor: "Dispatch · A. Mishra", time: "Yesterday, 11:10 AM", done: true }] },
  { id: "KEP/26-27/0398", vendor: "Mehta Equipment Services", amount: 238900, invoice: "MES/2026/885", workOrder: "WO/KBP/25-26/064", period: "October 2026", received: "18 Dec 2026", age: "3d ago", stage: 0, priority: "Normal", status: "returned", returnTarget: 0, returnReason: "Please attach the signed equipment downtime log and correct the service period on page 2.", gst: "18% · ₹36,442", department: "Heavy Equipment", costCentre: "KBP-HEM-07", poValue: "₹12,10,000", priorPaid: "₹7,20,000", quantity: "184.00 hours", rate: "₹1,300 / hr", taxInvoice: "MES_885.pdf", measurement: "Service_Log_Draft.pdf", dispatch: "Equipment_Entry.pdf", checks: [{ label: "Purchase order & rate contract", detail: "WO/KBP/25-26/064 · active contract", done: true }, { label: "Quantity reconciliation", detail: "Downtime log signature required", done: false }, { label: "Tax invoice & GST details", detail: "Service period correction required", done: false }, { label: "Measurement book certification", detail: "Pending corrected supporting record", done: false }, { label: "Budget head confirmation", detail: "Awaiting Dispatch review", done: false }], comments: [{ initials: "PD", name: "P. Das", role: "HOD (Bill)", time: "18 Dec, 3:16 PM", text: "Please attach the signed equipment downtime log and correct the service period on page 2." }], activity: [{ stage: "Returned to Dispatch", detail: "Bill sent back for supporting log and service-period correction.", actor: "HOD (Bill) · P. Das", time: "18 Dec, 3:16 PM", done: true }, { stage: "Bill received at HOD (Bill)", detail: "Cross-functional verification completed.", actor: "HOD (Bill) · P. Das", time: "18 Dec, 2:30 PM", done: true }] }
];

function loadApprovalRoute() {
  return { names: DEFAULT_STAGES.slice(APPROVAL_STAGE_START), reviewers: STAGE_REVIEWERS.slice(APPROVAL_STAGE_START) };
}
const savedApprovalRoute = loadApprovalRoute();
let STAGES = [...OPENING_STAGES, ...savedApprovalRoute.names];
let stageReviewers = [...STAGE_REVIEWERS.slice(0, APPROVAL_STAGE_START), ...savedApprovalRoute.reviewers];
let state = loadState();
let authData = { users: [], roles: DEFAULT_ROLES.map((role) => ({ ...role })) };
let activeUser = null;
let csrfToken = "";
let stateVersion = 0;
let needsSetup = false;
let pendingApprovalTimer = null;
let pendingRequestRefresh = null;
let stateSaveQueue = Promise.resolve();
let routeDraft = [];
let selectedId = state.bills.find((bill) => bill.status === "pending")?.id || state.bills[0]?.id;
let currentView = "queue";
let urgencyFilter = "all";
let activeTab = "summary";
let searchTerm = "";
let sortNewest = true;

function randomId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function apiRequest(action, { method = "GET", body, formData, query = {}, raw = false, csrf = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (method !== "GET" && csrf && csrfToken) headers["X-CSRF-Token"] = csrfToken;
  const search = new URLSearchParams({ action, ...query });
  const response = await fetch(`api.php?${search}`, {
    method,
    credentials: "same-origin",
    headers,
    body: formData || (body === undefined ? undefined : JSON.stringify(body))
  });
  if (raw) {
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || `Server error (${response.status}).`);
    }
    return response;
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `Server error (${response.status}).`);
  return result;
}

function applyServerData(data) {
  csrfToken = data.csrfToken || "";
  stateVersion = Number(data.stateVersion || 1);
  activeUser = data.user;
  authData = {
    users: Array.isArray(data.authData?.users) ? data.authData.users : [],
    roles: Array.isArray(data.authData?.roles) && data.authData.roles.length
      ? data.authData.roles.map((role) => ({
        ...role,
        builtIn: role.builtIn === true || DEFAULT_ROLES.some((defaultRole) => defaultRole.name === role.name && defaultRole.stage === role.stage)
      }))
      : DEFAULT_ROLES.map((role) => ({ ...role }))
  };
  if (data.state && Array.isArray(data.state.bills)) state = data.state;
  const route = data.route || {};
  const routeNames = Array.isArray(route.stages) ? route.stages : savedApprovalRoute.names;
  const routeReviewers = Array.isArray(route.reviewers) ? route.reviewers : savedApprovalRoute.reviewers;
  if (routeNames.length === DEFAULT_STAGES.length - APPROVAL_STAGE_START) {
    STAGES = [...OPENING_STAGES, ...routeNames];
    stageReviewers = [...STAGE_REVIEWERS.slice(0, APPROVAL_STAGE_START), ...routeReviewers];
  }
  state.role = data.user?.role || state.role;
}

function loadState() {
  return { bills: seedBills, role: "Reval Desk" };
}

function persist() {
  if (!activeUser) return Promise.resolve(false);
  const snapshot = JSON.parse(JSON.stringify(state));
  const syncStatus = document.querySelector("#sync-status");
  if (syncStatus) syncStatus.textContent = "Saving changes to server…";
  stateSaveQueue = stateSaveQueue.then(async () => {
    const result = await apiRequest("save-state", {
      method: "POST",
      body: { state: snapshot, version: stateVersion }
    });
    stateVersion = Number(result.version);
    if (syncStatus) syncStatus.textContent = "Saved to server";
    return true;
  }).catch((error) => {
    if (syncStatus) syncStatus.textContent = "Not saved — refresh before retrying";
    showToast(`Could not save changes to the server: ${error.message || "database error"}.`, true);
    return false;
  });
  return stateSaveQueue;
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function money(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function getBill() { return state.bills.find((bill) => bill.id === selectedId); }
function getStageLabel(stage) { return STAGES[stage] || STAGES[STAGES.length - 1] || "Unassigned"; }
function getRoleStage() { return authData.roles.find((role) => role.name === state.role)?.stage ?? ROLE_TO_STAGE[state.role] ?? (state.role === "AGM HR" ? 1 : 5); }
function getStageReviewer(stage) { return stageReviewers[stage] || STAGES[stage] || "assigned reviewer"; }
function currentUserName() { return activeUser?.name || "User"; }
function nowTimestamp() { return new Date().toISOString(); }
function displayTimestamp(value) {
  if (!/^\d{4}-\d{2}-\d{2}T/.test(value || "")) return value || "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(date);
}
function getReturnRequest(bill) {
  if (bill.returnRequest) return bill.returnRequest;
  const event = bill.activity?.find((entry) => entry.stage?.startsWith("Returned to "));
  const [returnedByRole, returnedByName] = (event?.actor || "HOD (Bill) · P. Das").split(" · ");
  const roleStage = authData.roles.find((role) => role.name === returnedByRole)?.stage;
  const routeRoleStage = STAGES.indexOf(returnedByRole);
  const returnedByStage = roleStage ?? (routeRoleStage >= 0 ? routeRoleStage : ROLE_TO_STAGE[returnedByRole] ?? (returnedByRole === "AGM HR" ? 1 : 4));
  return { returnedByRole, returnedByName, returnedByStage, correctionStage: bill.returnTarget ?? bill.stage, reason: bill.returnReason || event?.detail || "", returnedAt: event?.time || "" };
}
function isMaster() { return state.role === "Master User"; }
function isMine(bill) { return isMaster() || (["pending", "returned", "changes-requested"].includes(bill.status) && bill.stage === getRoleStage()); }
async function saveDocumentFile(record) {
  const formData = new FormData();
  formData.append("id", record.id);
  formData.append("billId", record.billId);
  formData.append("requiredDocumentId", record.requiredDocumentId || "");
  formData.append("file", record.blob, record.name);
  const response = await apiRequest("upload-document", { method: "POST", formData });
  return { ...response.metadata, billId: record.billId };
}
async function saveActionAttachments(bill, fileList) {
  const files = Array.from(fileList || []);
  const allowedExtension = /\.(pdf|docx?|xlsx?|csv|txt|jpe?g|png)$/i;
  const invalidFile = files.find((file) => !allowedExtension.test(file.name) || file.size > 15 * 1024 * 1024);
  if (invalidFile) throw new Error(`${invalidFile.name} is unsupported or exceeds the 15 MB limit.`);
  const attachments = [];
  try {
    for (const file of files) {
      const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const metadata = await saveDocumentFile({ id, name: file.name, billId: bill.id, blob: file });
      attachments.push(metadata);
    }
  } catch (error) {
    const cleanupResults = await Promise.allSettled(attachments.map((file) => deleteDocumentFile(file.id)));
    const cleanupFailure = cleanupResults.find((result) => result.status === "rejected");
    if (cleanupFailure) throw new Error(`${error.message || "Upload failed"}; cleanup also failed: ${cleanupFailure.reason?.message || "server error"}`);
    throw error;
  }
  return attachments;
}
async function cleanupActionAttachments(attachments) {
  const results = await Promise.allSettled(attachments.map((file) => deleteDocumentFile(file.id)));
  const failure = results.find((result) => result.status === "rejected");
  if (failure) {
    showToast(`Could not clean up an unsaved attachment: ${failure.reason?.message || "server error"}.`, true);
    return false;
  }
  return true;
}
async function getDocumentFile(id) {
  const response = await apiRequest("download-document", { query: { id }, raw: true });
  const header = response.headers.get("X-Document-Metadata");
  if (!header) throw new Error("The document metadata is missing.");
  const metadataBytes = Uint8Array.from(atob(header), (character) => character.charCodeAt(0));
  const metadata = JSON.parse(new TextDecoder().decode(metadataBytes));
  return { ...metadata, blob: await response.blob() };
}
function deleteDocumentFile(id) {
  return apiRequest("delete-document", { method: "POST", body: { id } });
}
function formatFileSize(bytes) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function visibleBills(ignoreUrgency = false) {
  let bills = [...state.bills];
  if (currentView === "queue") bills = bills.filter(isMine);
  if (currentView === "returned") bills = bills.filter((bill) => bill.status === "returned");
  if (currentView === "completed") bills = bills.filter((bill) => bill.status === "completed");
  if (currentView === "all") bills = bills.filter((bill) => bill.status !== "completed");
  if (currentView === "reports" || currentView === "settings") bills = state.bills;
  if (!ignoreUrgency && urgencyFilter === "urgent") bills = bills.filter((bill) => bill.priority === "Urgent");
  if (searchTerm) {
    const needle = searchTerm.toLowerCase();
    bills = bills.filter((bill) => `${bill.id} ${bill.vendor} ${bill.invoice} ${bill.workOrder} ${bill.department}`.toLowerCase().includes(needle));
  }
  return sortNewest ? bills : bills.reverse();
}

function renderList() {
  const bills = visibleBills();
  document.querySelector("#all-segment-count").textContent = visibleBills(true).length;
  document.querySelector("#visible-count").textContent = bills.length;
  document.querySelector("#queue-count").textContent = state.bills.filter(isMine).length;
  document.querySelector("#returned-count").textContent = state.bills.filter((bill) => bill.status === "returned").length;
  document.querySelector("#metric-pending").textContent = String(state.bills.filter(isMine).length).padStart(2, "0");
  document.querySelector("#metric-returned").textContent = String(state.bills.filter((bill) => bill.status === "returned").length).padStart(2, "0");
  const statusText = (bill) => bill.status === "returned" ? "Returned for changes" : bill.status === "changes-requested" ? `Change requested · ${getStageLabel(bill.stage)}` : bill.status === "completed" ? "Approval completed" : `At ${getStageLabel(bill.stage)}`;
  document.querySelector("#bill-list").innerHTML = bills.length ? bills.map((bill) => `
    <button class="bill-row ${bill.id === selectedId ? "selected" : ""}" data-bill-id="${escapeHtml(bill.id)}" aria-pressed="${bill.id === selectedId}">
      <span class="bill-row-top"><span class="bill-ref">${escapeHtml(bill.id)}</span><span class="bill-age">${escapeHtml(bill.age)}</span></span>
      <span class="bill-vendor">${escapeHtml(bill.vendor)}</span>
      <span class="bill-row-bottom"><span>${escapeHtml(bill.invoice)}</span><strong>${money(bill.amount)}</strong></span>
      <span class="bill-stage"><i class="status-dot ${bill.status === "returned" ? "red" : bill.status === "completed" ? "green" : ""}"></i>${escapeHtml(statusText(bill))}${bill.priority === "Urgent" ? '<span class="priority-tag">URGENT</span>' : ""}</span>
    </button>`).join("") : '<div class="detail-empty"><strong>No bills found</strong><p>Try a different search or queue filter.</p></div>';
  document.querySelectorAll(".bill-row").forEach((row) => row.addEventListener("click", () => {
    selectedId = row.dataset.billId;
    activeTab = "summary";
    render();
  }));
}

function renderWorkflow(bill) {
  const routeStages = STAGES.map((stage, index) => {
    const done = bill.status === "completed" || index < bill.stage;
    const current = bill.status !== "completed" && index === bill.stage;
    const marker = done ? "✓" : current ? "" : "·";
    return `<div class="workflow-stage ${done ? "done" : ""} ${current ? "current" : ""}" title="${escapeHtml(stage)}"><span class="stage-node">${marker}</span><small>${escapeHtml(stage.replace(" Submission", ""))}</small></div>`;
  }).join("");
  return `<div class="workflow-block">
    <div class="workflow-heading"><strong>APPROVAL ROUTE</strong><button data-show-tab="activity">View full history ↗</button></div>
    <div class="workflow-track" aria-label="Sequential approval stages">${routeStages}</div>
    <p class="workflow-route-note">Bills move through each desk in order, from <b>${escapeHtml(STAGES[0])}</b> through <b>${escapeHtml(STAGES[STAGES.length - 1])}</b>.</p>
  </div>`;
}

function renderSummary(bill) {
  return `<div class="summary-grid">
    <section><div class="subsection-title">Bill particulars <button class="subtle-action" data-action="copy">Copy reference</button></div>
      <dl class="bill-facts">
        <div><dt>Invoice reference</dt><dd>${escapeHtml(bill.invoice)}</dd></div><div><dt>Work order</dt><dd>${escapeHtml(bill.workOrder)}</dd></div>
        <div><dt>Billing period</dt><dd>${escapeHtml(bill.period)}</dd></div><div><dt>Department</dt><dd>${escapeHtml(bill.department)}</dd></div>
        <div><dt>Cost centre</dt><dd>${escapeHtml(bill.costCentre)}</dd></div><div><dt>Tax breakup</dt><dd>${escapeHtml(bill.gst)}</dd></div>
        <div><dt>Contract value</dt><dd>${escapeHtml(bill.poValue)}</dd></div><div><dt>Previously paid</dt><dd>${escapeHtml(bill.priorPaid)}</dd></div>
        <div><dt>Certified quantity</dt><dd>${escapeHtml(bill.quantity)}</dd></div><div><dt>Contract rate</dt><dd>${escapeHtml(bill.rate)}</dd></div>
      </dl>
    </section>
    <section><div class="subsection-title">Scrutiny checklist <span class="review-stage-badge">${bill.checks.filter((item) => item.done).length}/${bill.checks.length} verified</span></div>
      <div class="checklist">${bill.checks.map((item) => `<div class="check-item"><span class="check-icon ${item.done ? "" : "pending"}">${item.done ? "✓" : "!"}</span><span><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(item.detail)}</small></span></div>`).join("")}</div>
    </section>
  </div>
  <div class="review-strip"><span class="review-avatar">${escapeHtml(state.role.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase())}</span><span class="review-copy"><strong>${escapeHtml(state.role)} · current review</strong><small>${bill.status === "returned" ? `Returned to ${escapeHtml(getStageLabel(bill.stage))} for correction` : bill.status === "changes-requested" ? `Requested by ${escapeHtml(bill.changeRequest?.requestedByRole || "another desk")}` : bill.status === "completed" ? "All approval stages complete" : `Assigned ${escapeHtml(bill.received)} · next: ${escapeHtml(getStageLabel(Math.min(bill.stage + 1, STAGES.length - 1)))}`}</small></span><span class="review-stage-badge">${bill.status === "completed" ? "Closed" : ["returned", "changes-requested"].includes(bill.status) ? "Action required" : `${bill.stage + 1} of ${STAGES.length}`}</span></div>
  ${bill.status === "returned" ? `<div class="document-note"><strong>Correction requested:</strong> ${escapeHtml(bill.returnReason || "Please review the return note in the activity history.")}</div>` : ""}
  ${bill.status === "changes-requested" ? `<div class="document-note"><strong>Change requested by ${escapeHtml(bill.changeRequest?.requestedByRole || "reviewing desk")}:</strong> ${escapeHtml(bill.changeRequest?.note || "Review the request in the activity history.")}</div>` : ""}`;
}

function renderComments(bill) {
  return `<section class="comments-section"><div class="comments-heading"><strong>Comments & observations</strong><div class="comments-tools"><span>${bill.comments.length} entries</span><button class="download-comments" data-action="download-comments" title="Download noting in Microsoft Word format"><span>↓</span> Word</button></div></div>
    <div class="comment-list">${bill.comments.length ? bill.comments.map((comment, index) => {
      const attachments = (comment.attachments || []).map((file) => `<button class="comment-attachment" data-action="preview-document" data-document-id="${escapeHtml(file.id)}" data-file="${escapeHtml(file.name)}" data-document-name="${escapeHtml(file.name)}" data-document-meta="${escapeHtml(formatFileSize(file.size) + " · Attached by " + comment.name)}"><span class="comment-attachment-icon">${escapeHtml((file.name.split(".").pop() || "FILE").slice(0, 4).toUpperCase())}</span><span><strong>${escapeHtml(file.name)}</strong><small>${escapeHtml(formatFileSize(file.size))} · Preview / download</small></span></button>`).join("");
      return `<article class="comment"><span class="avatar ${comment.avatarClass || "avatar-blue"}">${escapeHtml(comment.initials)}</span><div><div class="comment-meta"><strong>${escapeHtml(comment.name)}</strong><span class="comment-role">${escapeHtml(comment.role)}</span><span>${escapeHtml(displayTimestamp(comment.time))}</span>${isMaster() ? `<button class="master-comment-delete" data-action="delete-comment" data-comment-index="${index}">Delete</button>` : ""}</div><p>${escapeHtml(comment.text)}</p>${attachments ? `<div class="comment-attachments">${attachments}</div>` : ""}</div></article>`;
    }).join("") : '<div class="empty-comments"><span>💬</span><strong>No comments yet</strong><small>Comments and attachments are recorded with workflow actions.</small></div>'}</div>
    <p class="comment-hint">${isMine(bill) ? "Add comments or attachments when forwarding, returning, or requesting changes." : `Only ${escapeHtml(getStageLabel(bill.stage))} can take action on this bill.`}</p>
  </section>`;
}

function renderDocuments(bill) {
  const requiredFiles = bill.requiredDocumentFiles || {};
  const requiredUploadedCount = REQUIRED_DOCUMENTS.filter((document) => requiredFiles[document.id]).length;
  const canEdit = isMaster();
  const requiredRows = REQUIRED_DOCUMENTS.map((document) => {
    const file = requiredFiles[document.id];
    const statusClass = file ? "document-status-uploaded" : "document-status-missing";
    const statusLabel = file ? "Uploaded" : "Not uploaded";
    const fileDetail = file
      ? `${formatFileSize(file.size)} · ${escapeHtml(file.name)} · Uploaded by ${escapeHtml(file.uploadedBy)} · ${escapeHtml(displayTimestamp(file.uploadedAt))}`
      : "No file uploaded";
    const actions = file
      ? `<button data-action="preview-document" data-document-id="${escapeHtml(file.id)}" data-file="${escapeHtml(file.name)}" data-document-name="${escapeHtml(document.name + " · " + file.name)}" data-document-meta="${escapeHtml(formatFileSize(file.size) + " · Uploaded by " + file.uploadedBy)}">Preview / Download ↗</button>${canEdit ? `<button class="master-document-delete" data-action="delete-document" data-document-id="${escapeHtml(file.id)}" aria-label="Remove ${escapeHtml(document.name)} file">Remove</button>` : ""}`
      : canEdit ? `<label class="upload-button required-upload-button"><span>↑</span> Upload<input type="file" data-required-document-id="${escapeHtml(document.id)}" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.jpg,.jpeg,.png" /></label>` : "";
    return `<div class="document-row required-document-row"><span class="file-icon ${file ? "required-file-present" : "required-file-missing"}">${file ? escapeHtml((file.name.split(".").pop() || "FILE").slice(0, 4).toUpperCase()) : "—"}</span><span class="document-copy"><strong>${escapeHtml(document.name)}</strong><small>${fileDetail}</small></span><span class="document-status ${statusClass}">${statusLabel}</span><div class="required-document-actions">${actions}</div></div>`;
  }).join("");
  return `<div class="subsection-title">Required documents <span class="review-stage-badge">${requiredUploadedCount}/${REQUIRED_DOCUMENTS.length} uploaded</span></div>${canEdit ? '<p class="required-documents-hint">Upload each file against its matching checklist item. PDF, Office, image, and text files up to 15 MB are accepted.</p>' : ""}<div class="document-list required-document-list">${requiredRows}</div><div class="document-note">Checklist files are stored on the secured application server and are available to authorized users.</div>`;
}

function renderActivity(bill) {
  const entries = [...bill.activity, ...bill.comments.map((comment) => ({ stage: `Comment · ${comment.role}`, detail: comment.text, actor: comment.name, time: comment.time, done: true }))];
  return `<div class="subsection-title">Complete activity history <span class="review-stage-badge">${entries.length} events</span></div><div class="activity-list">${entries.map((event, index) => `<article class="activity-item ${index === 0 ? "current" : ""}"><span class="activity-rail"><i class="activity-node"></i></span><div class="activity-copy"><strong>${escapeHtml(event.stage)}</strong><p>${escapeHtml(event.detail)}</p><small>${escapeHtml(event.actor)} · ${escapeHtml(displayTimestamp(event.time))}</small></div></article>`).join("")}</div>`;
}

function renderDecision(bill) {
  if (bill.status === "completed" && !isMaster()) return '<div class="completed-notice">✓ This bill has completed the full approval chain.</div>';
  const mine = isMine(bill);
  const next = getStageLabel(Math.min(bill.stage + 1, STAGES.length - 1));
  if (bill.status === "returned") {
    const request = getReturnRequest(bill);
    const sender = `${request.returnedByName || request.returnedByRole} · ${request.returnedByRole}`;
    const disabled = mine ? "" : "disabled";
    return `<div class="decision-bar"><div class="decision-context"><strong>Correction complete?</strong><small>${mine ? `Send the bill to its returner, or route it to another department for approval or noting.` : "Switch to the correction desk assigned to this return before taking action."}</small></div><div class="decision-actions"><button class="button button-secondary change-request-button" data-action="request-change" ${disabled}>Send to another department</button><button class="button button-primary button-forward" data-action="send-returner" ${disabled}>Send to ${escapeHtml(sender)} <span class="arrow">→</span></button></div></div>`;
  }
  if (bill.status === "changes-requested") {
    const requester = bill.changeRequest?.requestedByRole || "requesting desk";
    const requesterName = bill.changeRequest?.requestedByName || requester;
    const purpose = bill.changeRequest?.purpose || "Specific change";
    if (!mine) return `<div class="decision-bar"><div class="decision-context"><strong>${escapeHtml(purpose)} assigned to ${escapeHtml(getStageLabel(bill.stage))}</strong><small>Requested by ${escapeHtml(requester)} · awaiting ${escapeHtml(getStageReviewer(bill.stage))}.</small></div><div class="decision-actions"><button class="button button-secondary decision-disabled" disabled>Assigned to another desk</button></div></div>`;
    return `<div class="decision-bar"><div class="decision-context"><strong>${escapeHtml(purpose)} requested by ${escapeHtml(requester)}</strong><small>Complete the review and add a required comment in the send-back dialog.</small></div><div class="decision-actions"><button class="button button-primary" data-action="resolve-change">Send back to ${escapeHtml(requesterName)} · ${escapeHtml(requester)} <span class="arrow">→</span></button></div></div>`;
  }
  const label = mine ? `Next reviewer · ${next}` : `Current custodian · ${getStageLabel(bill.stage)}`;
  const returnDisabled = !mine;
  const forwardLabel = `Forward to ${next}`;
  return `<div class="decision-bar"><div class="decision-context"><strong>${escapeHtml(label)}</strong><small>${mine ? "Choose an action to add a required comment and optional files before completing it." : "Switch to the assigned desk to take action."}</small></div><div class="decision-actions"><button class="button button-return ${returnDisabled ? "decision-disabled" : ""}" data-action="return" ${returnDisabled ? "disabled" : ""}>↶ Return</button><button class="button button-secondary change-request-button ${mine ? "" : "decision-disabled"}" data-action="request-change" ${mine ? "" : "disabled"}>Request changes</button><button class="button button-primary button-forward ${mine ? "" : "decision-disabled"}" data-action="forward" ${mine ? "" : "disabled"}>${escapeHtml(forwardLabel)} <span class="arrow">→</span></button></div></div>`;
}

function renderDetail() {
  const bill = getBill();
  const panel = document.querySelector("#detail-panel");
  if (!bill) {
    panel.innerHTML = '<div class="detail-empty"><strong>Select a bill to review</strong><p>Choose an item from the register.</p></div>';
    return;
  }
  const statusPill = bill.status === "returned" ? '<span class="status-pill returned"><i class="status-dot red"></i> Returned for changes</span>' : bill.status === "changes-requested" ? `<span class="status-pill changes-requested"><i class="status-dot"></i> Change requested · ${escapeHtml(getStageLabel(bill.stage))}</span>` : bill.status === "completed" ? '<span class="status-pill complete"><i class="status-dot green"></i> Completed</span>' : `<span class="status-pill"><i class="status-dot"></i> In review · ${escapeHtml(getStageLabel(bill.stage))}</span>`;
  const masterControls = isMaster() ? '<div class="master-controls"><button data-action="edit-bill">Edit bill</button><button class="master-delete" data-action="delete-bill">Delete bill</button></div>' : "";
  const body = activeTab === "summary" ? renderSummary(bill) : activeTab === "documents" ? renderDocuments(bill) : renderActivity(bill);
  const documentCount = REQUIRED_DOCUMENTS.length;
  panel.innerHTML = `
    <div class="detail-header">
      <div class="detail-topline"><span class="detail-ref">BILL FILE <span>·</span> ${escapeHtml(bill.id)} <button class="copy-ref" data-action="copy" title="Copy bill reference">▢</button></span>${statusPill}${masterControls}</div>
      <div class="detail-title-row"><div><h2>${escapeHtml(bill.vendor)}</h2><p class="vendor-meta">${escapeHtml(bill.department)} <span>·</span> ${escapeHtml(bill.workOrder)}</p></div><div class="detail-amount"><small>GROSS CLAIM</small><strong>${money(bill.amount)}</strong></div></div>
      <div class="detail-subline"><span>▣ <b>${escapeHtml(bill.invoice)}</b></span><span>◷ ${escapeHtml(bill.period)}</span><span>◉ Submitted ${escapeHtml(bill.received)}</span></div>
    </div>
    ${renderWorkflow(bill)}
    <div class="detail-tabs" role="tablist"><button class="detail-tab ${activeTab === "summary" ? "active" : ""}" data-tab="summary">Review summary</button><button class="detail-tab ${activeTab === "documents" ? "active" : ""}" data-tab="documents">Documents <span class="tab-count">${documentCount}</span></button><button class="detail-tab ${activeTab === "activity" ? "active" : ""}" data-tab="activity">Activity <span class="tab-count">${bill.activity.length + bill.comments.length}</span></button></div>
    <div class="detail-body"><div class="detail-content-layout"><main class="detail-main-pane">${body}</main><aside class="comments-panel">${renderComments(bill)}</aside></div></div>
    ${renderDecision(bill)}`;
  panel.querySelectorAll("[data-tab]").forEach((tab) => tab.addEventListener("click", () => { activeTab = tab.dataset.tab; renderDetail(); }));
  panel.querySelectorAll("[data-show-tab]").forEach((button) => button.addEventListener("click", () => { activeTab = button.dataset.showTab; renderDetail(); }));
  panel.querySelectorAll("[data-action]").forEach((button) => button.addEventListener("click", async () => handleAction(button.dataset.action, button.dataset.file, button.dataset.documentId, button)));
  panel.querySelectorAll("[data-required-document-id]").forEach((input) => input.addEventListener("change", uploadRequiredDocument));
}

function render() {
  if (!activeUser) return;
  const titles = { queue: ["My queue", "Review, verify, and move bills through the approval chain."], all: ["All bills", "Track bill records across review, correction, and submission."], returned: ["Returned for changes", "Bills returned to an earlier desk in the approval chain."], completed: ["Completed", "Bills that have cleared the approval route."], reports: ["Reports", "A live register view across every bill in the workflow."], settings: ["Workflow settings", "Approval route configured for the bill verification process."], users: ["User management", "Manage sign-in accounts and available workflow roles."] };
  const [title, description] = titles[currentView] || titles.queue;
  const routeSettingsView = currentView === "settings" && isMaster();
  document.querySelector("#app-shell").classList.toggle("management-mode", currentView === "users" || routeSettingsView);
  document.querySelector("#workflow-view").hidden = currentView === "users" || routeSettingsView;
  document.querySelector("#users-view").hidden = currentView !== "users";
  document.querySelector("#route-settings-view").hidden = !routeSettingsView;
  document.querySelector(".master-nav-item").hidden = !isMaster();
  document.querySelector("#profile-button .profile-copy strong").textContent = activeUser.name;
  document.querySelector("#profile-button .profile-copy small").textContent = state.role;
  document.querySelector("#profile-button .avatar").textContent = activeUser.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  document.querySelector("#breadcrumb-current").textContent = title;
  document.querySelector("#current-role").textContent = state.role.toUpperCase();
  if (currentView !== "users" && !routeSettingsView) {
    document.querySelector("#page-title").innerHTML = `${title}<span class="title-period">.</span>`;
    document.querySelector("#page-description").textContent = description;
    document.querySelector("#list-title").textContent = currentView === "queue" ? "Assigned to me" : title;
  }
  if (currentView === "users" && isMaster()) {
    if (!pendingRequestRefresh) pendingRequestRefresh = setInterval(loadPendingRequests, 10000);
  } else if (pendingRequestRefresh) {
    clearInterval(pendingRequestRefresh);
    pendingRequestRefresh = null;
  }
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === currentView));
  renderList();
  renderDetail();
  if (currentView === "users" && isMaster()) renderUserManagement();
  if (routeSettingsView) renderApprovalRouteSettings();
}

function renderUserManagement() {
  const users = authData.users;
  document.querySelector("#user-count").textContent = `${users.length} account${users.length === 1 ? "" : "s"}`;
  document.querySelector("#user-table-body").innerHTML = users.length ? users.map((user) => `
    <tr>
      <td><strong>${escapeHtml(user.name)}</strong>${user.id === activeUser.id ? '<span class="you-badge">YOU</span>' : ""}</td>
      <td><code>${escapeHtml(user.username)}</code></td>
      <td><span class="table-role">${escapeHtml(user.role)}</span></td>
      <td class="table-actions"><button data-user-action="edit" data-user-id="${escapeHtml(user.id)}">Edit</button><button class="table-delete" data-user-action="delete" data-user-id="${escapeHtml(user.id)}" ${user.id === activeUser.id ? "disabled" : ""}>Delete</button></td>
    </tr>`).join("") : '<tr><td colspan="4" class="table-empty">No user accounts yet.</td></tr>';
  document.querySelector("#role-card-grid").innerHTML = authData.roles.map((role) => {
    const assignedCount = users.filter((user) => user.role === role.name).length;
    const isMasterRole = role.name === "Master User";
    return `<article class="role-card"><div><strong>${escapeHtml(role.name)}</strong><small>${role.stage === null ? "Master access · all bills" : `Workflow stage · ${escapeHtml(STAGES[role.stage] || "Unassigned")}`}</small></div><div class="role-card-footer"><span>${assignedCount} assigned account${assignedCount === 1 ? "" : "s"}</span><div class="role-card-actions"><button class="role-rename" data-role-action="rename" data-role-name="${escapeHtml(role.name)}" ${isMasterRole ? "disabled" : ""}>Rename</button><button class="role-remove" data-role-action="delete" data-role-name="${escapeHtml(role.name)}" ${role.builtIn || assignedCount ? "disabled" : ""}>Remove</button></div></div></article>`;
  }).join("");
  loadPendingRequests();
}

async function loadPendingRequests() {
  const list = document.querySelector("#pending-login-list");
  if (!list || !isMaster()) return;
  try {
    const result = await apiRequest("pending-requests");
    list.innerHTML = result.requests.length ? result.requests.map((request) => `
      <article class="pending-login-row">
        <div><strong>${escapeHtml(request.name)}</strong><small>${escapeHtml(request.username)} · ${escapeHtml(request.role)} · ${escapeHtml(displayTimestamp(request.requested_at))}</small></div>
        <div class="pending-login-actions"><button class="button button-primary" data-login-decision="approve" data-request-id="${escapeHtml(request.request_id)}">Approve</button><button class="button button-secondary" data-login-decision="deny" data-request-id="${escapeHtml(request.request_id)}">Deny</button></div>
      </article>`).join("") : '<p class="table-empty">No sign-in requests waiting for approval.</p>';
  } catch (error) {
    list.innerHTML = `<p class="table-empty">Could not load sign-in requests: ${escapeHtml(error.message || "server error")}</p>`;
  }
}

document.querySelector("#pending-login-list").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-login-decision]");
  if (!button || !isMaster()) return;
  button.disabled = true;
  try {
    await apiRequest("review-request", {
      method: "POST",
      body: { requestId: button.dataset.requestId, decision: button.dataset.loginDecision }
    });
    showToast(button.dataset.loginDecision === "approve" ? "Sign-in request approved." : "Sign-in request denied.");
    await loadPendingRequests();
  } catch (error) {
    button.disabled = false;
    showToast(`Could not review sign-in request: ${error.message || "server error"}.`, true);
  }
});
document.querySelector("#refresh-login-requests").addEventListener("click", loadPendingRequests);

function renderApprovalRouteSettings() {
  const list = document.querySelector("#approval-route-list");
  list.innerHTML = routeDraft.map((stage, index) => `
    <div class="route-stage-row">
      <span class="route-stage-position">${String(index + 1).padStart(2, "0")}</span>
      <div class="route-stage-copy"><input data-route-name="${index}" maxlength="60" aria-label="Approval stage ${index + 1} name" value="${escapeHtml(stage.name)}"><small>${index === 0 ? "First stage after opening desks · fixed position" : `Sequential approval · stage ${index + 1}`}</small></div>
      <div class="route-stage-actions">
        <button type="button" data-route-move="up" data-route-index="${index}" aria-label="Move ${escapeHtml(stage.name)} up" ${index <= 1 ? "disabled" : ""}>↑</button>
        <button type="button" data-route-move="down" data-route-index="${index}" aria-label="Move ${escapeHtml(stage.name)} down" ${index === 0 || index === routeDraft.length - 1 ? "disabled" : ""}>↓</button>
      </div>
    </div>`).join("");
  list.querySelectorAll("[data-route-name]").forEach((input) => input.addEventListener("input", () => {
    routeDraft[Number(input.dataset.routeName)].name = input.value;
  }));
  list.querySelectorAll("[data-route-move]").forEach((button) => button.addEventListener("click", () => {
    const index = Number(button.dataset.routeIndex);
    const nextIndex = index + (button.dataset.routeMove === "up" ? -1 : 1);
    if (nextIndex < 1 || nextIndex >= routeDraft.length) return;
    [routeDraft[index], routeDraft[nextIndex]] = [routeDraft[nextIndex], routeDraft[index]];
    renderApprovalRouteSettings();
  }));
}

function openApprovalRouteSettings() {
  routeDraft = STAGES.slice(APPROVAL_STAGE_START).map((name, offset) => ({ name, originalIndex: APPROVAL_STAGE_START + offset, reviewer: stageReviewers[APPROVAL_STAGE_START + offset] }));
  currentView = "settings";
}

async function saveApprovalRoute() {
  if (!isMaster()) {
    showToast("Only Master User can change the approval route.", true);
    return;
  }
  const names = routeDraft.map((stage) => stage.name.trim());
  const uniqueNames = new Set([...OPENING_STAGES, ...names].map((name) => name.trim().toLocaleLowerCase()));
  if (names.some((name) => !name) || uniqueNames.size !== OPENING_STAGES.length + names.length) {
    showToast("Enter a name for every stage and make sure each name is unique.", true);
    return;
  }

  const stageIndexMap = new Map(routeDraft.map((stage, index) => [stage.originalIndex, APPROVAL_STAGE_START + index]));
  const reviewers = [...stageReviewers.slice(0, APPROVAL_STAGE_START), ...routeDraft.map((stage) => stage.reviewer)];
  const remapStage = (stage) => Number.isInteger(stage) ? (stageIndexMap.get(stage) ?? stage) : stage;
  let updatedState;
  try {
    updatedState = JSON.parse(JSON.stringify(state));
    updatedState.bills.forEach((bill) => {
      bill.stage = remapStage(bill.stage);
      if (bill.returnTarget !== undefined) bill.returnTarget = remapStage(bill.returnTarget);
      if (bill.returnRequest) {
        bill.returnRequest.returnedByStage = remapStage(bill.returnRequest.returnedByStage);
        bill.returnRequest.correctionStage = remapStage(bill.returnRequest.correctionStage);
      }
      if (bill.changeRequest) {
        bill.changeRequest.requestedByStage = remapStage(bill.changeRequest.requestedByStage);
        bill.changeRequest.targetStage = remapStage(bill.changeRequest.targetStage);
      }
    });
    const updatedAuthData = {
      ...authData,
      roles: authData.roles.map((role) => ({ ...role, stage: remapStage(role.stage) }))
    };
    await stateSaveQueue;
    const result = await apiRequest("save-route", {
      method: "POST",
      body: {
        route: { stages: names, reviewers: reviewers.slice(APPROVAL_STAGE_START) },
        state: updatedState,
        roles: updatedAuthData.roles,
        version: stateVersion
      }
    });
    state = updatedState;
    authData = updatedAuthData;
    stateVersion = Number(result.version);
    STAGES = [...OPENING_STAGES, ...names];
    stageReviewers = reviewers;
    routeDraft = STAGES.slice(APPROVAL_STAGE_START).map((name, offset) => ({ name, originalIndex: APPROVAL_STAGE_START + offset, reviewer: stageReviewers[APPROVAL_STAGE_START + offset] }));
    render();
    showToast("Approval route saved. Existing assignments are preserved.");
  } catch (error) {
    showToast(`Could not save the approval route: ${error.message || "server error"}.`, true);
  }
}

function showAuthScreen() {
  document.querySelector("#app-shell").hidden = true;
  document.querySelector("#auth-screen").hidden = false;
  document.querySelector("#setup-form").hidden = !needsSetup;
  document.querySelector("#login-form").hidden = needsSetup;
  document.querySelector("#auth-title").textContent = needsSetup ? "Create your master account." : "Sign in to E-Office.";
  document.querySelector("#auth-intro").textContent = needsSetup ? "Create the first administrator account using the one-time setup token configured on the server." : "Every sign-in requires Master User approval.";
  document.querySelector(".auth-notice").textContent = needsSetup
    ? "First-time setup is only available with the private one-time token in the server configuration."
    : "Your credentials are verified on the server. Access is granted only after a Master User approves the request.";
  if (needsSetup) document.querySelector("#setup-name").focus();
  else document.querySelector("#login-username").focus();
}

function enterApp(user) {
  activeUser = user;
  state.role = user.role;
  if (pendingApprovalTimer) {
    clearInterval(pendingApprovalTimer);
    pendingApprovalTimer = null;
  }
  currentView = "queue";
  const first = state.bills.find(isMine);
  if (first) selectedId = first.id;
  document.querySelector("#auth-screen").hidden = true;
  document.querySelector("#app-shell").hidden = false;
  render();
}

async function logout() {
  try {
    if (csrfToken) await apiRequest("logout", { method: "POST", body: {} });
  } catch (error) {
    showToast(`Could not sign out securely: ${error.message || "server error"}.`, true);
    return;
  }
  activeUser = null;
  csrfToken = "";
  document.querySelector("#login-form").reset();
  document.querySelector("#login-error").textContent = "";
  showAuthScreen();
}

async function initializeAccess() {
  try {
    const status = await apiRequest("status");
    needsSetup = status.needsSetup === true;
    if (needsSetup) {
      showAuthScreen();
      return;
    }
    const data = await apiRequest("session");
    applyServerData(data);
    enterApp(data.user);
  } catch (error) {
    if (!/sign in is required|session has expired/i.test(error.message || "")) {
      document.querySelector("#login-error").textContent = error.message || "The secure sign-in service is unavailable.";
    }
    showAuthScreen();
  }
}

function populateRoleSelect(select) {
  select.innerHTML = authData.roles.map((role) => `<option value="${escapeHtml(role.name)}">${escapeHtml(role.name)}</option>`).join("");
}

function openUserForm(user = null) {
  const form = document.querySelector("#user-form");
  form.reset();
  document.querySelector("#user-record-id").value = user?.id || "";
  document.querySelector("#user-modal-title").textContent = user ? "Edit user" : "Add a user";
  document.querySelector("#user-name").value = user?.name || "";
  document.querySelector("#user-username").value = user?.username || "";
  document.querySelector("#user-username").disabled = Boolean(user && user.id === activeUser.id);
  populateRoleSelect(document.querySelector("#user-role"));
  if (user) document.querySelector("#user-role").value = user.role;
  const passwordInput = document.querySelector("#user-password");
  passwordInput.required = !user;
  passwordInput.value = "";
  passwordInput.placeholder = user ? "Leave blank to keep current password" : "";
  document.querySelector("#user-password-required").hidden = Boolean(user);
  document.querySelector("#user-password-hint").textContent = user ? "Leave blank to keep the current password, or enter a new one (12+ characters)." : "Use at least 12 characters.";
  document.querySelector("#user-modal").showModal();
}

function openRoleForm(role = null) {
  const form = document.querySelector("#role-form");
  form.reset();
  document.querySelector("#role-original-name").value = role?.name || "";
  document.querySelector("#role-modal-title").textContent = role ? "Rename role" : "Add workflow role";
  document.querySelector("#role-modal-intro").textContent = role ? "The role will keep its workflow stage and all assigned users." : "Choose the workflow stage this role is responsible for reviewing.";
  document.querySelector("#new-role-name").value = role?.name || "";
  const stageSelect = document.querySelector("#new-role-stage");
  stageSelect.innerHTML = STAGES.map((stage, index) => `<option value="${index}">${escapeHtml(stage)}</option>`).join("");
  if (role) stageSelect.value = String(role.stage);
  stageSelect.disabled = Boolean(role);
  document.querySelector("#save-role-button").textContent = role ? "Save role name" : "Add role";
  document.querySelector("#role-modal").showModal();
}

document.querySelector("#setup-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = document.querySelector("#setup-name").value.trim();
  const username = document.querySelector("#setup-username").value.trim();
  const password = document.querySelector("#setup-password").value;
  const confirmation = document.querySelector("#setup-confirm-password").value;
  const bootstrapToken = document.querySelector("#setup-token").value.trim();
  const errorElement = document.querySelector("#setup-error");
  errorElement.textContent = "";
  if (!name || username.length < 3 || password.length < 12 || !bootstrapToken) {
    errorElement.textContent = "Enter your name, a user ID with at least 3 characters, a password with at least 12 characters, and the one-time setup token.";
    return;
  }
  if (password !== confirmation) {
    errorElement.textContent = "The passwords do not match.";
    return;
  }
  try {
    const data = await apiRequest("setup", {
      method: "POST",
      csrf: false,
      body: {
        bootstrapToken,
        name,
        username,
        password,
        roles: DEFAULT_ROLES,
        route: { stages: savedApprovalRoute.names, reviewers: savedApprovalRoute.reviewers },
        state: { bills: [], role: "Master User" }
      }
    });
    document.querySelector("#setup-form").reset();
    applyServerData(data);
    enterApp(data.user);
  } catch (error) {
    errorElement.textContent = error.message || "Could not create the master account.";
  }
});

document.querySelector("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const username = document.querySelector("#login-username").value.trim().toLocaleLowerCase();
  const password = document.querySelector("#login-password").value;
  const errorElement = document.querySelector("#login-error");
  errorElement.textContent = "";
  const button = event.currentTarget.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const request = await apiRequest("login-request", {
      method: "POST",
      csrf: false,
      body: { username, password }
    });
    document.querySelector("#login-password").value = "";
    errorElement.textContent = request.message;
    const started = Date.now();
    pendingApprovalTimer = setInterval(async () => {
      if (Date.now() - started > 10 * 60 * 1000) {
        clearInterval(pendingApprovalTimer);
        pendingApprovalTimer = null;
        button.disabled = false;
        errorElement.textContent = "This sign-in request expired. Please sign in again.";
        return;
      }
      try {
        const status = await apiRequest("request-status", {
          method: "POST",
          csrf: false,
          body: { requestId: request.requestId, requestToken: request.requestToken }
        });
        if (status.status === "approved") {
          clearInterval(pendingApprovalTimer);
          pendingApprovalTimer = null;
          applyServerData(status);
          enterApp(status.user);
        } else if (status.status === "denied" || status.status === "expired") {
          clearInterval(pendingApprovalTimer);
          pendingApprovalTimer = null;
          button.disabled = false;
          errorElement.textContent = status.status === "denied" ? "The Master User denied this sign-in request." : "This sign-in request expired. Please sign in again.";
        }
      } catch (error) {
        clearInterval(pendingApprovalTimer);
        pendingApprovalTimer = null;
        button.disabled = false;
        errorElement.textContent = error.message || "Could not check the sign-in approval status.";
      }
    }, 3000);
  } catch (error) {
    errorElement.textContent = error.message || "Could not verify this account.";
    button.disabled = false;
  }
});

document.querySelector("#user-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!isMaster()) return;
  const userId = document.querySelector("#user-record-id").value;
  const existingUser = authData.users.find((user) => user.id === userId);
  const name = document.querySelector("#user-name").value.trim();
  const username = document.querySelector("#user-username").value.trim();
  const role = document.querySelector("#user-role").value;
  const password = document.querySelector("#user-password").value;
  if (!name || username.length < 3 || !authData.roles.some((item) => item.name === role)) {
    showToast("Enter a name, valid user ID, and an available role.", true);
    return;
  }
  if ((!existingUser && password.length < 12) || (password && password.length < 12)) {
    showToast("Passwords must contain at least 12 characters.", true);
    return;
  }
  try {
    const result = await apiRequest("save-user", {
      method: "POST",
      body: { id: userId, name, username, role, password }
    });
    authData.users = result.users;
    activeUser = authData.users.find((user) => user.id === activeUser.id) || activeUser;
    state.role = activeUser.role;
    if (activeUser.role !== "Master User" && currentView === "users") currentView = "queue";
    document.querySelector("#user-modal").close();
    render();
    showToast(existingUser ? "User account updated." : "User account created.");
  } catch (error) { showToast(`Could not save this user: ${error.message || "server error"}.`, true); }
});

document.querySelector("#role-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!isMaster()) return;
  const originalName = document.querySelector("#role-original-name").value;
  const existingRole = authData.roles.find((role) => role.name === originalName);
  const name = document.querySelector("#new-role-name").value.trim();
  const stage = Number(document.querySelector("#new-role-stage").value);
  if (!name || (!existingRole && name.toLocaleLowerCase() === "master user") || (existingRole && existingRole.name === "Master User") || !Number.isInteger(stage) || stage < 0 || stage >= STAGES.length) {
    showToast("Enter a role name and select a valid workflow stage.", true);
    return;
  }
  if (authData.roles.some((role) => role.name !== originalName && role.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    showToast("That role already exists.", true);
    return;
  }
  const updatedRoles = [...authData.roles];
  const extras = {};
  if (existingRole) {
    Object.assign(extras, { renameFrom: originalName, renameTo: name });
    updatedRoles[updatedRoles.indexOf(existingRole)] = { ...existingRole, name };
  } else {
    updatedRoles.push({ name, stage, builtIn: false });
  }
  try {
    const result = await apiRequest("save-roles", {
      method: "POST",
      body: { roles: updatedRoles, ...extras }
    });
    authData.roles = result.roles;
    authData.users = result.users;
  } catch (error) {
    showToast(`Could not save roles: ${error.message || "server error"}.`, true);
    return;
  }
  if (existingRole && activeUser.role === originalName) {
    activeUser = authData.users.find((user) => user.id === activeUser.id) || { ...activeUser, role: name };
    state.role = name;
  }
  document.querySelector("#role-modal").close();
  render();
  showToast(existingRole ? `Role renamed to "${name}".` : `Role "${name}" added.`);
});

document.querySelector("#user-table-body").addEventListener("click", (event) => {
  const button = event.target.closest("[data-user-action]");
  if (!button || !isMaster()) return;
  const user = authData.users.find((item) => item.id === button.dataset.userId);
  if (!user) return;
  if (button.dataset.userAction === "edit") openUserForm(user);
  if (button.dataset.userAction === "delete") {
    if (user.id === activeUser.id) {
      showToast("You cannot delete the account currently signed in.", true);
      return;
    }
    if (user.role === "Master User" && !authData.users.some((item) => item.id !== user.id && item.role === "Master User")) {
      showToast("At least one Master User account must remain.", true);
      return;
    }
    if (!window.confirm(`Delete the account for ${user.name}?`)) return;
    apiRequest("delete-user", { method: "POST", body: { id: user.id } }).then((result) => {
      authData.users = result.users;
      render();
      showToast("User account deleted.");
    }).catch((error) => {
      showToast(`Could not delete user: ${error.message || "server error"}.`, true);
    });
  }
});

document.querySelector("#role-card-grid").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-role-action]");
  if (!button || !isMaster()) return;
  const role = authData.roles.find((item) => item.name === button.dataset.roleName);
  if (!role) return;
  if (button.dataset.roleAction === "rename") {
    if (role.name === "Master User") {
      showToast("The Master User role cannot be renamed.", true);
      return;
    }
    openRoleForm(role);
    return;
  }
  if (button.dataset.roleAction !== "delete") return;
  if (role.builtIn || authData.users.some((user) => user.role === role.name)) {
    showToast("A built-in role or a role assigned to a user cannot be removed.", true);
    return;
  }
  try {
    const updatedRoles = authData.roles.filter((item) => item.name !== role.name);
    const result = await apiRequest("save-roles", {
      method: "POST",
      body: { roles: updatedRoles, deleteRole: role.name }
    });
    authData.roles = result.roles;
    authData.users = result.users;
  } catch (error) {
    showToast(`Could not remove role: ${error.message || "server error"}.`, true);
    return;
  }
  render();
  showToast(`Role "${role.name}" removed.`);
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
document.querySelector("#add-user-button").addEventListener("click", () => { if (isMaster()) openUserForm(); });
document.querySelector("#add-role-button").addEventListener("click", () => { if (isMaster()) openRoleForm(); });
document.querySelector("#logout-button").addEventListener("click", logout);

function showToast(message, isError = false) {
  const toast = document.createElement("div");
  toast.className = `toast ${isError ? "error" : ""}`;
  toast.textContent = message;
  document.querySelector("#toast-region").append(toast);
  setTimeout(() => toast.remove(), 3400);
}

function addActivity(bill, stage, detail) {
  bill.activity.unshift({ stage, detail, actor: `${state.role} · ${currentUserName()}`, time: nowTimestamp(), done: true });
  bill.age = "Just now";
  bill.received = "Just now";
}

async function uploadRequiredDocument(event) {
  const input = event.currentTarget;
  const file = input.files?.[0];
  const bill = getBill();
  const document = REQUIRED_DOCUMENTS.find((item) => item.id === input.dataset.requiredDocumentId);
  if (!file || !bill || !document) return;
  if (!isMaster()) {
    showToast("Only the Master User can upload files directly in the document checklist.", true);
    input.value = "";
    return;
  }
  const allowedExtension = /\.(pdf|docx?|xlsx?|csv|txt|jpe?g|png)$/i;
  if (!allowedExtension.test(file.name) || file.size > 15 * 1024 * 1024) {
    showToast(`${file.name} is unsupported or exceeds the 15 MB limit.`, true);
    input.value = "";
    return;
  }
  const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const metadata = { id, name: file.name, size: file.size, type: file.type || "application/octet-stream", uploadedBy: currentUserName(), uploadedByRole: state.role, uploadedAt: nowTimestamp() };
  const existingFile = bill.requiredDocumentFiles?.[document.id];
  let cleanupError = null;
  let storedDocument;
  try {
    storedDocument = await saveDocumentFile({ ...metadata, billId: bill.id, requiredDocumentId: document.id, blob: file });
  } catch (error) {
    showToast(`Could not store ${file.name}: ${error.message || "browser storage error"}.`, true);
    input.value = "";
    return;
  }
  bill.requiredDocumentFiles ||= {};
  bill.requiredDocumentFiles[document.id] = storedDocument;
  addActivity(bill, `Required document uploaded · ${document.name}`, `${file.name} uploaded by ${state.role}.`);
  if (!await persist()) {
    try { await deleteDocumentFile(storedDocument.id); }
    catch (error) { showToast(`Could not clean up the unsaved upload: ${error.message || "server error"}.`, true); }
    return;
  }
  if (existingFile) {
    try {
      await deleteDocumentFile(existingFile.id);
    } catch (error) {
      cleanupError = error;
    }
  }
  input.value = "";
  renderDetail();
  if (cleanupError) showToast(`${document.name} uploaded, but the previous file could not be removed: ${cleanupError.message || "browser storage error"}.`, true);
  else showToast(`${document.name} uploaded.`);
}

async function downloadBillFile(bill, documentId) {
  const requiredFiles = Object.values(bill.requiredDocumentFiles || {});
  if (![...(bill.uploadedDocuments || []), ...requiredFiles].some((file) => file.id === documentId)) { showToast("This file is not attached to the selected bill.", true); return; }
  try {
    const record = await getDocumentFile(documentId);
    if (!record || record.billId !== bill.id) { showToast("The stored file could not be found.", true); return; }
    const url = URL.createObjectURL(record.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = record.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    showToast(`Could not retrieve this document: ${error.message || "browser storage error"}.`, true);
  }
 }

async function openDocumentPreview(bill, fileName, documentId, documentLabel, documentMeta) {
  const modal = document.querySelector("#document-preview-modal");
  const frame = document.querySelector("#document-preview-frame");
  const title = document.querySelector("#document-preview-title");
  const meta = document.querySelector("#document-preview-meta");
  title.textContent = documentLabel || fileName || "Document";
  meta.textContent = documentMeta || "Bill supporting document";
  frame.innerHTML = '<div class="document-preview-empty">Loading document preview...</div>';
  modal.dataset.documentId = documentId || "";
  modal.dataset.fileName = fileName || documentLabel || "bill-document";

  if (documentId) {
    try {
      const record = await getDocumentFile(documentId);
      if (!record || record.billId !== bill.id) throw new Error("The stored file could not be found.");
      if (record.blob.type.startsWith("image/") || record.blob.type === "application/pdf") {
        const url = URL.createObjectURL(record.blob);
        frame.innerHTML = `<iframe title="${escapeHtml(record.name)} preview" src="${escapeHtml(url)}"></iframe>`;
        modal.dataset.previewUrl = url;
      } else {
        frame.innerHTML = '<div class="document-preview-empty"><div><strong>Preview unavailable</strong><br>This file type can still be downloaded.</div></div>';
      }
    } catch (error) {
      frame.innerHTML = `<div class="document-preview-empty">${escapeHtml(error.message || "Could not load document preview.")}</div>`;
    }
  } else {
    const previewHtml = `<html><head><title>${escapeHtml(documentLabel || fileName)}</title><style>body{font-family:Arial,sans-serif;margin:42px;color:#273932}h1{font-size:24px;border-bottom:1px solid #dfe7e2;padding-bottom:12px}.meta{color:#728078;font-size:14px}.body{margin-top:30px;line-height:1.7}.stamp{margin-top:40px;padding:12px;border:1px solid #dfe7e2;background:#f7faf8}</style></head><body><h1>${escapeHtml(documentLabel || fileName)}</h1><p class="meta">${escapeHtml(documentMeta || "")}</p><div class="body">KBP E-Office supporting bill document.<br>Bill reference: ${escapeHtml(bill.id)}<br>Client: ${escapeHtml(bill.vendor)}<br>Invoice: ${escapeHtml(bill.invoice)}</div><div class="stamp">Server-stored bill document</div></body></html>`;
    frame.innerHTML = `<iframe title="${escapeHtml(documentLabel || fileName)} preview" srcdoc="${escapeHtml(previewHtml)}"></iframe>`;
  }
  modal.showModal();
}

document.querySelector("#close-document-preview").addEventListener("click", () => document.querySelector("#document-preview-modal").close());
document.querySelector("#close-document-preview-action").addEventListener("click", () => document.querySelector("#document-preview-modal").close());
document.querySelector("#download-document-preview").addEventListener("click", () => {
  const modal = document.querySelector("#document-preview-modal");
  const bill = getBill();
  if (modal.dataset.documentId) downloadBillFile(bill, modal.dataset.documentId);
  else {
    const title = modal.dataset.fileName || "bill-document";
    const html = `<html><body style="font-family:Arial;padding:40px"><h1>${escapeHtml(title)}</h1><p>Bill reference: ${escapeHtml(bill.id)}</p><p>Client: ${escapeHtml(bill.vendor)}</p><p>Invoice: ${escapeHtml(bill.invoice)}</p></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.replace(/\.[^.]+$/, "") || "bill-document"}-preview.html`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
});

function openMasterEdit(bill) {
  document.querySelector("#edit-vendor").value = bill.vendor;
  document.querySelector("#edit-amount").value = bill.amount;
  document.querySelector("#edit-invoice").value = bill.invoice;
  document.querySelector("#edit-department").value = bill.department || "";
  document.querySelector("#edit-stage").innerHTML = STAGES.map((stage, index) => `<option value="${index}">${escapeHtml(stage)}</option>`).join("");
  document.querySelector("#edit-stage").value = String(bill.stage);
  document.querySelector("#edit-status").value = bill.status;
  document.querySelector("#master-edit-modal").showModal();
}

document.querySelector("#save-master-edit").addEventListener("click", async () => {
  const bill = getBill();
  const vendor = document.querySelector("#edit-vendor").value.trim();
  const invoice = document.querySelector("#edit-invoice").value.trim();
  const amount = Number(document.querySelector("#edit-amount").value);
  if (!bill || !vendor || !invoice || !Number.isFinite(amount) || amount < 0) {
    showToast("Enter valid client, invoice, and amount values.", true);
    return;
  }
  bill.vendor = vendor;
  bill.amount = amount;
  bill.invoice = invoice;
  bill.department = document.querySelector("#edit-department").value.trim();
  bill.stage = Number(document.querySelector("#edit-stage").value);
  bill.status = document.querySelector("#edit-status").value;
  addActivity(bill, "Master record edit", `Bill record edited by Master User · ${state.role}.`);
  if (!await persist()) return;
  document.querySelector("#master-edit-modal").close();
  render();
  showToast("Bill record updated by Master User.");
});

document.querySelector("#confirm-master-delete").addEventListener("click", async () => {
  const bill = getBill();
  if (!bill || !isMaster()) return;
  const billId = bill.id;
  state.bills = state.bills.filter((item) => item.id !== billId);
  selectedId = state.bills[0]?.id || null;
  if (!await persist()) return;
  document.querySelector("#master-delete-modal").close();
  render();
  showToast("Bill record and server-stored documents deleted.");
});

async function handleAction(action, file, documentId, button) {
  const bill = getBill();
  if (action === "copy") {
    navigator.clipboard?.writeText(bill.id).then(() => showToast("Bill reference copied.")).catch(() => showToast(bill.id));
    if (!navigator.clipboard) showToast(bill.id);
    return;
  }
  if (action === "preview-document") {
    openDocumentPreview(bill, file, documentId, button?.dataset.documentName, button?.dataset.documentMeta);
    return;
  }
  if (action === "download-comments") { downloadComments(bill); return; }
  if (action === "download-bill-file") { downloadBillFile(bill, documentId); return; }
  if (action === "edit-bill" && isMaster()) { openMasterEdit(bill); return; }
  if (action === "delete-bill" && isMaster()) { document.querySelector("#master-delete-modal").showModal(); return; }
  if (action === "delete-comment" && isMaster()) {
    const index = Number(button?.dataset.commentIndex);
    if (Number.isInteger(index) && bill.comments[index]) {
      bill.comments.splice(index, 1);
      if (await persist()) { renderDetail(); showToast("Comment deleted."); }
    }
    return;
  }
  if (action === "delete-document" && isMaster() && documentId) {
    bill.uploadedDocuments = (bill.uploadedDocuments || []).filter((item) => item.id !== documentId);
    const requiredDocumentFiles = Object.fromEntries(Object.entries(bill.requiredDocumentFiles || {}).filter(([, file]) => file.id !== documentId));
    if (Object.keys(requiredDocumentFiles).length) bill.requiredDocumentFiles = requiredDocumentFiles;
    else delete bill.requiredDocumentFiles;
    if (!await persist()) return;
    try {
      await deleteDocumentFile(documentId);
      renderDetail();
      showToast("Uploaded document deleted.");
    } catch (error) {
      renderDetail();
      showToast(`Document was removed from the bill, but server cleanup failed: ${error.message || "server error"}.`, true);
    }
    return;
  }
  if (action === "delete-document" && isMaster()) {
    const documentIndex = Number(button?.dataset.documentIndex);
    if (Number.isInteger(documentIndex)) {
      bill.hiddenDocuments ||= [];
      if (!bill.hiddenDocuments.includes(documentIndex)) bill.hiddenDocuments.push(documentIndex);
      if (await persist()) { renderDetail(); showToast("Supporting document deleted."); }
    }
    return;
  }
  if (!isMine(bill)) { showToast("Switch to the assigned desk before taking action.", true); return; }
  if (action === "forward") openActionCommentModal(bill, "forward");
  if (action === "return") openReturnDialog(bill);
  if (action === "request-change") openChangeRequestDialog(bill);
  if (action === "resolve-change") openActionCommentModal(bill, "resolve-change");
  if (action === "send-returner") openActionCommentModal(bill, "send-returner");
}

function openActionCommentModal(bill, action) {
  const titles = {
    forward: ["Forward bill", "A comment is required before the bill moves to the next reviewer."],
    "resolve-change": ["Complete change request", "Add the correction or review observation before sending the bill back."],
    "send-returner": ["Resubmit corrected bill", "Add a completion observation before sending the bill back to the returner."]
  };
  const [title, intro] = titles[action] || ["Add a comment", "Add an observation before completing this workflow action."];
  document.querySelector("#action-comment-title").textContent = title;
  document.querySelector("#action-comment-intro").textContent = intro;
  document.querySelector("#action-comment").value = "";
  document.querySelector("#action-attachments").value = "";
  document.querySelector("#action-comment-modal").dataset.action = action;
  document.querySelector("#action-comment-modal").showModal();
  document.querySelector("#action-comment").focus();
}

document.querySelector("#confirm-action-comment").addEventListener("click", async () => {
  const modal = document.querySelector("#action-comment-modal");
  const note = document.querySelector("#action-comment").value.trim();
  if (!note) {
    showToast("A comment is required before completing this action.", true);
    document.querySelector("#action-comment").focus();
    return;
  }
  const bill = getBill();
  const action = modal.dataset.action;
  let attachments;
  try {
    attachments = await saveActionAttachments(bill, document.querySelector("#action-attachments").files);
  } catch (error) {
    showToast(`Could not attach files: ${error.message || "storage error"}.`, true);
    return;
  }
  modal.close();
  let saved = true;
  if (action === "forward") saved = await forwardBill(bill, note, attachments);
  else if (action === "resolve-change") saved = await resolveChangeRequest(bill, note, attachments);
  else if (action === "send-returner") saved = await sendReturnedToSender(bill, note, attachments);
  if (!saved) await cleanupActionAttachments(attachments);
});

function openChangeRequestDialog(bill) {
  const isReturnedCorrection = bill.status === "returned";
  const targetSelect = document.querySelector("#change-target");
  targetSelect.innerHTML = STAGES.slice(0, -1).map((stage, index) => ({ stage, index }))
    .filter(({ index }) => index !== bill.stage)
    .map(({ stage, index }) => `<option value="${index}">${escapeHtml(stage)} · ${escapeHtml(getStageReviewer(index))}</option>`)
    .join("");
  document.querySelector("#change-modal-title").textContent = isReturnedCorrection ? "Send to another department" : "Request a specific change";
  document.querySelector("#change-modal-intro").textContent = isReturnedCorrection ? "Route this corrected bill to another desk for approval or noting. After its review, it returns to your correction desk." : "Route the bill to the desk that can make the required correction. Once done, it returns to your desk to continue the approval route.";
  document.querySelector("#change-purpose").value = isReturnedCorrection ? "Approval" : "Correction / noting";
  document.querySelector("#change-reason").value = "";
  document.querySelector("#change-attachments").value = "";
  document.querySelector("#request-change-modal").showModal();
}

document.querySelector("#confirm-change-request").addEventListener("click", async () => {
  const bill = getBill();
  const reason = document.querySelector("#change-reason").value.trim();
  if (!reason) { showToast("Describe the specific change before sending the request.", true); document.querySelector("#change-reason").focus(); return; }
  const targetStage = Number(document.querySelector("#change-target").value);
  if (targetStage === bill.stage || !Number.isInteger(targetStage)) { showToast("Choose a different department for the requested change.", true); return; }
  let attachments;
  try {
    attachments = await saveActionAttachments(bill, document.querySelector("#change-attachments").files);
  } catch (error) {
    showToast(`Could not attach files: ${error.message || "storage error"}.`, true);
    return;
  }
  const requestingStage = bill.stage;
  const requesterRole = state.role;
  const reviewer = getStageReviewer(targetStage);
  const returnToStatus = bill.status === "returned" ? "returned" : "pending";
  const purpose = document.querySelector("#change-purpose").value;
  bill.status = "changes-requested";
  bill.stage = targetStage;
  bill.changeRequest = { requestedByStage: requestingStage, requestedByRole: requesterRole, requestedByName: currentUserName(), targetStage, assignedTo: reviewer, purpose, returnToStatus, note: reason, requestedAt: nowTimestamp() };
  bill.comments.unshift({ initials: currentUserName().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(), name: currentUserName(), role: requesterRole, time: nowTimestamp(), text: `${purpose} requested from ${getStageLabel(targetStage)}: ${reason}`, attachments, avatarClass: "avatar-olive" });
  addActivity(bill, `${purpose} requested from ${getStageLabel(targetStage)}`, reason);
  if (!await persist()) {
    await cleanupActionAttachments(attachments);
    return;
  }
  document.querySelector("#request-change-modal").close();
  currentView = "all";
  render();
  showToast(`Change request sent to ${getStageLabel(targetStage)} · ${reviewer}.`);
});

async function resolveChangeRequest(bill, providedNote, attachments = []) {
  const request = bill.changeRequest;
  if (!request) { showToast("This bill has no active change request.", true); return; }
  const note = providedNote?.trim() || "";
  const requesterStage = request.requestedByStage;
  const requesterRole = request.requestedByRole;
  bill.comments.unshift({ initials: currentUserName().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(), name: currentUserName(), role: state.role, time: nowTimestamp(), text: note, attachments, avatarClass: "avatar-olive" });
  bill.stage = requesterStage;
  bill.status = request.returnToStatus === "returned" ? "returned" : "pending";
  request.resolvedAt = nowTimestamp();
  addActivity(bill, `Change completed; sent back to ${requesterRole}`, note || `Requested correction completed by ${state.role}.`);
  if (!await persist()) return false;
  currentView = "all";
  render();
  showToast(`Bill sent back to ${requesterRole} to continue review.`);
  return true;
}

function downloadComments(bill) {
  const cell = (value) => `<td>${escapeHtml(value).replace(/\r?\n/g, "<br>")}</td>`;
  const table = (headers, rows) => `<table><thead><tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr></thead><tbody>${rows.length ? rows.map((row) => `<tr>${row.map(cell).join("")}</tr>`).join("") : `<tr><td colspan="${headers.length}">No records.</td></tr>`}</tbody></table>`;
  const timestampSortValue = (value) => {
    if (/^\d{4}-\d{2}-\d{2}T/.test(value || "")) return Date.parse(value) || 0;
    const relative = /^(Today|Yesterday|Just now)(?:,\s*(\d{1,2}):(\d{2})\s*(AM|PM))?$/i.exec(value || "");
    const date = new Date();
    if (relative) {
      if (relative[1].toLowerCase() === "yesterday") date.setDate(date.getDate() - 1);
      if (relative[2]) {
        let hours = Number(relative[2]) % 12;
        if (relative[4].toUpperCase() === "PM") hours += 12;
        date.setHours(hours, Number(relative[3]), 0, 0);
      }
      return date.getTime();
    }
    const dated = /^(\d{1,2})\s+([A-Za-z]{3,})(?:,)?\s*(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(value || "");
    if (dated) {
      const month = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].indexOf(dated[2].slice(0, 3).toLowerCase());
      if (month >= 0) {
        let hours = Number(dated[3]) % 12;
        if (dated[5].toUpperCase() === "PM") hours += 12;
        return new Date(date.getFullYear(), month, Number(dated[1]), hours, Number(dated[4])).getTime();
      }
    }
    return Date.parse(value || "") || 0;
  };
  const records = [
    ...(bill.comments || []).map((comment, index) => ({
      time: comment.time,
      order: index,
      type: "Noting / comment",
      officer: `${comment.name || ""}${comment.role ? ` · ${comment.role}` : ""}`,
      details: comment.text || "",
      files: (comment.attachments || []).map((file) => `${file.name} (${formatFileSize(file.size)})`).join("\n") || "—"
    })),
    ...(bill.activity || [])
      .filter((event) => /return|request|sent back|forward|submitted|received|created|assigned|rout|approved|rejected|completed|document uploaded/i.test(event.stage || ""))
      .map((event, index) => ({
        time: event.time,
        order: index,
        type: /^document uploaded/i.test(event.stage || "") ? "Uploaded file" : "Routing history",
        officer: event.actor || "",
        details: `${event.stage || ""}${event.detail ? `\n${event.detail}` : ""}`,
        files: /^document uploaded/i.test(event.stage || "") ? (event.stage || "").replace(/^document uploaded\s*[·:-]?\s*/i, "") : "—"
      }))
  ].sort((a, b) => timestampSortValue(a.time) - timestampSortValue(b.time) || a.order - b.order);
  const rows = records.map((record, index) => [index + 1, displayTimestamp(record.time), record.type, record.officer, record.details, record.files]);
  const documentHtml = `\uFEFF<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><meta name="ProgId" content="Word.Document"><title>Comments and observations - ${escapeHtml(bill.id)}</title><style>@page{size:A4;margin:18mm}body{font-family:Calibri,Arial,sans-serif;color:#24312d;font-size:10pt}h1{font-size:19pt;color:#174f40;margin:0 0 4pt}.subtitle{color:#65756e;font-size:9pt;margin:0 0 14pt}table{width:100%;border-collapse:collapse;margin:6pt 0 12pt;table-layout:fixed}th,td{border:1px solid #aebdb6;padding:6pt;vertical-align:top;word-wrap:break-word;white-space:pre-wrap}th{background:#e8f0ec;color:#174f40;text-align:left;font-weight:bold}td{background:#fff}tr:nth-child(even) td{background:#f7f9f8}</style></head><body><h1>Chronological noting, comments and routing history</h1><p class="subtitle">${escapeHtml(bill.id)}</p>${table(["No.", "Timestamp", "Type", "Officer / desk", "Noting / comment / routing details", "Uploaded files"], rows)}</body></html>`;
  const url = URL.createObjectURL(new Blob([documentHtml], { type: "application/msword;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${bill.id.replace(/[^a-z0-9-]/gi, "-")}-comments-observations.doc`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(`Downloaded Word comments and observations with ${records.length} chronological entries.`);
}

async function sendReturnedToSender(bill, providedNote, attachments = []) {
  const request = getReturnRequest(bill);
  const note = providedNote?.trim() || "";
  const returnerStage = request.returnedByStage;
  const returnerRole = request.returnedByRole || getStageLabel(returnerStage);
  bill.comments.unshift({ initials: currentUserName().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(), name: currentUserName(), role: state.role, time: nowTimestamp(), text: note, attachments, avatarClass: "avatar-olive" });
  request.resolvedAt = nowTimestamp();
  bill.returnRequest = request;
  bill.stage = returnerStage;
  bill.status = "pending";
  addActivity(bill, `Corrections completed; sent to ${returnerRole}`, note || `Correction completed by ${state.role}; bill returned to the officer who requested changes.`);
  if (!await persist()) return false;
  currentView = "all";
  render();
  showToast(`Bill sent to ${request.returnedByName || returnerRole} to continue approval.`);
  return true;
}

async function forwardBill(bill, providedNote, attachments = []) {
  const note = providedNote?.trim() || "";
  const next = bill.stage + 1;
  const previousStage = getStageLabel(bill.stage);
  if (next >= STAGES.length) {
    bill.stage = STAGES.length - 1;
    bill.status = "completed";
    addActivity(bill, "Approval chain completed", note || `Approval route completed at ${getStageLabel(bill.stage)}.`);
    bill.comments.unshift({ initials: currentUserName().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(), name: currentUserName(), role: state.role, time: nowTimestamp(), text: note, attachments, avatarClass: "avatar-olive" });
    if (!await persist()) return false;
    render(); showToast("Bill approval chain completed."); return true;
  }
  bill.stage = next;
  bill.status = "pending";
  bill.returnTarget = undefined;
  bill.returnReason = undefined;
  bill.comments.unshift({ initials: currentUserName().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(), name: currentUserName(), role: state.role, time: nowTimestamp(), text: note, attachments, avatarClass: "avatar-olive" });
  addActivity(bill, `Forwarded to ${getStageLabel(next)}`, note || `${previousStage} scrutiny completed. Bill forwarded for further review.`);
  if (!await persist()) return false;
  render();
  showToast(`Bill forwarded to ${getStageLabel(next)}.`);
  return true;
}

function openReturnDialog(bill) {
  const targetSelect = document.querySelector("#return-target");
  const eligible = OPENING_STAGES.filter((_, index) => index < bill.stage);
  targetSelect.innerHTML = eligible.map((stage) => `<option value="${OPENING_STAGES.indexOf(stage)}">${escapeHtml(stage)}</option>`).join("");
  if (!eligible.length) {
    targetSelect.innerHTML = `<option value="${bill.stage}">${escapeHtml(getStageLabel(bill.stage))}</option>`;
  }
  document.querySelector("#return-reason").value = "";
  document.querySelector("#return-attachments").value = "";
  document.querySelector("#return-modal").showModal();
}

document.querySelector("#confirm-return").addEventListener("click", async () => {
  const bill = getBill();
  const reason = document.querySelector("#return-reason").value.trim();
  if (!reason) { showToast("A correction note is required to return this bill.", true); document.querySelector("#return-reason").focus(); return; }
  const target = Number(document.querySelector("#return-target").value);
  let attachments;
  try {
    attachments = await saveActionAttachments(bill, document.querySelector("#return-attachments").files);
  } catch (error) {
    showToast(`Could not attach files: ${error.message || "storage error"}.`, true);
    return;
  }
  const previousStage = bill.stage;
  bill.stage = target;
  bill.status = "returned";
  bill.returnTarget = target;
  bill.returnReason = reason;
  bill.returnRequest = { returnedByStage: previousStage, returnedByRole: state.role, returnedByName: currentUserName(), correctionStage: target, reason, returnedAt: nowTimestamp() };
  bill.comments.unshift({ initials: currentUserName().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(), name: currentUserName(), role: state.role, time: nowTimestamp(), text: reason, attachments, avatarClass: "avatar-olive" });
  addActivity(bill, `Returned to ${getStageLabel(target)}`, reason);
  bill.activity[0].detail = `Returned from ${getStageLabel(previousStage)} for correction. ${reason}`;
  if (!await persist()) {
    await cleanupActionAttachments(attachments);
    return;
  }
  document.querySelector("#return-modal").close();
  currentView = "returned";
  render();
  showToast(`Bill returned to ${getStageLabel(target)} with your correction note.`);
});

document.querySelector("#new-bill-button").addEventListener("click", () => document.querySelector("#new-bill-modal").showModal());
document.querySelector("#new-bill-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const vendor = document.querySelector("#new-vendor").value.trim();
  const amount = Number(document.querySelector("#new-amount").value);
  const invoice = document.querySelector("#new-reference").value.trim();
  const id = `KEP/26-27/${String(Math.floor(420 + Math.random() * 580)).padStart(4, "0")}`;
  const bill = { id, vendor, amount, invoice, workOrder: "Pending assignment", period: "To be confirmed", received: "Just now", age: "Just now", stage: 0, priority: "Normal", status: "pending", department: "Pending classification", costCentre: "Pending", poValue: "Pending", priorPaid: "Not recorded", quantity: "Pending certification", rate: "Pending verification", gst: "Pending verification", taxInvoice: "To be uploaded", measurement: "To be uploaded", dispatch: "To be uploaded", checks: [{ label: "Purchase order & rate contract", detail: "Awaiting Dispatch review", done: false }, { label: "Quantity reconciliation", detail: "Awaiting quantity certification", done: false }, { label: "Tax invoice & GST details", detail: "Awaiting tax invoice", done: false }, { label: "Measurement book certification", detail: "Awaiting measurement book", done: false }, { label: "Budget head confirmation", detail: "Awaiting finance review", done: false }], comments: [], activity: [{ stage: `Bill record created at ${getStageLabel(0)}`, detail: "Bill starts at Dispatch and proceeds through the approval route in order. Add supporting documents before forwarding.", actor: `${state.role} · ${currentUserName()}`, time: "Just now", done: true }] };
  state.bills.unshift(bill);
  selectedId = id;
  currentView = "all";
  if (!await persist()) return;
  event.target.reset();
  document.querySelector("#new-bill-modal").close();
  render();
  showToast("Bill record created. Supporting documents can now be attached.");
});

const sidebar = document.querySelector("#sidebar");
const mobileMenu = document.querySelector("#mobile-menu");
document.querySelectorAll(".nav-item").forEach((item) => item.addEventListener("click", () => {
  const view = item.dataset.view;
  if (view === "users" && !isMaster()) {
    showToast("User management is available to Master User accounts only.", true);
    return;
  }
  if (view === "users") currentView = "users";
  if (view === "reports") { currentView = "all"; showToast("Reports view is showing the full bill register."); }
  else if (view === "settings" && isMaster()) openApprovalRouteSettings();
  else if (view === "settings") { currentView = "all"; showToast(`Approval route: ${STAGES.join(" → ")}.`); }
  else if (view !== "users") currentView = view;
  render();
  sidebar.classList.remove("open");
  mobileMenu.setAttribute("aria-expanded", "false");
}));

document.querySelector("#save-route-settings").addEventListener("click", saveApprovalRoute);
document.querySelector("#global-search").addEventListener("input", (event) => { searchTerm = event.target.value.trim(); renderList(); });
document.querySelectorAll(".segment").forEach((button) => button.addEventListener("click", () => {
  urgencyFilter = button.dataset.urgency;
  document.querySelectorAll(".segment").forEach((segment) => segment.classList.toggle("active", segment === button));
  renderList();
}));
document.querySelector("#sort-button").addEventListener("click", (event) => { sortNewest = !sortNewest; event.currentTarget.innerHTML = `${sortNewest ? "Newest" : "Oldest"} first <span>⌄</span>`; renderList(); });
document.querySelector("#refresh-button").addEventListener("click", async () => {
  const view = currentView;
  try {
    await stateSaveQueue;
    const data = await apiRequest("session");
    applyServerData(data);
    currentView = view;
    selectedId = state.bills.find((bill) => bill.id === selectedId)?.id || state.bills[0]?.id;
    render();
    showToast("The bill register was refreshed from the server.");
  } catch (error) {
    showToast(`Could not refresh the server register: ${error.message || "server error"}.`, true);
  }
});
document.querySelector("#filter-button").addEventListener("click", () => { urgencyFilter = urgencyFilter === "urgent" ? "all" : "urgent"; document.querySelectorAll(".segment").forEach((segment) => segment.classList.toggle("active", segment.dataset.urgency === urgencyFilter)); renderList(); });
document.querySelector("#export-button").addEventListener("click", () => {
  const rows = [["Bill reference", "Client", "Invoice", "Amount (INR)", "Stage", "Status"], ...state.bills.map((bill) => [bill.id, bill.vendor, bill.invoice, bill.amount, getStageLabel(bill.stage), bill.status])];
  const csv = rows.map((row) => row.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(",")).join("\r\n");
  const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); link.download = "kbp-bill-register.csv"; link.click(); URL.revokeObjectURL(link.href); showToast("Bill register exported as CSV.");
});
document.querySelector("#profile-button").addEventListener("click", logout);
mobileMenu.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  mobileMenu.setAttribute("aria-expanded", String(isOpen));
});
document.addEventListener("click", (event) => {
  if (sidebar.classList.contains("open") && !sidebar.contains(event.target) && !event.target.closest("#mobile-menu")) {
    sidebar.classList.remove("open");
    mobileMenu.setAttribute("aria-expanded", "false");
  }
});
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); document.querySelector("#global-search").focus(); }
});

initializeAccess();