const form = document.getElementById('appliance-form');
const nameInp = document.getElementById('name');
const powerInp = document.getElementById('power');
const hoursInp = document.getElementById('hours');
const tariffInp = document.getElementById('tariff');

const tableBody = document.querySelector('#appliance-table tbody');
const totalKwhEl = document.getElementById('total-kwh');
const totalCostEl = document.getElementById('total-cost');
const clearBtn = document.getElementById('clear-btn');

let appliances = JSON.parse(localStorage.getItem('eco2_data') || '[]');
let tariff = Number(localStorage.getItem('eco2_tariff') || tariffInp.value);

tariffInp.value = tariff;

/* ---------------------------------------------
   Función matemática
---------------------------------------------- */

function save() {
  localStorage.setItem('eco2_data', JSON.stringify(appliances));
  localStorage.setItem('eco2_tariff', String(tariff));
}

// Función lineal: E(t)
function calcE(p, h) {
  return (p * h * 30) / 1000;
}

/* ---------------------------------------------
   Render de tabla y actualización de gráficos
---------------------------------------------- */

function render() {
  tableBody.innerHTML = "";
  let totalK = 0, totalC = 0;

  appliances.forEach((a, i) => {
    const e = calcE(a.power, a.hours);
    const cost = e * tariff;

    totalK += e;
    totalC += cost;

    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${a.name}</td>
      <td>${a.power}</td>
      <td>${a.hours}</td>
      <td>${e.toFixed(3)}</td>
      <td>${cost.toFixed(0)}</td>
      <td><button data-i="${i}" class="del">Eliminar</button></td>
    `;

    tableBody.appendChild(tr);
  });

  totalKwhEl.textContent = totalK.toFixed(3);
  totalCostEl.textContent = totalC.toFixed(0);

  // Eventos eliminar
  document.querySelectorAll('.del').forEach(btn => {
    btn.onclick = () => {
      appliances.splice(Number(btn.dataset.i), 1);
      render();
    };
  });

  updateLineCharts();
  save();
}

/* ---------------------------------------------
   Eventos del formulario
---------------------------------------------- */

form.onsubmit = e => {
  e.preventDefault();

  const name = nameInp.value.trim();
  const p = Number(powerInp.value);
  const h = Number(hoursInp.value);

  if (!name || p <= 0 || h < 0)
    return alert("Revisa los datos.");

  appliances.push({ name, power: p, hours: h });

  nameInp.value = "";
  powerInp.value = "";
  hoursInp.value = "";

  render();
};

tariffInp.onchange = () => {
  tariff = Number(tariffInp.value) || tariff;
  render();
};

clearBtn.onclick = () => {
  if (confirm("¿Seguro?")) {
    appliances = [];
    render();
  }
};

/* ---------------------------------------------
   NUEVO: Gráfico por cada aparato
---------------------------------------------- */

function updateLineCharts() {
  const container = document.getElementById("charts-container");

  // limpiar gráficos antiguos
  container.innerHTML = "";

  if (appliances.length === 0) return;

  appliances.forEach(ap => {
    // contenedor individual
    const div = document.createElement("div");
    div.style.marginBottom = "30px";

    // título del gráfico
    const title = document.createElement("p");
    title.textContent = `E(t) para "${ap.name}"`;
    title.style.fontWeight = "bold";

    // canvas
    const canvas = document.createElement("canvas");

    div.appendChild(title);
    div.appendChild(canvas);
    container.appendChild(div);

    // calcular puntos de t=0 a 10
    const hours = [];
    const values = [];

    for (let t = 0; t <= 10; t++) {
      hours.push(t);
      values.push(calcE(ap.power, t));
    }

    new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels: hours,
        datasets: [{
          label: `E(t)`,
          data: values,
          borderWidth: 2,
          fill: false
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false }
        }
      }
    });
  });
}

/* ---------------------------------------------
   Iniciar
---------------------------------------------- */

render();
