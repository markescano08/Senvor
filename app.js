document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initArchitectureFlow();
  initControlSimulator();
  initNexusDashboard();
  initSpecsExplorer();
  initInquiryForm();
});

function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('mobileMenu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = !menu.hidden;
    menu.hidden = isOpen;
    toggle.setAttribute('aria-expanded', String(!isOpen));
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

function initArchitectureFlow() {
  const stages = {
    field: {
      badge: 'STAGE 01 • INSTRUMENTATION LAYER',
      title: 'Field Flow & Pressure Acquisition',
      desc: 'Compatible pulse-output water meters capture instantaneous flow and cumulative volume, while industrial 4–20 mA pressure transmitters measure distribution and discharge pressure across remote District Metered Areas (DMAs) and pumping stations.',
      bullets: [
        ['Flow Input:', 'High-speed counter (10 ms intended pulse width)'],
        ['Pressure Input:', 'Industrial 4–20 mA analog loop'],
        ['Primary Metrics:', 'Instantaneous flow, cumulative volume, pressure']
      ]
    },
    edge: {
      badge: 'STAGE 02 • EDGE CONTROL & TELEMETRY',
      title: 'SENVOR RTU & SENVOR CONTROL',
      desc: 'In remote DMAs, solar-powered SENVOR RTU logs field measurements on a 24 VDC industrial PLC. At deepwell stations, SENVOR CONTROL runs closed-loop PID regulation through a Variable Frequency Drive (VFD) and industrial HMI.',
      bullets: [
        ['RTU Power:', '100W solar panel + 25.6V, 60Ah LiFePO4 (1.536 kWh)'],
        ['Pump Control:', 'Local PLC PID regulation independent of cellular link'],
        ['Enclosure:', 'IP66 outdoor pole-mounted RTU / HMI control panel']
      ]
    },
    transport: {
      badge: 'STAGE 03 • CONNECTIVITY & ROUTING',
      title: '4G MQTT Telemetry & Secure Tunnel',
      desc: 'Cellular IoT gateways and cellular-enabled HMIs transmit field telemetry using MQTT-compatible data integration at a 30-second proposed default interval. Remote dashboard access routes through a domain-based secure tunnel.',
      bullets: [
        ['Cellular Link:', '4G industrial IoT gateway / cellular HMI'],
        ['Protocol:', 'MQTT-compatible (integration-dependent)'],
        ['Remote Access:', 'Domain-based secure tunnel to on-premises server']
      ]
    },
    platform: {
      badge: 'STAGE 04 • CENTRALIZED INTELLIGENCE',
      title: 'SENVOR NEXUS On-Premises Platform',
      desc: 'Locally hosted enterprise server consolidates 100–150 DMA stations (600–1,500 data points) into unified live monitoring, GIS station maps, historical trends, operational reports, and Non-Revenue Water (NRW) analysis.',
      bullets: [
        ['Server Spec:', 'Intel Xeon (8–12 cores), 64GB ECC RAM, 3kVA UPS'],
        ['Storage:', '1TB system SSD + 2×4TB RAID 1 historical HDDs'],
        ['Retention Target:', '10-year target with separate NAS backup policy']
      ]
    }
  };

  const buttons = document.querySelectorAll('.arch-step');
  const detail = document.getElementById('archDetail');
  if (!buttons.length || !detail) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.stage;
      const data = stages[key];
      if (!data) return;

      buttons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      detail.innerHTML = `
        <div class="arch-detail__text">
          <span class="arch-detail__badge">${data.badge}</span>
          <h3>${data.title}</h3>
          <p>${data.desc}</p>
        </div>
        <ul class="arch-detail__list">
          ${data.bullets.map(([k, v]) => `<li><span>${k}</span> ${v}</li>`).join('')}
        </ul>
      `;
    });
  });
}

