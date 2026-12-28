(() => {
const DRAFT_KEY = "bilgisayar-programciligi-catalog-draft";
const VALID_TYPES = ["note", "test", "link"];
let catalogData = { courses: [] };
let editingCourseId = null;
let editingResourceId = null;

const adminStatus = document.querySelector("#adminStatus");
const courseForm = document.querySelector("#courseForm");
const resourceForm = document.querySelector("#resourceForm");

function showStatus(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("error", isError);
}

function newId() {
  return crypto.randomUUID ? crypto.randomUUID() : `item-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeCategoryName(value) {
  return value.trim().replace(/^([1-8])\.\s*(?:dönem|yarıyıl)$/i, "$1. Yarıyıl");
}

function catalogId(value, usedIds, label) {
  const id = typeof value === "string" && value.trim() ? value.trim() : newId();
  if (usedIds.has(id)) throw new Error(`Katalogda "${label}" için yinelenen bir kimlik var.`);
  usedIds.add(id);
  return id;
}

function validateResourceUrl(value) {
  let url;
  try {
    url = new URL(value, document.baseURI);
  } catch {
    throw new Error("Bağlantı geçerli bir URL veya depo içi dosya yolu olmalı.");
  }
  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(value.trim());
  if (hasScheme && !["http:", "https:"].includes(url.protocol)) {
    throw new Error("Yalnızca web bağlantıları veya göreli dosya yolları kullanılabilir.");
  }
  return url;
}

function normalizeCatalog(value) {
  if (!value || typeof value !== "object" || !Array.isArray(value.courses)) {
    throw new Error("Katalog JSON’unda courses listesi bulunamadı.");
  }
  const usedIds = new Set();
  return {
    courses: value.courses.map((course, index) => {
      if (!course || typeof course.name !== "string" || !course.name.trim() || !Array.isArray(course.resources)) {
        throw new Error(`${index + 1}. yarıyılın adı veya materyal listesi hatalı.`);
      }
      return {
        id: catalogId(course.id, usedIds, course.name),
        name: normalizeCategoryName(course.name),
        description: typeof course.description === "string" ? course.description.trim() : "",
        resources: course.resources.map((resource, resourceIndex) => {
          if (!resource || typeof resource.title !== "string" || !resource.title.trim() ||
              typeof resource.url !== "string" || !resource.url.trim() ||
              !VALID_TYPES.includes(resource.type)) {
            throw new Error(`"${course.name}" içindeki ${resourceIndex + 1}. materyal hatalı.`);
          }
          validateResourceUrl(resource.url);
          return {
            id: catalogId(resource.id, usedIds, resource.title),
            title: resource.title.trim(),
            type: resource.type,
            url: resource.url.trim()
          };
        })
      };
    })
  };
}

function resourceTypeLabel(type) {
  return { note: "PDF DERS NOTU", test: "ÖRNEK TEST SORULARI", link: "BAĞLANTI" }[type] || "KAYNAK";
}

function actionButton(label, action, id, danger = false, disabled = false, ariaLabel = label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `button small ${danger ? "danger" : "secondary"}`;
  button.dataset.action = action;
  button.dataset.id = id;
  button.textContent = label;
  button.disabled = disabled;
  button.setAttribute("aria-label", ariaLabel);
  button.title = ariaLabel;
  return button;
}

function renderCourseOptions() {
  const select = document.querySelector("#resourceCourse");
  select.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = catalogData.courses.length ? "Yarıyıl seç" : "Önce yarıyıl oluştur";
  select.append(placeholder);
  catalogData.courses.forEach(course => {
    const option = document.createElement("option");
    option.value = course.id;
    option.textContent = course.name;
    select.append(option);
  });
}

function renderAdmin() {
  renderCourseOptions();
  const notes = catalogData.courses.reduce((count, course) =>
    count + course.resources.filter(resource => resource.type === "note").length, 0);
  const tests = catalogData.courses.reduce((count, course) =>
    count + course.resources.filter(resource => resource.type === "test").length, 0);
  document.querySelector("#adminCourseCount").textContent = catalogData.courses.length;
  document.querySelector("#adminNoteCount").textContent = notes;
  document.querySelector("#adminTestCount").textContent = tests;

  const list = document.querySelector("#adminList");
  list.replaceChildren();
  const query = document.querySelector("#adminSearch").value.trim().toLocaleLowerCase("tr");
  const visibleCourses = catalogData.courses.map((course, index) => {
    const matchesCourse = `${course.name} ${course.description}`.toLocaleLowerCase("tr").includes(query);
    const resources = !query || matchesCourse
      ? course.resources
      : course.resources.filter(item => item.title.toLocaleLowerCase("tr").includes(query));
    return { course, index, resources, matchesCourse };
  }).filter(item => item.resources.length || (item.matchesCourse && !item.course.resources.length));

  if (!visibleCourses.length) {
    const empty = document.createElement("div");
    empty.className = "admin-empty";
    empty.textContent = catalogData.courses.length ? "Aramana uygun yarıyıl veya materyal bulunamadı." : "Henüz yarıyıl yok. İlk yarıyılını yukarıdan ekle.";
    list.append(empty);
    return;
  }

  visibleCourses.forEach(({ course, index, resources }) => {
    const card = document.createElement("details");
    card.className = "admin-course";
    const summary = document.createElement("summary");
    summary.className = "admin-course-summary";
    const identity = document.createElement("span");
    identity.className = "admin-course-identity";
    const position = document.createElement("span");
    position.className = "admin-course-position";
    position.textContent = String(index + 1).padStart(2, "0");
    const titleWrap = document.createElement("span");
    titleWrap.className = "admin-course-title";
    const name = document.createElement("strong");
    name.textContent = course.name;
    const count = document.createElement("span");
    count.className = "admin-course-count";
    count.textContent = `${course.resources.length} materyal`;
    titleWrap.append(name, count);
    identity.append(position, titleWrap);
    const caret = document.createElement("span");
    caret.className = "course-caret";
    caret.setAttribute("aria-hidden", "true");
    caret.textContent = "⌄";
    summary.append(identity, caret);
    card.append(summary);

    const content = document.createElement("div");
    content.className = "admin-course-content";
    const actions = document.createElement("div");
    actions.className = "admin-course-actions";
    actions.append(actionButton("↑", "move-course-up", course.id, false, index === 0, `${course.name} yarıyılını yukarı taşı`));
    actions.append(actionButton("↓", "move-course-down", course.id, false, index === catalogData.courses.length - 1, `${course.name} yarıyılını aşağı taşı`));
    actions.append(actionButton("Düzenle", "edit-course", course.id));
    actions.append(actionButton("Sil", "delete-course", course.id, true));
    content.append(actions);
    if (course.description) {
      const description = document.createElement("p");
      description.className = "admin-course-description";
      description.textContent = course.description;
      content.append(description);
    }

    resources.forEach(resource => {
      const row = document.createElement("div");
      row.className = "admin-resource";
      const label = document.createElement("span");
      label.textContent = `${resource.title} · ${resourceTypeLabel(resource.type)}`;
      const resourceActions = document.createElement("div");
      resourceActions.className = "admin-resource-actions";
      resourceActions.append(actionButton("Düzenle", "edit-resource", resource.id));
      resourceActions.append(actionButton("Sil", "delete-resource", resource.id, true));
      row.append(label, resourceActions);
      content.append(row);
    });
    card.append(content);
    list.append(card);
  });
}

function saveDraft(message = "Taslak bu tarayıcıya kaydedildi. İndirip GitHub’a yükleyerek yayımla.") {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(catalogData));
    showStatus(adminStatus, message);
  } catch (error) {
    showStatus(adminStatus, `Taslak kaydedilemedi: ${error.message}`, true);
  }
  renderAdmin();
}

function resetCourseForm() {
  editingCourseId = null;
  courseForm.reset();
  document.querySelector("#courseFormHeading").textContent = "Yarıyıl oluştur";
  document.querySelector("#saveCourseButton").textContent = "Yarıyılı ekle";
  document.querySelector("#cancelCourseEdit").hidden = true;
}

function resetResourceForm() {
  editingResourceId = null;
  resourceForm.reset();
  updateResourceUrlHint();
  document.querySelector("#resourceFormHeading").textContent = "Materyal ekle";
  document.querySelector("#saveResourceButton").textContent = "Materyali ekle";
  document.querySelector("#cancelResourceEdit").hidden = true;
}

function updateResourceUrlHint() {
  const type = document.querySelector("#resourceType").value;
  const input = document.querySelector("#resourceUrl");
  const help = document.querySelector("#resourceUrlHelp");
  if (type === "note") {
    input.placeholder = "ders_notlari/1/ders-notu.pdf";
    help.textContent = "PDF dosyanın depo köküne göre yolunu yaz.";
  } else if (type === "test") {
    input.placeholder = "interaktif_testler/1/ornek-test.html";
    help.textContent = "HTML test dosyanın depo köküne göre yolunu yaz.";
  } else {
    input.placeholder = "https://ornek.com/kaynak";
    help.textContent = "Tam bir https:// adresi veya depo içindeki göreli yol kullan.";
  }
}

courseForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = normalizeCategoryName(document.querySelector("#courseTitle").value);
  const description = document.querySelector("#courseDescription").value.trim();
  if (!name) {
    showStatus(adminStatus, "Yarıyıl adı boş olamaz.", true);
    return;
  }
  const duplicate = catalogData.courses.some(course =>
    course.id !== editingCourseId && course.name.toLocaleLowerCase("tr") === name.toLocaleLowerCase("tr"));
  if (duplicate) {
    showStatus(adminStatus, "Bu yarıyıl adı zaten eklenmiş.", true);
    return;
  }
  if (editingCourseId) {
    const course = catalogData.courses.find(item => item.id === editingCourseId);
    if (!course) {
      showStatus(adminStatus, "Düzenlenecek yarıyıl bulunamadı.", true);
      return;
    }
    course.name = name;
    course.description = description;
    resetCourseForm();
    saveDraft("Yarıyıl bilgileri güncellendi.");
  } else {
    const id = newId();
    catalogData.courses.push({ id, name, description, resources: [] });
    resetCourseForm();
    saveDraft("Yarıyıl eklendi. Materyal formundan içerik ekleyebilirsin.");
    document.querySelector("#resourceCourse").value = id;
    document.querySelector("#resourceTitle").focus();
  }
});

resourceForm.addEventListener("submit", event => {
  event.preventDefault();
  const courseId = document.querySelector("#resourceCourse").value;
  const title = document.querySelector("#resourceTitle").value.trim();
  const type = document.querySelector("#resourceType").value;
  const url = document.querySelector("#resourceUrl").value.trim();
  if (!title || !url) {
    showStatus(adminStatus, "Materyal adı ve dosya yolu boş olamaz.", true);
    return;
  }
  const course = catalogData.courses.find(item => item.id === courseId);
  if (!course) {
    showStatus(adminStatus, "Önce geçerli bir yarıyıl seç.", true);
    return;
  }
  try {
    validateResourceUrl(url);
  } catch (error) {
    showStatus(adminStatus, error.message, true);
    return;
  }
  if (editingResourceId) {
    const oldCourse = catalogData.courses.find(item => item.resources.some(resource => resource.id === editingResourceId));
    const resource = oldCourse && oldCourse.resources.find(item => item.id === editingResourceId);
    if (!resource || !oldCourse) {
      showStatus(adminStatus, "Düzenlenecek materyal bulunamadı.", true);
      return;
    }
    if (oldCourse.id !== course.id) {
      oldCourse.resources = oldCourse.resources.filter(item => item.id !== editingResourceId);
      course.resources.push(resource);
    }
    Object.assign(resource, { title, type, url });
  } else {
    course.resources.push({ id: newId(), title, type, url });
  }
  const selectedCourse = course.id;
  resetResourceForm();
  saveDraft("Materyal kaydedildi.");
  document.querySelector("#resourceCourse").value = selectedCourse;
});

document.querySelector("#adminList").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "move-course-up" || action === "move-course-down") {
    const index = catalogData.courses.findIndex(course => course.id === id);
    const target = index + (action === "move-course-up" ? -1 : 1);
    if (index < 0 || target < 0 || target >= catalogData.courses.length) return;
    [catalogData.courses[index], catalogData.courses[target]] = [catalogData.courses[target], catalogData.courses[index]];
    saveDraft("Yarıyıl sırası güncellendi.");
    return;
  }
  if (action === "edit-course") {
    const course = catalogData.courses.find(item => item.id === id);
    if (!course) return;
    editingCourseId = id;
    document.querySelector("#courseTitle").value = course.name;
    document.querySelector("#courseDescription").value = course.description;
    document.querySelector("#courseFormHeading").textContent = "Yarıyılı düzenle";
    document.querySelector("#saveCourseButton").textContent = "Değişiklikleri kaydet";
    document.querySelector("#cancelCourseEdit").hidden = false;
    document.querySelector("#courseTitle").focus();
    return;
  }
  if (action === "delete-course") {
    const course = catalogData.courses.find(item => item.id === id);
    if (!course || !window.confirm(`"${course.name}" yarıyılını ve içindeki materyalleri silmek istiyor musun?`)) return;
    catalogData.courses = catalogData.courses.filter(item => item.id !== id);
    if (editingCourseId === id) resetCourseForm();
    saveDraft();
    return;
  }
  const course = catalogData.courses.find(item => item.resources.some(resource => resource.id === id));
  const resource = course && course.resources.find(item => item.id === id);
  if (!course || !resource) return;
  if (action === "edit-resource") {
    editingResourceId = id;
    document.querySelector("#resourceCourse").value = course.id;
    document.querySelector("#resourceTitle").value = resource.title;
    document.querySelector("#resourceType").value = resource.type;
    document.querySelector("#resourceUrl").value = resource.url;
    updateResourceUrlHint();
    document.querySelector("#resourceFormHeading").textContent = "Materyali düzenle";
    document.querySelector("#saveResourceButton").textContent = "Değişiklikleri kaydet";
    document.querySelector("#cancelResourceEdit").hidden = false;
    document.querySelector("#resourceTitle").focus();
  } else if (action === "delete-resource" && window.confirm(`"${resource.title}" materyalini silmek istiyor musun?`)) {
    course.resources = course.resources.filter(item => item.id !== id);
    if (editingResourceId === id) resetResourceForm();
    saveDraft();
  }
});

document.querySelector("#cancelCourseEdit").addEventListener("click", resetCourseForm);
document.querySelector("#cancelResourceEdit").addEventListener("click", resetResourceForm);
document.querySelector("#resourceType").addEventListener("change", updateResourceUrlHint);
document.querySelector("#adminSearch").addEventListener("input", renderAdmin);

document.querySelector("#exportButton").addEventListener("click", () => {
  try {
    const json = `${JSON.stringify(normalizeCatalog(catalogData), null, 2)}\n`;
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "catalog.json";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showStatus(adminStatus, "catalog.json indirildi. GitHub deposunun kök dizinindeki dosyayla değiştirerek yayımla.");
  } catch (error) {
    showStatus(adminStatus, `Katalog dışa aktarılamadı: ${error.message}`, true);
  }
});

document.querySelector("#importButton").addEventListener("click", () => document.querySelector("#importFile").click());
document.querySelector("#importFile").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    catalogData = normalizeCatalog(JSON.parse(await file.text()));
    saveDraft("Katalog içe aktarıldı ve bu tarayıcıya kaydedildi.");
  } catch (error) {
    showStatus(adminStatus, `JSON içe aktarılamadı: ${error.message}`, true);
  } finally {
    event.target.value = "";
  }
});

async function loadCatalog() {
  try {
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
      catalogData = normalizeCatalog(JSON.parse(draft));
      showStatus(adminStatus, "Bu tarayıcıdaki taslak gösteriliyor. Yayınlamak için catalog.json indir.");
    } else {
      const response = await fetch("./catalog.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`catalog.json okunamadı (${response.status}).`);
      catalogData = normalizeCatalog(await response.json());
    }
    renderAdmin();
  } catch (error) {
    showStatus(adminStatus, `Katalog yüklenemedi: ${error.message}`, true);
    renderAdmin();
  }
}

void loadCatalog();
})();
