(function () {
  "use strict";

  let currentLang = "en";
  let currentTierId = "t0";
  let currentFilter = "ALL";
  let evalData = window.DAY3_FALLBACK_RESULTS;

  function t(key) {
    const dict = window.DAY3_I18N[currentLang] || window.DAY3_I18N.en;
    return dict[key] || key;
  }

  function applyI18n() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-lang") === currentLang);
    });
    renderHeroKpis();
    renderFunnel();
    renderRubric();
    renderCalibration();
    renderSlicesAndAB();
    renderAttribution();
  }

  function renderHeroKpis() {
    const cal = evalData.calibration;
    const econ = evalData.funnel_economics;
    const ab = evalData.ab_release_gate;
    const items = [
      {
        label: currentLang === "vi" ? "Đồng thuận Giám khảo (κ)" : "Judge Calibration (κ)",
        val: cal.cohen_kappa.toFixed(3),
        sub: `P=${(cal.precision * 100).toFixed(1)}% · R=${(cal.recall * 100).toFixed(1)}% (PASS >= 0.65)`
      },
      {
        label: currentLang === "vi" ? "Tiết kiệm chi phí Eval" : "Funnel Eval Savings",
        val: `-${econ.eval_cost_savings_pct.toFixed(1)}%`,
        sub: `${econ.funnel_eval_credits.toLocaleString()} vs ${econ.naive_full_vlm_credits.toLocaleString()} cr`
      },
      {
        label: currentLang === "vi" ? "Tăng tỷ lệ Xuất bản (A/B)" : "Publish-Ready Lift (v2 vs v1)",
        val: `+${(ab.bootstrap_diff_mean * 100).toFixed(1)}pp`,
        sub: `95% Bootstrap CI [${(ab.bootstrap_ci_95[0] * 100).toFixed(1)}, ${(ab.bootstrap_ci_95[1] * 100).toFixed(1)}]pp`
      },
      {
        label: currentLang === "vi" ? "Giảm CPPA (Credit / Video đạt)" : "CPPA Reduction",
        val: `-${ab.cppa_reduction_pct.toFixed(1)}%`,
        sub: `${ab.cppa_v1_credits.toFixed(0)} → ${ab.cppa_v2_credits.toFixed(0)} cr / publish-ready`
      }
    ];
    document.getElementById("heroKpis").innerHTML = items
      .map(
        (k) => `<div class="kpi-card">
          <div class="kpi-label">${k.label}</div>
          <div class="kpi-val">${k.val}</div>
          <div class="kpi-sub">${k.sub}</div>
        </div>`
      )
      .join("");
  }

  function renderFunnel() {
    const stack = document.getElementById("tierStack");
    const stops = evalData.funnel_economics.tier_stops;
    const stopLabel = {
      t0: `${stops["Tier 0 (Deterministic)"] || 0} stopped`,
      t1: `${stops["Tier 1 (Multimodal Probes)"] || 0} stopped`,
      t2: `${stops["Tier 2 (Calibrated VLM)"] || 0} stopped`,
      t3: `${stops["PASS (Publish-Ready)"] || 0} passed`
    };
    stack.innerHTML = window.DAY3_TIERS.map((tier) => {
      const active = tier.id === currentTierId ? "is-active" : "";
      return `<button type="button" class="tier-btn ${active}" data-tier="${tier.id}">
        <div class="tier-btn-top">
          <span class="tier-title">${tier.name[currentLang]}</span>
          <span class="badge">${stopLabel[tier.id]}</span>
        </div>
        <div class="tier-meta">${tier.cost}</div>
      </button>`;
    }).join("");

    stack.querySelectorAll(".tier-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentTierId = btn.getAttribute("data-tier");
        renderFunnel();
      });
    });

    const activeTier = window.DAY3_TIERS.find((x) => x.id === currentTierId) || window.DAY3_TIERS[0];
    document.getElementById("tierDetail").innerHTML = `
      <div class="badge-row" style="margin-bottom: 10px;">
        <span class="badge badge-accent">${activeTier.cost}</span>
        <span class="badge badge-pass">${stopLabel[activeTier.id]}</span>
      </div>
      <h3>${activeTier.name[currentLang]}</h3>
      <p style="margin-top: 6px;">${activeTier.summary[currentLang]}</p>
      <ul class="tier-detail-list">
        ${activeTier.bullets[currentLang].map((b) => `<li>${b}</li>`).join("")}
      </ul>
    `;
  }

  function renderRubric() {
    const rows = window.DAY3_RUBRIC.filter((r) => currentFilter === "ALL" || r.severity === currentFilter);
    document.getElementById("rubricBody").innerHTML = rows
      .map((r) => {
        const sevClass = r.severity === "HARD" ? "badge-fail" : "badge-warn";
        return `<tr>
          <td class="mono">${r.code}</td>
          <td>${r.axis}</td>
          <td>${r.check}</td>
          <td class="mono">${r.tier}</td>
          <td><span class="badge ${sevClass}">${r.severity}</span></td>
          <td>${r.evidence}</td>
        </tr>`;
      })
      .join("");
  }

  function renderCalibration() {
    const cal = evalData.calibration;
    const cm = cal.confusion_matrix;
    document.getElementById("cmGrid").innerHTML = `
      <div class="cm-cell"><strong>${cm.tp}</strong><span>TP (Human FAIL, Judge FAIL)</span></div>
      <div class="cm-cell"><strong>${cm.fp}</strong><span>FP (Human PASS, Judge FAIL)</span></div>
      <div class="cm-cell"><strong>${cm.fn}</strong><span>FN (Human FAIL, Judge PASS)</span></div>
      <div class="cm-cell"><strong>${cm.tn}</strong><span>TN (Human PASS, Judge PASS)</span></div>
    `;
    const gateBadge = cal.calibration_gate_passed
      ? `<span class="badge badge-pass">GATE PASS (k >= 0.60, P >= 0.80, R >= 0.70)</span>`
      : `<span class="badge badge-fail">GATE BLOCKED</span>`;
    document.getElementById("calibrationSummary").innerHTML = `
      <div style="margin-bottom: 10px;">${gateBadge}</div>
      <p>
        <strong>Cohen's &kappa;:</strong> <span class="mono">${cal.cohen_kappa.toFixed(4)}</span> &middot;
        <strong>Precision:</strong> <span class="mono">${(cal.precision * 100).toFixed(1)}%</span> &middot;
        <strong>Recall:</strong> <span class="mono">${(cal.recall * 100).toFixed(1)}%</span> &middot;
        <strong>Specificity:</strong> <span class="mono">${(cal.specificity * 100).toFixed(1)}%</span>
      </p>
      <p style="margin-top: 8px;">
        <strong>Observed Defect Rate:</strong> <span class="mono">${(cal.observed_defect_rate * 100).toFixed(2)}%</span> &rarr;
        <strong>Rogan-Gladen Corrected:</strong> <span class="mono">${(cal.rogan_gladen_corrected_defect_rate * 100).toFixed(2)}%</span>
        (True: <span class="mono">${(cal.true_defect_rate * 100).toFixed(2)}%</span>)
      </p>
    `;
  }

  function renderSlicesAndAB() {
    document.getElementById("sliceBody").innerHTML = evalData.slice_gates
      .map(
        (s) => `<tr>
          <td class="mono">${s.slice}</td>
          <td class="num">${s.n}</td>
          <td class="num">${s.kappa.toFixed(3)}</td>
          <td class="num">${(s.precision * 100).toFixed(1)}%</td>
          <td class="num">${(s.recall * 100).toFixed(1)}%</td>
          <td><span class="badge ${s.gate_pass ? "badge-pass" : "badge-fail"}">${s.gate_pass ? "PASS" : "FAIL"}</span></td>
        </tr>`
      )
      .join("");

    const ab = evalData.ab_release_gate;
    const rel = ab.reliability_k3;
    document.getElementById("abReleaseCard").innerHTML = `
      <h3>A/B Release Gate: Agent v1 vs Agent v2 (N = ${ab.n_paired_prompts})</h3>
      <p style="margin-bottom: 12px;">Paired Bootstrap (2,000 resamples) + Wilson 95% CI + <code>pass@3</code> vs <code>pass^3</code>.</p>
      <div class="sim-output-grid">
        <div class="sim-box">
          <div class="label">Agent v1 Publish Rate</div>
          <div class="val">${(ab.v1_publish_rate * 100).toFixed(1)}%</div>
          <div class="kpi-sub">Wilson 95%: [${(ab.v1_wilson_95[0] * 100).toFixed(1)}%, ${(ab.v1_wilson_95[1] * 100).toFixed(1)}%]</div>
        </div>
        <div class="sim-box">
          <div class="label">Agent v2 Publish Rate</div>
          <div class="val" style="color: var(--pass);">${(ab.v2_publish_rate * 100).toFixed(1)}%</div>
          <div class="kpi-sub">Wilson 95%: [${(ab.v2_wilson_95[0] * 100).toFixed(1)}%, ${(ab.v2_wilson_95[1] * 100).toFixed(1)}%]</div>
        </div>
        <div class="sim-box">
          <div class="label">v1 Reliability (k=3)</div>
          <div class="val">${(rel.v1_pass_at_3 * 100).toFixed(1)}% / ${(rel.v1_pass_hat_3 * 100).toFixed(1)}%</div>
          <div class="kpi-sub">pass@3 (explore) / pass^3 (prod)</div>
        </div>
        <div class="sim-box">
          <div class="label">v2 Reliability (k=3)</div>
          <div class="val" style="color: var(--accent);">${(rel.v2_pass_at_3 * 100).toFixed(1)}% / ${(rel.v2_pass_hat_3 * 100).toFixed(1)}%</div>
          <div class="kpi-sub">pass^3 jumps 2.8x for production</div>
        </div>
      </div>
    `;
  }

  function renderAttribution() {
    document.getElementById("attrBody").innerHTML = evalData.attribution
      .map(
        (a) => `<tr>
          <td class="mono">${a.code}</td>
          <td class="num">${a.count}</td>
          <td><strong>${a.layer}</strong></td>
          <td>${a.fix}</td>
        </tr>`
      )
      .join("");
  }

  function updateSimulator() {
    const se = parseFloat(document.getElementById("slSe").value);
    const sp = parseFloat(document.getElementById("slSp").value);
    const pTrue = parseFloat(document.getElementById("slPrev").value);
    const cap = parseInt(document.getElementById("slCap").value, 10);

    document.getElementById("valSe").textContent = se.toFixed(2);
    document.getElementById("valSp").textContent = sp.toFixed(2);
    document.getElementById("valPrev").textContent = pTrue.toFixed(2);
    document.getElementById("valCap").textContent = String(cap);

    const tp = pTrue * se;
    const fn = pTrue * (1 - se);
    const tn = (1 - pTrue) * sp;
    const fp = (1 - pTrue) * (1 - sp);
    const pObs = tp + fp;
    const po = tp + tn;
    const pe = pTrue * pObs + (1 - pTrue) * (1 - pObs);
    const kappa = pe >= 0.9999 ? 0 : (po - pe) / (1 - pe);
    const precision = pObs > 0 ? tp / pObs : 0;
    const rg = se + sp > 1 ? Math.min(1, Math.max(0, (pObs + sp - 1) / (se + sp - 1))) : 0;

    // Estimated CPPA based on Day 2 base video cost (1,000 cr Veo + 150 cr image/audio + retry overhead)
    const publishRate = Math.max(0.1, 1 - pTrue);
    const avgCostPerRun = 1050 + cap * 140 * pTrue;
    const cppa = avgCostPerRun / publishRate;
    const gateOk = kappa >= 0.6 && precision >= 0.8 && se >= 0.7;

    document.getElementById("simOutputs").innerHTML = `
      <div class="sim-box">
        <div class="label">Simulated Cohen's &kappa;</div>
        <div class="val" style="color: ${gateOk ? "var(--pass)" : "var(--fail)"};">${kappa.toFixed(3)}</div>
        <div class="kpi-sub">${gateOk ? "Calibration Gate: PASS" : "BLOCKED: Re-tune rubric"}</div>
      </div>
      <div class="sim-box">
        <div class="label">Obs &rarr; Rogan-Gladen Defect</div>
        <div class="val">${(pObs * 100).toFixed(1)}% &rarr; ${(rg * 100).toFixed(1)}%</div>
        <div class="kpi-sub">Recovers true ${(pTrue * 100).toFixed(1)}% prevalence</div>
      </div>
      <div class="sim-box">
        <div class="label">Simulated Precision</div>
        <div class="val">${(precision * 100).toFixed(1)}%</div>
        <div class="kpi-sub">Target >= 80.0% to limit false blocks</div>
      </div>
      <div class="sim-box">
        <div class="label">Projected CPPA</div>
        <div class="val">${Math.round(cppa).toLocaleString()} cr</div>
        <div class="kpi-sub">At max ${cap} self-QC retries / video</div>
      </div>
    `;
  }

  function wireEvents() {
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentLang = btn.getAttribute("data-lang") || "en";
        applyI18n();
      });
    });

    document.querySelectorAll("#rubricFilters .pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        currentFilter = pill.getAttribute("data-filter") || "ALL";
        document.querySelectorAll("#rubricFilters .pill").forEach((p) => p.classList.remove("is-active"));
        pill.classList.add("is-active");
        renderRubric();
      });
    });

    ["slSe", "slSp", "slPrev", "slCap"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updateSimulator);
    });

    document.getElementById("btnCopyOneLiner").addEventListener("click", () => {
      const text = t("oneLiner");
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      const btn = document.getElementById("btnCopyOneLiner");
      btn.textContent = t("copied");
      setTimeout(() => {
        btn.textContent = t("btnCopy");
      }, 1800);
    });

    document.getElementById("btnExportJson").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(evalData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "day3_branded_video_eval_results.json";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  fetch("eval_results.json")
    .then((res) => (res.ok ? res.json() : window.DAY3_FALLBACK_RESULTS))
    .then((json) => {
      evalData = json;
    })
    .catch(() => {
      evalData = window.DAY3_FALLBACK_RESULTS;
    })
    .finally(() => {
      wireEvents();
      applyI18n();
      updateSimulator();
    });
})();