function initControlSimulator() {
  const slider = document.getElementById('setpointSlider');
  const sliderLabel = document.getElementById('sliderLabel');
  const sliderReadout = document.getElementById('sliderReadout');
  const simPressure = document.getElementById('simPressure');
  const simFreq = document.getElementById('simFreq');
  const simFlow = document.getElementById('simFlow');
  const simSetpointLabel = document.getElementById('simSetpointLabel');
  const modeBadge = document.getElementById('hmiModeBadge');
  const alarmStrip = document.getElementById('hmiAlarmStrip');
  const modeButtons = document.querySelectorAll('.mode-btn');
  const demandButtons = document.querySelectorAll('.demand-btn');

  if (!slider) return;

  let currentMode = 'AUTO';
  let currentDemand = 'normal';
  let setpoint = 4.2;
  let manualFreq = 46.8;

  const demandOffsets = {
    low: { flowFactor: 0.65, freqBias: -4.5 },
    normal: { flowFactor: 1.0, freqBias: 0 },
    peak: { flowFactor: 1.32, freqBias: 5.2 }
  };

  function updateReadouts() {
    const demand = demandOffsets[currentDemand];

    if (currentMode === 'MANUAL') {
      const freq = Math.min(60, Math.max(25, manualFreq));
      const pressure = Math.max(1.5, Math.min(6.8, (freq / 50) * 4.4 - (demand.freqBias * 0.08)));
      const flow = Math.max(20, (freq * 1.85) * demand.flowFactor);

      simPressure.innerHTML = `${pressure.toFixed(2)} <small>bar</small>`;
      simFreq.innerHTML = `${freq.toFixed(1)} <small>Hz</small>`;
      simFlow.innerHTML = `${flow.toFixed(1)} <small>m&sup3;/h</small>`;
      simSetpointLabel.textContent = `${setpoint.toFixed(2)} (Bypassed)`;
      sliderReadout.textContent = `${freq.toFixed(1)} Hz`;
      modeBadge.textContent = 'MANUAL • DIRECT VFD';
      alarmStrip.innerHTML = '<span class="status-ok">&#9679;</span> Manual HMI mode active &bull; Operator directly controlling VFD speed';
    } else {
      const target = setpoint;
      const calcFreq = Math.min(60, Math.max(28, 30 + target * 4.0 + demand.freqBias));
      const calcFlow = Math.max(25, (target * 20.1) * demand.flowFactor);

      simPressure.innerHTML = `${target.toFixed(2)} <small>bar</small>`;
      simFreq.innerHTML = `${calcFreq.toFixed(1)} <small>Hz</small>`;
      simFlow.innerHTML = `${calcFlow.toFixed(1)} <small>m&sup3;/h</small>`;
      simSetpointLabel.textContent = target.toFixed(2);
      sliderReadout.textContent = `${target.toFixed(2)} bar`;
      modeBadge.textContent = currentMode === 'REMOTE' ? 'REMOTE • PID ACTIVE' : 'AUTO • PID ACTIVE';
      alarmStrip.innerHTML = '<span class="status-ok">&#9679;</span> No active faults &bull; Pressure transmitter (4&ndash;20 mA) healthy &bull; Local PLC regulation active';
    }
  }

  slider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    if (currentMode === 'MANUAL') {
      manualFreq = val;
    } else {
      setpoint = val;
    }
    updateReadouts();
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentMode = btn.dataset.mode;
      modeButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      if (currentMode === 'MANUAL') {
        sliderLabel.textContent = 'Manual VFD Frequency Override';
        slider.min = '25';
        slider.max = '60';
        slider.step = '0.5';
        slider.value = String(manualFreq);
      } else {
        sliderLabel.textContent = 'Pressure Setpoint (PID Target)';
        slider.min = '2.0';
        slider.max = '6.5';
        slider.step = '0.1';
        slider.value = String(setpoint);
      }
      updateReadouts();
    });
  });

  demandButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentDemand = btn.dataset.demand;
      demandButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      updateReadouts();
    });
  });

  updateReadouts();
}

