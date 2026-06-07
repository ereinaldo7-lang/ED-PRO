import {
  saveCourse,
  getCourses,
  saveEnrollment,
  getEnrollments,
  saveProgress,
  saveCertificate,
  getCertificates,
  getEmployees
} from "../../../offline/indexedDB.js";

export async function init() {

  initCards();
  initTabs();

  await loadAll();

  bindEvents();
}

/* =========================
   CARDS (BOTÕES SUPERIORES)
========================= */

function initCards() {

  const cards = document.querySelectorAll(".training-card");

  cards.forEach(card => {

    card.addEventListener("click", () => {

      const tab = card.dataset.training;

      const target = document.getElementById("tab-" + tab);

      if (!target) return;

      document.querySelectorAll(".tab-content")
        .forEach(t => t.style.display = "none");

      target.style.display = "block";

    });

  });

}

/* =========================
   TABS
========================= */

function initTabs() {

  const buttons = document.querySelectorAll(".training-tabs button");
  const contents = document.querySelectorAll(".tab-content");

  buttons.forEach(btn => {

    btn.addEventListener("click", () => {

      contents.forEach(c => c.style.display = "none");

      const tab = document.getElementById("tab-" + btn.dataset.tab);

      if (tab) tab.style.display = "block";

    });

  });

  contents.forEach(c => c.style.display = "none");

  const first = document.getElementById("tab-courses");

  if (first) first.style.display = "block";

}

/* =========================
   LOAD ALL
========================= */

async function loadAll() {

  await loadCourses();
  await loadEmployees();
  await loadEnrollments();
  await assignMandatoryCourses();
  await loadProgressEnrollments();
  await loadCertificates();
  await updateMetrics();

}

/* =========================
   COURSES
========================= */

async function loadCourses() {

  const courses = await getCourses();

  const table = document.getElementById("courseTable");
  const select = document.getElementById("enrollmentCourse");

  if (!table || !select) return;

  table.innerHTML = "";
  select.innerHTML = "<option value=''>Selecione</option>";

  courses.forEach(c => {

    table.innerHTML += `
      <tr>
        <td>${c.title}</td>
        <td>${c.type}</td>
        <td>${c.duration || 0}h</td>
        <td>-</td>
      </tr>
    `;

    select.innerHTML += `
      <option value="${c.id}">
        ${c.title}
      </option>
    `;

  });

}

/* =========================
   EMPLOYEES
========================= */

async function loadEmployees() {

  const employees = await getEmployees();

  const selects = [
    "enrollmentEmployee",
    "historyEmployee"
  ];

  selects.forEach(id => {

    const select = document.getElementById(id);

    if (!select) return;

    select.innerHTML = "<option value=''>Selecione</option>";

   employees.forEach(emp => {

  const name = emp.personal?.fullName || "-";

  select.innerHTML += `
    <option value="${emp.id}">
      ${name}
    </option>
  `;

});

  });

}

async function assignMandatoryCourses() {

  const employees = await getEmployees();
  const courses = await getCourses();
  const enrollments = await getEnrollments();

  employees.forEach(emp => {

    const role = emp?.job?.role;

    courses
      .filter(c => c.mandatory && c.role === role)
      .forEach(course => {

        const already =
          enrollments.find(e =>
            e.employeeId === emp.id &&
            e.courseId === course.id
          );

        if (!already) {

          saveEnrollment({
            id: crypto.randomUUID(),
            employeeId: emp.id,
            employeeName: emp.personal?.fullName,
            role: emp.job?.role,
            department: emp.job?.department,
            courseId: course.id,
            status: "pendente",
            createdAt: Date.now()
          });

        }

      });

  });

}

/* =========================
   ENROLLMENTS
========================= */

async function loadEnrollments() {

  const enrollments = await getEnrollments();
  const employees = await getEmployees();
  const courses = await getCourses();

  const table = document.getElementById("enrollmentTable");

  if (!table) return;

  table.innerHTML = "";

  enrollments.forEach(e => {

    const emp = employees.find(emp => emp.id === e.employeeId);
    const employeeName = emp?.personal?.fullName || "-";
    const course = courses.find(c => c.id === e.courseId);

   table.innerHTML += `
<tr>
  <td>${employeeName}</td>
  <td>${course ? course.title : "-"}</td>
  <td>${e.status}</td>
  <td>-</td>
</tr>
`;

  });

}

/* =========================
   PROGRESS SELECT
========================= */

async function loadProgressEnrollments() {

  const enrollments = await getEnrollments();
  const employees = await getEmployees();
  const courses = await getCourses();

  const select = document.getElementById("progressEnrollment");

  if (!select) return;

  select.innerHTML = "<option value=''>Selecione</option>";

  enrollments.forEach(e => {

    const emp = employees.find(emp => emp.id === e.employeeId);
    const course = courses.find(c => c.id === e.courseId);

    const label =
  `${emp?.personal?.fullName || ""} - ${course ? course.title : ""}`;

    select.innerHTML += `
      <option value="${e.id}">
        ${label}
      </option>
    `;

  });

}

/* =========================
   CERTIFICATES
========================= */

async function loadCertificates() {

  const certificates = await getCertificates();
  const enrollments = await getEnrollments();
  const employees = await getEmployees();
  const courses = await getCourses();

  const table = document.getElementById("certificateTable");

  if (!table) return;

  table.innerHTML = "";

  certificates.forEach(c => {

    const enrollment =
      enrollments.find(e => e.id === c.enrollmentId);

    const emp =
      employees.find(e => e.id === enrollment?.employeeId);

    const course =
      courses.find(co => co.id === enrollment?.courseId);

    table.innerHTML += `
      <tr>
        <td>${emp?.personal?.fullName || "-"}</td>
        <td>${course ? course.title : "-"}</td>
        <td>${new Date(c.date).toLocaleDateString()}</td>
        <td>${c.status}</td>
      </tr>
    `;

  });

}

async function loadHistory(employeeId) {

  const enrollments = await getEnrollments();
  const courses = await getCourses();

  const table = document.getElementById("historyTable");

  if (!table) return;

  table.innerHTML = "";

  enrollments
    .filter(e => e.employeeId === employeeId)
    .forEach(e => {

      const course =
        courses.find(c => c.id === e.courseId);

      table.innerHTML += `
        <tr>
          <td>${course ? course.title : "-"}</td>
          <td>${e.status}</td>
          <td>${e.progress || 0}%</td>
          <td>${e.completionDate || "-"}</td>
        </tr>
      `;

    });

}

/* =========================
   METRICS
========================= */

async function updateMetrics() {

  const courses = await getCourses();
  const enrollments = await getEnrollments();
  const certificates = await getCertificates();

  document.getElementById("metricCourses").textContent =
    courses.length;

  document.getElementById("metricEnrollments").textContent =
    enrollments.length;

  document.getElementById("metricCertificates").textContent =
    certificates.length;

  const completed =
    enrollments.filter(e => e.status === "concluído").length;

  const rate =
    enrollments.length
      ? ((completed / enrollments.length) * 100).toFixed(1)
      : 0;

  document.getElementById("metricCompletion").textContent =
    rate + "%";

}

/* =========================
   EVENTS
========================= */

function bindEvents() {

  const courseForm =
    document.getElementById("courseForm");

  if (courseForm) {

    courseForm.addEventListener("submit", async e => {

      e.preventDefault();

     await saveCourse({
  id: crypto.randomUUID(),
  title: courseTitle.value,
  description: courseDescription.value,
  type: courseType.value,
  duration: Number(courseDuration.value),
  mandatory: false,
  role: null,
  createdAt: Date.now()
});

      await loadAll();

      e.target.reset();

    });

  }

  const enrollmentForm =
    document.getElementById("enrollmentForm");

  if (enrollmentForm) {

    enrollmentForm.addEventListener("submit", async e => {

      e.preventDefault();

      const employees = await getEmployees();
const emp = employees.find(e => e.id === enrollmentEmployee.value);

await saveEnrollment({
  id: crypto.randomUUID(),
  employeeId: emp.id,
  employeeName: emp.personal?.fullName,
  department: emp.job?.department,
  role: emp.job?.role,
  courseId: enrollmentCourse.value,
  status: "em andamento",
  createdAt: Date.now()
});

      await loadAll();

      e.target.reset();

    });

  }

  const progressForm =
    document.getElementById("progressForm");

  if (progressForm) {

    progressForm.addEventListener("submit", async e => {

      e.preventDefault();

      const percent = Number(progressPercent.value);

      await saveProgress({
        enrollmentId: progressEnrollment.value,
        percent
      });

      if (percent >= 100) {

        const courses = await getCourses();
const enrollments = await getEnrollments();

const enrollment =
  enrollments.find(e => e.id === progressEnrollment.value);

const course =
  courses.find(c => c.id === enrollment.courseId);

let expiration = null;

if (course?.expiresInMonths) {
  const d = new Date();
  d.setMonth(d.getMonth() + course.expiresInMonths);
  expiration = d.getTime();
}

await saveCertificate({
  id: crypto.randomUUID(),
  enrollmentId: progressEnrollment.value,
  date: Date.now(),
  expirationDate: expiration,
  status: "emitido"
});

      }

      await loadAll();

      e.target.reset();

    });

  }

  const historySelect =
  document.getElementById("historyEmployee");

if (historySelect) {

  historySelect.addEventListener("change", e => {

    const id = e.target.value;

    if (id) loadHistory(id);

  });

}
}