function initNexusDashboard() {
  const tabs = document.querySelectorAll('.nexus-tab');
  const panels = document.querySelectorAll('.nexus-view');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.view;
      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      panels.forEach((panel) => {
        panel.hidden = panel.dataset.viewPanel !== target;
      });
    });
  });

  // Interactive Map Pins
  const pinData = {
    main: {
      type: 'MAIN SOURCE / PUMPING',
      title: 'Main Station — North Well',
      desc: 'SENVOR CONTROL Deepwell Pump Pressure System',
      rows: [
        ['Status', 'Online (4G HMI)'],
        ['Pressure', '4.25 bar (PID Setpoint 4.20)'],
        ['Discharge Flow', '142.8 m³/h'],
        ['Mode', 'Automatic PID']
      ]
    },
    dma1: {
      type: 'DMA 01 • ZONE NORTH',
      title: 'DMA 01 — Poblacion',
      desc: 'SENVOR RTU Solar Pole-Mounted Telemetry',
      rows: [
        ['Status', 'Online (4G MQTT)'],
        ['Pressure', '3.18 bar'],
        ['Instantaneous Flow', '58.4 m³/h'],
        ['Power', '25.6V LiFePO4 (94%)']
      ]
    },
    dma2: {
      type: 'DMA 02 • ZONE EAST',
      title: 'DMA 02 — San Isidro',
      desc: 'SENVOR RTU Solar Pole-Mounted Telemetry',
      rows: [
        ['Status', 'Online (4G MQTT)'],
        ['Pressure', '2.84 bar'],
        ['Instantaneous Flow', '41.2 m³/h'],
        ['Power', '100W Solar Charging']
      ]
    },
    dma3: {
      type: 'DMA 03 • ZONE SOUTH',
      title: 'DMA 03 — Riverside',
      desc: 'SENVOR RTU Solar Pole-Mounted Telemetry',
      rows: [
        ['Status', 'Low Pressure Alert'],
        ['Pressure', '1.45 bar'],
        ['Instantaneous Flow', '26.9 m³/h'],
        ['Reporting', '30s Interval Active']
      ]
    }
  };

  const pins = document.querySelectorAll('.map-pin');
  const inspector = document.getElementById('mapInspector');
  if (!pins.length || !inspector) return;

  pins.forEach((pin) => {
    pin.addEventListener('click', () => {
      const info = pinData[pin.dataset.pin];
      if (!info) return;

      pins.forEach((p) => p.classList.remove('is-selected'));
      pin.classList.add('is-selected');

      inspector.innerHTML = `
        <span class="station-type">${info.type}</span>
        <h5>${info.title}</h5>
        <p>${info.desc}</p>
        <dl>
          ${info.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
        </dl>
      `;
    });
  });
}

function initSpecsExplorer() {
  const specsData = {
    rtu: [
      {
        group: 'General Features',
        rows: [
          ['Main controller', 'Industrial programmable PLC'],
          ['Analog expansion', 'Industrial analog input module'],
          ['Communication gateway', 'Industrial cellular IoT gateway'],
          ['Enclosure', 'IP66-rated industrial enclosure'],
          ['Installation', 'Outdoor / pole-mounted'],
          ['Operating temperature', '0°C to +55°C — provisional complete-system rating'],
          ['System voltage', '24 VDC']
        ]
      },
      {
        group: 'Data Acquisition Inputs',
        rows: [
          ['Meter input', 'Compatible pulse-output water meter'],
          ['Pulse processing', 'High-speed counter'],
          ['Pulse duration', '10 ms intended pulse width; verify against final meter configuration and complete input circuit'],
          ['Pulse frequency', 'To be confirmed against PLC high-speed input limits and meter output'],
          ['Analog input', '4–20 mA industrial pressure transmitter'],
          ['Measurements', 'Instantaneous flow, cumulative volume and pressure']
        ]
      },
      {
        group: 'Communication & Power Supply',
        rows: [
          ['Cellular connectivity', '4G'],
          ['Telemetry', 'MQTT-compatible; integration-dependent'],
          ['Reporting interval', 'Configurable; proposed default 30 seconds'],
          ['Battery chemistry', 'Lithium Iron Phosphate (LiFePO4)'],
          ['Battery nominal voltage', '25.6 V'],
          ['Battery capacity', '60 Ah'],
          ['Nominal battery energy', '1.536 kWh'],
          ['Solar charging', '100W photovoltaic solar panel; charge controller rating to be finalized']
        ]
      }
    ],
    control: [
      {
        group: 'Main Control Components',
        rows: [
          ['Controller', 'Industrial PLC-based automation controller'],
          ['Analog input', 'Industrial analog input for pressure feedback'],
          ['Digital I/O', 'Equipment status and control signals'],
          ['Operator interface', 'Industrial HMI'],
          ['Remote connectivity', 'Cellular-enabled HMI / supported remote platform'],
          ['Motor control', 'Variable Frequency Drive'],
          ['Pressure instrument', 'Industrial 4–20 mA pressure transmitter'],
          ['Flow instrument', 'Compatible pulse-output water meter']
        ]
      },
      {
        group: 'Instrumentation & Control',
        rows: [
          ['Pressure control', 'Automatic PID regulation'],
          ['Setpoint', 'Operator-adjustable pressure setpoint'],
          ['Speed control', 'VFD frequency adjustment'],
          ['Flow measurement', 'Pulse-based instantaneous flow'],
          ['Volume measurement', 'Cumulative pulse counting'],
          ['VFD communication', 'Modbus-compatible, final interface configuration dependent'],
          ['Operating modes', 'Automatic, Manual and Remote'],
          ['Pump arrangement', 'Single pump base configuration, expandable subject to design']
        ]
      },
      {
        group: 'Protection & Alarms',
        rows: [
          ['Pressure & Sensor', 'High / low discharge pressure; pressure transmitter failure'],
          ['Flow & Dry-Run', 'Abnormal or no-flow condition; dry-run protection where suitable sensing and protective devices are installed'],
          ['Drive & Motor', 'VFD fault; controller-to-drive communication failure; motor protection'],
          ['Offline Continuity', 'Local PLC pressure regulation remains functional independently of cellular connectivity']
        ]
      }
    ],
    nexus: [
      {
        group: 'Platform & Data Management',
        rows: [
          ['Platform type', 'Centralized water telemetry monitoring platform'],
          ['Device integration', 'Compatible PLCs, RTUs and telemetry devices; subject to interface mapping'],
          ['Data acquisition', 'Real-time and periodic, depending on field device and connection'],
          ['Visualization', 'Dashboard, station views and geographic map'],
          ['Historical data', 'Data logging, retrieval and trend visualization'],
          ['Analytics', 'Flow, volume, pressure and NRW analysis'],
          ['Reporting', 'Operational and historical reports'],
          ['User administration', 'Configurable accounts and access levels'],
          ['Deployment', 'Configurable hosting environment']
        ]
      },
      {
        group: 'Software Modules',
        rows: [
          ['Overview', 'Network-wide operational summary'],
          ['Stations', 'Field station monitoring'],
          ['Map', 'Geographic station visualization'],
          ['Data Log', 'Historical data records'],
          ['Trends', 'Historical parameter analysis'],
          ['Reporting', 'Operational and historical reports'],
          ['NRW', 'Water balance and NRW analysis'],
          ['Settings / Admins', 'System configuration and user administration'],
          ['Login Logs', 'User access records']
        ]
      }
    ],
    server: [
      {
        group: 'Server Hardware & Storage (Proposed On-Premises)',
        rows: [
          ['Server platform', 'Enterprise tower server; manufacturer/model to be selected'],
          ['Processor', 'Intel Xeon-class processor; 8–12 physical cores'],
          ['Memory', '64GB ECC RAM; expandable to 128GB'],
          ['Primary storage', '1 × 1TB enterprise SSD/NVMe; no RAID; Windows Server and NEXUS application'],
          ['Historical storage', '2 × 4TB enterprise HDD, 7,200 RPM, configured as RAID 1; 4TB usable for historical data'],
          ['Storage layout', 'RAID 1 applies only to the historical HDD pair; system SSD is standalone'],
          ['Operating system', 'Windows Server; supported version to be confirmed'],
          ['Database engine', 'Select to match the NEXUS application and validated workload'],
          ['Backup', 'Separate NAS / backup storage; capacity and retention policy to be finalized'],
          ['Power protection', '3kVA online UPS']
        ]
      },
      {
        group: 'Platform Capacity & Data Management',
        rows: [
          ['DMA capacity', '100–150 DMA stations'],
          ['Data points', '6–10 points per DMA; approximately 600–1,500 points total'],
          ['Reporting interval', '30 seconds, subject to field-device configuration'],
          ['Data retention', '10-year target; storage sufficiency subject to database sizing and validation'],
          ['Remote access', 'Domain-based secure tunnel to the local on-premises server (access routing, not cloud hosting)']
        ]
      }
    ]
  };

  const container = document.getElementById('specsContainer');
  const tabs = document.querySelectorAll('.specs-tab');
  const filterInput = document.getElementById('specFilterInput');
  if (!container) return;

  let activeTab = 'rtu';
  let query = '';

  function renderSpecs() {
    const groups = specsData[activeTab] || [];
    const normalized = query.trim().toLowerCase();

    const filteredGroups = groups
      .map((g) => ({
        group: g.group,
        rows: g.rows.filter(([param, val]) => {
          if (!normalized) return true;
          return param.toLowerCase().includes(normalized) || val.toLowerCase().includes(normalized);
        })
      }))
      .filter((g) => g.rows.length > 0);

    if (!filteredGroups.length) {
      container.innerHTML = `<div class="specs-empty">No specifications matched "<strong>${escapeHtml(query)}</strong>" in this product tab. Clear the filter or switch product tabs above.</div>`;
      return;
    }

    container.innerHTML = filteredGroups
      .map(
        (g) => `
      <div class="specs-group">
        <div class="specs-group__title">${g.group}</div>
        <table class="specs-table">
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Specification / Function</th>
            </tr>
          </thead>
          <tbody>
            ${g.rows
              .map(
                ([param, val]) => `
              <tr>
                <td>${escapeHtml(param)}</td>
                <td>${escapeHtml(val)}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `
      )
      .join('');
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeTab = tab.dataset.specTab;
      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      renderSpecs();
    });
  });

  if (filterInput) {
    filterInput.addEventListener('input', (e) => {
      query = e.target.value;
      renderSpecs();
    });
  }

  renderSpecs();
}

function initInquiryForm() {
  const form = document.getElementById('inquiryForm');
  const feedback = document.getElementById('formFeedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const org = form.orgName.value.trim();
    const email = form.contactEmail.value.trim();
    const interest = form.productInterest.value;
    const dmaCount = form.dmaCount.value.trim();

    feedback.hidden = false;
    feedback.className = 'form-feedback';

    if (!org || !email || !email.includes('@')) {
      feedback.classList.add('form-feedback--error');
      feedback.textContent = 'Please provide your water utility / organization name and a valid work email address.';
      return;
    }

    feedback.classList.add('form-feedback--success');
    feedback.innerHTML = `<strong>Request prepared for ${escapeHtml(org)}</strong> (${escapeHtml(interest)}${dmaCount ? ` &bull; ${escapeHtml(dmaCount)}` : ''}). Connect this static form endpoint to your CRM or mail handler to receive live submissions.`;
    form.reset();
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
