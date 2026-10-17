/* ==========================================================================
   EXITO LABS - APPLICATION INTERACTIVITY LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // Theme: pages with a toggle support light/dark (initial value set inline in <head>);
  // pages without one stay dark.
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (themeToggleBtn) {
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    const syncThemeColor = () => {
      if (themeColorMeta) {
        themeColorMeta.setAttribute('content', document.documentElement.getAttribute('data-theme') === 'dark' ? '#121413' : '#F6F5F1');
      }
    };
    syncThemeColor();
    themeToggleBtn.addEventListener('click', () => {
      const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      try { localStorage.setItem('theme', newTheme); } catch (e) {}
      syncThemeColor();
    });
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  // Mobile Menu Toggle
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('mobile-open');
    });
  }

  // Navbar Active Link on Scroll
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');
      const navLink = document.querySelector(`.nav-menu a[href*=${sectionId}]`);

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        if (navLink) navLink.classList.add('active');
      } else {
        if (navLink) navLink.classList.remove('active');
      }
    });
  });

  // Initial Calculator setup
  updateCalculator();
  updateMavenCalculator();

  // Close mobile menu after picking a link
  if (navMenu) {
    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navMenu.classList.remove('mobile-open'));
    });
  }

  // Close modals on backdrop click or Escape
  document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    }
  });

  // Pages can opt out of the heavy visual effects with <body data-fx="off">
  const fxEnabled = document.body.dataset.fx !== 'off';

  // AllNeurons.ai Inspired Animations Initializers
  initScrollProgressBar(fxEnabled);
  initScrollReveal();
  initCounters();
  initCohortCharts();
  if (fxEnabled) {
    initGlowSpotlight();
    init3DTiltCards();
    initNeuralCanvas();
  }
});

/* Hero Interactive Nodes */
function highlightEngineNode(element, nodeType) {
  document.querySelectorAll('.engine-node').forEach(node => node.classList.remove('active'));
  element.classList.add('active');
}

/* Solutions Filter */
function filterSolutions(category) {
  const tabs = document.querySelectorAll('.sol-tab');
  tabs.forEach(tab => tab.classList.remove('active'));
  
  const selectedTab = Array.from(tabs).find(t => t.getAttribute('onclick')?.includes(category));
  if (selectedTab) selectedTab.classList.add('active');

  const cards = document.querySelectorAll('.solution-card');
  let visibleCount = 0;
  cards.forEach(card => {
    if (category === 'all' || card.getAttribute('data-cat') === category) {
      card.style.display = 'block';
      card.classList.remove('filtered-in');
      void card.offsetWidth; // Trigger reflow for keyframe animation restart
      card.style.animationDelay = `${visibleCount * 0.07}s`;
      card.classList.add('filtered-in');
      visibleCount++;
    } else {
      card.style.display = 'none';
      card.classList.remove('filtered-in');
    }
  });
}

/* Modals Controller */
function toggleFocusOther(selectElement) {
  if (!selectElement) return;
  const form = selectElement.form || selectElement.closest('form');
  const otherInput = form ? form.querySelector('#booking-focus-other') : document.getElementById('booking-focus-other');
  if (!otherInput) return;
  const val = selectElement.value;
  if (val === 'Others' || val === 'Other') {
    otherInput.style.display = 'block';
    otherInput.required = true;
    otherInput.focus();
  } else {
    otherInput.style.display = 'none';
    otherInput.required = false;
    otherInput.value = '';
  }
}

function openBookingModal(focusArea, stage) {
  const modal = document.getElementById('booking-modal');
  if (modal) {
    modal.classList.add('open');
    const stageSelect = modal.querySelector('#booking-stage');
    if (stageSelect) {
      stageSelect.selectedIndex = 0;
      for (let i = 0; stage && i < stageSelect.options.length; i++) {
        if (stageSelect.options[i].value === stage) {
          stageSelect.selectedIndex = i;
          break;
        }
      }
    }
    const select = modal.querySelector('#booking-focus');
    if (select) {
      if (focusArea) {
        const wantsMaven = focusArea.toLowerCase().includes('maven');
        let matched = false;
        for (let i = 0; i < select.options.length; i++) {
          if (select.options[i].value === focusArea || (wantsMaven && select.options[i].text.toLowerCase().includes('maven'))) {
            select.selectedIndex = i;
            matched = true;
            break;
          }
        }
        if (!matched) {
          const opt = document.createElement('option');
          opt.value = focusArea;
          opt.text = focusArea;
          opt.selected = true;
          select.appendChild(opt);
        }
      } else {
        const defaultIndex = [...select.options].findIndex(o => o.defaultSelected);
        select.selectedIndex = defaultIndex >= 0 ? defaultIndex : 0;
      }
      toggleFocusOther(select);
    }
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('open');
  }
}

/* Maven Cohort Calculator Logic */
function updateMavenCalculator() {
  const priceSlider = document.getElementById('maven-price-slider');
  const seatsSlider = document.getElementById('maven-seats-slider');
  const runsSlider = document.getElementById('maven-runs-slider');

  if (!priceSlider || !seatsSlider || !runsSlider) return;

  const price = parseInt(priceSlider.value, 10);
  const seats = parseInt(seatsSlider.value, 10);
  const runs = parseInt(runsSlider.value, 10);

  const priceVal = document.getElementById('maven-price-val');
  const seatsVal = document.getElementById('maven-seats-val');
  const runsVal = document.getElementById('maven-runs-val');

  if (priceVal) priceVal.innerText = '$' + price.toLocaleString();
  if (seatsVal) seatsVal.innerText = seats;
  if (runsVal) runsVal.innerText = runs;

  const cohortRev = price * seats;
  const annualRev = cohortRev * runs;
  const b2bUpsell = Math.round(annualRev * 0.15);

  const cohortRevEl = document.getElementById('maven-cohort-rev');
  const annualRevEl = document.getElementById('maven-annual-rev');
  const b2bUpsellEl = document.getElementById('maven-b2b-upsell');

  if (cohortRevEl) cohortRevEl.innerText = '$' + cohortRev.toLocaleString();
  if (annualRevEl) annualRevEl.innerText = '$' + annualRev.toLocaleString();
  if (b2bUpsellEl) b2bUpsellEl.innerText = '+$' + b2bUpsell.toLocaleString();
}

// Services Data & Modal
const servicesData = {
  gtm: {
    title: "Go-to-Market Strategy",
    icon: "🚀",
    desc: "Launch products with confidence through data-driven positioning, pricing, ICP mapping, and rapid customer acquisition frameworks.",
    deliverables: [
      "Ideal Customer Profile (ICP) & Persona Mapping",
      "Competitive Positioning & Value Proposition Matrix",
      "Pricing Tiers & Monetization Model Optimization",
      "Multi-Channel Launch Execution Plan",
      "KPI & Attribution Architecture Setup"
    ],
    duration: "4 to 8 Weeks Engagement"
  },
  revenue: {
    title: "Building Revenue Engines",
    icon: "⚡",
    desc: "Design repeatable, predictable growth systems that convert initial traction into sustainable enterprise ARR.",
    deliverables: [
      "Funnel Conversion & Leakage Audit",
      "Sales Pipeline & Outbound Automation",
      "Trial-to-Paid Activation Sequence Design",
      "Customer Retention & Expansion Playbooks",
      "Revenue Operations Alignment"
    ],
    duration: "Ongoing Growth Partnership"
  },
  brand: {
    title: "Brand Strategy & Positioning",
    icon: "🎯",
    desc: "Create a brand customers remember, not because it's louder, but because it's clearer and solves real pain.",
    deliverables: [
      "Brand Narrative & Messaging Guidelines",
      "Category Design & Differentiation Framework",
      "Executive Authority & Thought Leadership Strategy",
      "Visual Design System Alignment Guidelines"
    ],
    duration: "3 to 6 Weeks Engagement"
  },
  'product-marketing': {
    title: "Product Marketing",
    icon: "💬",
    desc: "Turn product capabilities into messaging customers understand, trust and buy.",
    deliverables: [
      "Value Proposition & Capability Mapping",
      "Customer Intent Messaging Frameworks",
      "Sales Enablement & Pitch Decks",
      "Product Feature Launch Playbooks"
    ],
    duration: "3 to 6 Weeks Engagement"
  },
  'ai-growth': {
    title: "AI Growth Systems",
    icon: "🤖",
    desc: "Leverage AI to automate marketing, sales, operations and customer engagement without adding complexity.",
    deliverables: [
      "Custom Autonomous AI Sales & Prospecting Agents",
      "Lead Intent Data & AI Enrichment Pipelines",
      "Automated Campaign & Outbound Generators",
      "Multi-Tool API & LLM Workflow Integrations"
    ],
    duration: "3 to 6 Weeks Implementation"
  },
  'ai-workflows': {
    title: "AI Automations & Workflows",
    icon: "🤖",
    desc: "Build intelligent AI agents, automated prospect enrichment, and multi-step operational workflows to scale business operations.",
    deliverables: [
      "Custom Autonomous AI Sales & Outbound Agents",
      "Lead Scoring & Intent Data AI Enrichment Pipelines",
      "Automated Content & Email Campaign Generators",
      "Customer Onboarding & Support AI Agent Workflows",
      "Multi-Tool API Integrations (Make, n8n, OpenAI, Claude)"
    ],
    duration: "2 to 4 Weeks Implementation"
  },
  'ai-dev': {
    title: "AI Product & Tech Development",
    icon: "💻",
    desc: "Turn AI concepts into market-ready software with end-to-end full-stack development, LLM integration, and rapid MVP engineering.",
    deliverables: [
      "Custom LLM & Agentic AI App Development",
      "Production-Grade Full-Stack MVP Engineering",
      "AI Copilot & Chat Interface Integrations",
      "API Architecture & Cloud Infrastructure (AWS, Vercel, Supabase)",
      "Technical Product Management & Codebase Audits"
    ],
    duration: "4 to 12 Weeks Development"
  },
  cmo: {
    title: "Fractional Growth Leadership (Fractional CMO)",
    icon: "👑",
    desc: "High-caliber executive growth leadership integrated directly into your leadership team at a fraction of full-time cost.",
    deliverables: [
      "Weekly Strategic Growth Standups",
      "Team Hiring & Vendor Oversight",
      "Quarterly GTM Budget Allocation",
      "Direct Founder Strategy Sounding Board"
    ],
    duration: "6+ Month Retainer"
  }
};

function openServiceModal(key) {
  const data = servicesData[key];
  if (!data) return;

  const content = `
    <div style="text-align: left;">
      <div class="service-icon-wrapper" style="margin-bottom: 1rem;">${data.icon}</div>
      <h2 style="color: var(--secondary); margin-bottom: 0.5rem;">${data.title}</h2>
      <p style="margin-bottom: 1.5rem; color: var(--text-muted); font-size: 1.05rem;">${data.desc}</p>
      
      <div style="background: var(--tertiary-light); padding: 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.5rem;">
        <h4 style="color: var(--secondary); margin-bottom: 0.75rem;"><i data-lucide="check-square"></i> Key Deliverables Included:</h4>
        <ul style="display: flex; flex-direction: column; gap: 0.5rem; padding-left: 0.5rem;">
          ${data.deliverables.map(item => `<li style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.95rem; font-weight: 500; color: var(--secondary);"><span style="color: var(--primary);">✓</span> ${item}</li>`).join('')}
        </ul>
      </div>

      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
        <span style="font-size: 0.9rem; font-weight: 700; color: var(--neutral);"><i data-lucide="clock"></i> Timeline: ${data.duration}</span>
        <button class="btn btn-primary" onclick="closeModal('details-modal'); openBookingModal();">Book a free GTM call <i data-lucide="arrow-right"></i></button>
      </div>
    </div>
  `;

  const detailsContainer = document.getElementById('details-modal-content');
  if (detailsContainer) {
    detailsContainer.innerHTML = content;
    lucide.createIcons();
    document.getElementById('details-modal').classList.add('open');
  }
}

// Case Studies Modal
const caseStudiesData = {
  cohort: {
    client: "AI course instructor · Global",
    title: "From $34K to $391K a Cohort",
    metric: "11x Revenue per Cohort",
    challenge: "When we started, the course had just made $34,059 in one cohort.",
    solution: "We ran growth and revenue end to end: positioning and pricing, LinkedIn and YouTube content from about an hour of the instructor's time each week, launch emails and ads, and a push up the platform's trending list.",
    results: [
      "One cohort grew to $390,786, more than 11x where it started",
      "$1.67M earned across the 7 cohorts we ran growth for",
      "#1 trending course on the platform"
    ]
  },
  bootcamp: {
    client: "AI instructor · New bootcamp",
    title: "Launching a New Bootcamp",
    metric: "$18K → $102K by Run Two",
    challenge: "The instructor wanted to launch a new, shorter bootcamp alongside their main course.",
    solution: "We ran LinkedIn ads to collect sign-ups, then sent launch emails that turned those sign-ups into paying students.",
    results: [
      "94,760 people saw the ads and 502 signed up, at $2.43 each (35% cheaper than before)",
      "$3,000 in ad spend brought back $29,257 in sales, about 10x",
      "Revenue grew from $18K in the first run to $102K in the second",
      "$127,101 earned from 416 students so far"
    ]
  },
  waitlist: {
    client: "AI career app · Startup",
    title: "Building a Waitlist Before Launch",
    metric: "Waitlist 2,251 → 7,912 in 4 Months",
    challenge: "An early-stage AI career app needed to build demand for its product.",
    solution: "We set up and ran its content, a Substack newsletter and 13 automated emails, all aimed at growing the waitlist.",
    results: [
      "Waitlist grew from 2,251 to 7,912 in four months",
      "Newsletter readers grew from 734 to 7,174 in six months",
      "Monthly active website users grew from 604 to 2,200+"
    ]
  }
};

function openCaseModal(key) {
  const data = caseStudiesData[key];
  if (!data) return;

  const content = `
    <div style="text-align: left;">
      <span class="badge badge-green" style="margin-bottom: 0.75rem;">${data.client}</span>
      <h2 style="color: var(--secondary); margin-bottom: 0.75rem;">${data.title}</h2>
      
      <div style="background: var(--primary); color: var(--on-primary, #FFF); padding: 1rem 1.25rem; border-radius: var(--radius-md); font-size: 1.35rem; font-weight: 800; margin-bottom: 1.5rem;">
        Metric Highlight: ${data.metric}
      </div>

      <div style="margin-bottom: 1rem;">
        <h4 style="color: var(--accent-red); margin-bottom: 0.25rem;">The Challenge:</h4>
        <p style="font-size: 0.95rem;">${data.challenge}</p>
      </div>

      <div style="margin-bottom: 1.5rem;">
        <h4 style="color: var(--primary); margin-bottom: 0.25rem;">The Exito Solution:</h4>
        <p style="font-size: 0.95rem;">${data.solution}</p>
      </div>

      <div style="background: var(--bg-card-alt); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--neutral-light); margin-bottom: 1.5rem;">
        <h4 style="color: var(--secondary); margin-bottom: 0.5rem;">Key Business Outcomes:</h4>
        <ul style="display: flex; flex-direction: column; gap: 0.4rem; padding-left: 0.5rem;">
          ${data.results.map(r => `<li style="font-size: 0.95rem; font-weight: 600; color: var(--text-main);"><span style="color: var(--primary);">✓</span> ${r}</li>`).join('')}
        </ul>
      </div>

      <button class="btn btn-primary" style="width: 100%;" onclick="closeModal('details-modal'); openBookingModal();">
        Achieve Similar Results for Your Business <i data-lucide="arrow-right"></i>
      </button>
    </div>
  `;

  const detailsContainer = document.getElementById('details-modal-content');
  if (detailsContainer) {
    detailsContainer.innerHTML = content;
    lucide.createIcons();
    document.getElementById('details-modal').classList.add('open');
  }
}

// 60-Second Launch Check Modal
const launchCheck = {
  stages: {
    'Pre-launch': { label: "I'm about to launch", offer: 'GTM Sprint', time: '2 weeks' },
    'Launched, sales are inconsistent': { label: "I've launched, but sales are slow or random", offer: 'Launch Partner', time: '6–8 weeks' },
    'Growing, want it predictable': { label: "Sales are coming in, I want them predictable", offer: 'Growth Retainer', time: 'Monthly' }
  },
  struggles: {
    clarity: {
      label: "People don't quite get what I offer",
      title: 'Your message needs to land faster',
      focus: 'Positioning, offer & pricing',
      tips: [
        'Write one line: "I help [who] get [result] without [pain]." Make it the first thing on your page.',
        'Read it to five people you want as customers. If they can\'t repeat it back, simplify it.',
        'Put your price next to the result it delivers, not next to a list of features.'
      ]
    },
    reach: {
      label: "Not enough of the right people see it",
      title: 'You need reach where your buyers already are',
      focus: 'Getting more customers or students',
      tips: [
        'Pick the one channel your buyers use most and post there three times a week.',
        'Offer a free guide or session so readers join your email list, not just follow you.',
        'Find one creator or community with your audience and offer them something useful.'
      ]
    },
    convert: {
      label: "People are interested, but don't buy",
      title: 'Interest needs a path to purchase',
      focus: 'Funnel, email & conversion',
      tips: [
        'Put proof (results, quotes, numbers) right next to your buy button.',
        'Send every sign-up three to five emails that answer the doubts stopping them.',
        'Give people a real reason to buy now, such as a start date, seat limit or early price.'
      ]
    },
    repeat: {
      label: "Every launch feels like starting from zero",
      title: 'You need a launch system, not a launch',
      focus: 'Planning a launch',
      tips: [
        'Keep a waitlist open between launches so demand builds while you teach or build.',
        'Write down your launch calendar and reuse what worked, step by step.',
        'Automate follow-ups and reminders so they run without you.'
      ]
    }
  }
};

function renderLaunchCheck(html) {
  const detailsContainer = document.getElementById('details-modal-content');
  if (!detailsContainer) return;
  detailsContainer.innerHTML = html;
  if (window.lucide) lucide.createIcons();
  document.getElementById('details-modal').classList.add('open');
}

function openDiagnosticModal() {
  const opts = Object.entries(launchCheck.stages).map(([key, s]) =>
    `<button class="btn btn-outline" onclick="runDiagnosticStep2('${key}')">${s.label}</button>`).join('');
  renderLaunchCheck(`
    <div style="text-align: left;">
      <span class="badge badge-green" style="margin-bottom: 0.75rem;">60-second launch check</span>
      <h2 style="margin-bottom: 1.25rem;">What's holding your sales back?</h2>
      <div class="check-step">Question 1 of 2</div>
      <p class="check-q">Where are you right now?</p>
      <div class="check-opts">${opts}</div>
    </div>
  `);
}

function runDiagnosticStep2(stage) {
  const opts = Object.entries(launchCheck.struggles).map(([key, s]) =>
    `<button class="btn btn-outline" onclick="showDiagnosticResult('${stage}', '${key}')">${s.label}</button>`).join('');
  renderLaunchCheck(`
    <div style="text-align: left;">
      <span class="badge badge-green" style="margin-bottom: 0.75rem;">60-second launch check</span>
      <h2 style="margin-bottom: 1.25rem;">What's holding your sales back?</h2>
      <div class="check-step">Question 2 of 2</div>
      <p class="check-q">What feels hardest right now?</p>
      <div class="check-opts">${opts}</div>
    </div>
  `);
}

function showDiagnosticResult(stage, struggleKey) {
  const s = launchCheck.stages[stage];
  const struggle = launchCheck.struggles[struggleKey];
  if (!s || !struggle) return;
  const tips = struggle.tips.map(t => `<li>${t}</li>`).join('');
  renderLaunchCheck(`
    <div style="text-align: left;">
      <span class="badge badge-green" style="margin-bottom: 0.75rem;">Your result</span>
      <h2 style="margin-bottom: 0.25rem;">${struggle.title}</h2>
      <div class="check-result">
        <h4>Three things you can do this week</h4>
        <ol>${tips}</ol>
      </div>
      <div class="check-offer"><span>Where we'd start with you</span><span><strong>${s.offer}</strong> · ${s.time}</span></div>
      <button class="btn btn-primary" style="width: 100%;" onclick="closeModal('details-modal'); openBookingModal('${struggle.focus}', '${stage}');">
        Talk it through on a free call <i data-lucide="arrow-right"></i>
      </button>
    </div>
  `);
}

/* Calculator Logic */
function updateCalculator() {
  const audienceSlider = document.getElementById('calc-audience');
  const priceSlider = document.getElementById('calc-price');
  const conversionSlider = document.getElementById('calc-conversion');
  const launchesSlider = document.getElementById('calc-launches');
  const result = document.getElementById('calc-result');

  if (!audienceSlider || !priceSlider || !conversionSlider || !launchesSlider || !result) return;

  const audience = parseInt(audienceSlider.value, 10);
  const price = parseInt(priceSlider.value, 10);
  const conversion = parseFloat(conversionSlider.value);
  const launches = parseInt(launchesSlider.value, 10);

  document.getElementById('calc-audience-val').textContent = audience.toLocaleString();
  document.getElementById('calc-price-val').textContent = '$' + price.toLocaleString();
  document.getElementById('calc-conversion-val').textContent = conversion + '%';
  document.getElementById('calc-launches-val').textContent = launches;

  const customers = Math.round(audience * conversion / 100);
  const perLaunch = customers * price;
  const perYear = perLaunch * launches;
  const perPoint = Math.round(audience * 0.01) * price * launches;

  result.textContent = '$' + perYear.toLocaleString();
  document.getElementById('calc-customers').textContent = customers.toLocaleString();
  document.getElementById('calc-per-launch').textContent = '$' + perLaunch.toLocaleString();
  document.getElementById('calc-per-point').textContent = '+$' + perPoint.toLocaleString() + ' / yr';
}

/* Insights Modal Viewer */
function openInsightModal(topic) {
  let title = "GTM & Growth Framework";
  let contentText = "Deep dive strategy guide content.";

  if (topic === 'gtm-playbook') {
    title = "The 2026 GTM Playbook for AI Startups";
    contentText = "AI startups often focus heavily on technical benchmarks while neglecting business buyer ROI. This playbook breaks down how to construct enterprise-ready positioning, ROI calculators, and security compliance narrative framing.";
  } else if (topic === 'funnel-leak') {
    title = "Diagnosing Customer Journey Leaks";
    contentText = "Discover how to analyze user dropoff across Acquisition, Activation, Retention, and Revenue. We reveal the 4 critical telemetry points every SaaS founder must monitor.";
  } else if (topic === 'ai-ops') {
    title = "Automating Outbound & Marketing with AI";
    contentText = "Learn how to deploy intelligent AI agents to scrape lead intent data, personalize outreach copy, and automate initial demo qualification without adding overhead.";
  }

  const modalBody = `
    <div style="text-align: left;">
      <span class="badge badge-green" style="margin-bottom: 0.75rem;">INSIGHT</span>
      <h2 style="color: var(--secondary); margin-bottom: 1rem;">${title}</h2>
      <p style="font-size: 1.05rem; line-height: 1.7; color: var(--text-muted); margin-bottom: 1.5rem;">${contentText}</p>
      
      <div style="background: var(--bg-card-alt); padding: 1.25rem; border-radius: var(--radius-md); border: 1px solid var(--neutral-light); margin-bottom: 1.5rem;">
        <h4 style="color: var(--secondary); margin-bottom: 0.5rem;">Key Takeaway:</h4>
        <p style="font-size: 0.95rem; font-weight: 500;">Sustainable growth stems from disciplined positioning and automated retention systems, not random tactics.</p>
      </div>

      <button class="btn btn-primary" onclick="closeModal('details-modal'); openBookingModal();">Discuss Application to Your Business <i data-lucide="arrow-right"></i></button>
    </div>
  `;

  const detailsContainer = document.getElementById('details-modal-content');
  if (detailsContainer) {
    detailsContainer.innerHTML = modalBody;
    lucide.createIcons();
    document.getElementById('details-modal').classList.add('open');
  }
}

/* Booking Form Submission */
async function handleBookingSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const submitBtn = form.querySelector('button[type="submit"]');
  
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Sending...</span> <i data-lucide="loader" class="spin"></i>`;
    if (window.lucide) lucide.createIcons();
  }

  const nameVal = form.querySelector('#booking-name')?.value || '';
  const emailVal = form.querySelector('#booking-email')?.value || '';
  const linkVal = form.querySelector('#booking-link')?.value || '';
  const stageVal = form.querySelector('#booking-stage')?.value || '';
  let focusVal = form.querySelector('#booking-focus')?.value || '';
  const focusOtherVal = form.querySelector('#booking-focus-other')?.value?.trim() || '';

  if ((focusVal === 'Others' || focusVal === 'Other') && focusOtherVal) {
    focusVal = `Other: ${focusOtherVal}`;
  }

  const payload = {
    "Full Name": nameVal,
    "Email": emailVal,
    "Website / Link": linkVal,
    "Stage": stageVal,
    "Primary Focus Area": focusVal,
    "_subject": `New Strategy Call Request from ${nameVal}`,
    "_template": "table",
    "_captcha": "false"
  };

  try {
    await fetch('https://formsubmit.co/ajax/hello@exitolabs.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.warn('Form submit error:', err);
  }

  const modalContent = document.getElementById('booking-modal-content');
  if (modalContent) {
    modalContent.innerHTML = `
      <div style="text-align: center; padding: 2rem 1rem;">
        <div style="width: 64px; height: 64px; background: var(--tertiary-light); color: var(--primary); border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 2rem; margin-bottom: 1rem;">
          <i data-lucide="check"></i>
        </div>
        <h2 style="color: var(--secondary); margin-bottom: 0.5rem;">Your call is requested!</h2>
        <p style="color: var(--text-muted); font-size: 1.05rem; margin-bottom: 1.5rem;">
          Thank you, <strong>${nameVal || 'there'}</strong>! Your strategy request has been submitted successfully. Our team will review your details and send a calendar invitation shortly.
        </p>
        <button class="btn btn-primary" onclick="closeModal('booking-modal')">Return to Website</button>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
  }
}

/* ==========================================================================
   ALLNEURONS.AI INSPIRED INTERACTIVITY & ANIMATION CONTROLLER
   ========================================================================== */

// Top Scroll Progress Bar & Scrolled Header Observer
function initScrollProgressBar(showBar = true) {
  let progressBar = document.getElementById('scroll-progress-bar');
  if (!progressBar && showBar) {
    progressBar = document.createElement('div');
    progressBar.id = 'scroll-progress-bar';
    document.body.appendChild(progressBar);
  }

  const headerWrapper = document.querySelector('.header-wrapper');

  window.addEventListener('scroll', () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    if (progressBar) progressBar.style.width = scrolled + '%';
    const scrollLine = document.getElementById('scroll-progress-line');
    if (scrollLine) scrollLine.style.width = scrolled + '%';

    if (headerWrapper) {
      if (winScroll > 40) {
        headerWrapper.classList.add('scrolled');
      } else {
        headerWrapper.classList.remove('scrolled');
      }
    }
  });
}

// Scroll Reveal Animations via IntersectionObserver
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if (!revealElements.length) return;

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // Trigger counter animation if inside revealed container
        const counters = entry.target.querySelectorAll('[data-target]:not(.counted)');
        counters.forEach(counter => animateCounter(counter));
        
        // If entry itself is a counter
        if (entry.target.hasAttribute('data-target') && !entry.target.classList.contains('counted')) {
          animateCounter(entry.target);
        }
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -30px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));
}

// Spotlight Cursor Glow Tracker on Cards
function initGlowSpotlight() {
  const glowCards = document.querySelectorAll(
    '.glow-card, .service-card, .solution-card, .case-card, .insight-card, .hero-engine-card, ' +
    '.questions-card, .comparison-box, .solution-box, .glass-metric-box, .counter-card, ' +
    '.allneurons-widget-card, .problem-card-item, .maven-service-card, .maven-pillar-card, ' +
    '.maven-stat-card, .maven-calc-card, .takeaway-card, .why-takeaway-box, .reality-takeaway-card, ' +
    '.reality-box, .reality-card-item, .outcome-card, .audience-card, .process-step-card, ' +
    '.policy-card, .testimonial-card, .audit-card, .val-card'
  );
  
  glowCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

// 3D Micro Tilt Effect on Interactive Cards
function init3DTiltCards() {
  const tiltCards = document.querySelectorAll(
    '.tilt-card, .service-card, .solution-card, .case-card, .insight-card, ' +
    '.maven-service-card, .maven-pillar-card, .glass-metric-box, .questions-card, ' +
    '.allneurons-widget-card, .process-step-card, .testimonial-card, .policy-card'
  );
  
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;
  if (isTouchDevice) return; // Allow native touch scrolling on mobile
  
  tiltCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.12s ease-out, box-shadow 0.3s ease';
    });

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;
      
      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-8px) scale(1.018)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)';
    });
  });
}

// Smooth Number Counter Rollups
function animateCounter(counterEl) {
  if (!counterEl || counterEl.classList.contains('counted')) return;
  counterEl.classList.add('counted');

  const targetRaw = counterEl.getAttribute('data-target') || counterEl.innerText.trim();
  const numericVal = parseFloat(targetRaw.replace(/[^0-9.]/g, ''));
  if (isNaN(numericVal)) return;

  const prefix = targetRaw.match(/^[^0-9.]+/)?.[0] || '';
  const suffix = targetRaw.match(/[^0-9.]+$/)?.[0] || '';
  const isDecimal = targetRaw.includes('.');

  const duration = 2000;
  const startTime = performance.now();

  function updateNumber(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease Out Expo timing formula
    const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const currentVal = numericVal * easeProgress;

    counterEl.innerText = prefix + (isDecimal ? currentVal.toFixed(1) : Math.floor(currentVal).toLocaleString()) + suffix;

    if (progress < 1) {
      requestAnimationFrame(updateNumber);
    } else {
      counterEl.innerText = targetRaw; // Ensure exact final string match
    }
  }

  requestAnimationFrame(updateNumber);
}

function initCounters() {
  const counterEls = document.querySelectorAll('[data-target]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
      }
    });
  }, { threshold: 0.15 });

  counterEls.forEach(el => counterObserver.observe(el));
}

// Global Neural Particle Canvas Animation System (across all sections)
function initNeuralCanvas() {
  let canvas = document.getElementById('global-particle-canvas') || document.getElementById('hero-particle-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'global-particle-canvas';
    document.body.prepend(canvas);
  }

  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    if (!canvas) return;
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const particleCount = Math.min(Math.floor((width * height) / 18000), 75);
  let mouse = { x: -1000, y: -1000 };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.7;
      this.vy = (Math.random() - 0.5) * 0.7;
      this.radius = Math.random() * 2.2 + 1.2;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      // Mouse influence in viewport space
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 140) {
        const force = (140 - dist) / 140;
        this.x -= (dx / dist) * force * 1.8;
        this.y -= (dy / dist) * force * 1.8;
      }
    }

    draw() {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? 'rgba(129, 199, 132, 0.75)' : 'rgba(46, 125, 50, 0.65)';
      ctx.shadowBlur = 10;
      ctx.shadowColor = isDark ? 'rgba(129, 199, 132, 0.85)' : 'rgba(46, 125, 50, 0.55)';
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function render() {
    ctx.clearRect(0, 0, width, height);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    // Draw connecting lines between close particles
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 140) {
          const alpha = (1 - dist / 140) * (isDark ? 0.38 : 0.24);
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = isDark ? `rgba(129, 199, 132, ${alpha})` : `rgba(46, 125, 50, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(render);
  }

  render();
}

/* ==========================================================================
   ALLNEURONS.AI INTERACTIVE EXPLORER DATA & TAB SWITCHER
   ========================================================================== */

const explorerDataMap = {
  'ai-growth': {
    badge: '52 OPPORTUNITIES',
    giantVal: '$14.2M',
    metricLabel: 'IDENTIFIED ANNUAL SAVINGS & GROWTH',
    roiChip: '6 MONTH ROI READY',
    bars: [
      { label: 'Enterprise Contract Positioning', val: '$4.8M', width: '88%' },
      { label: 'AI Lead & Sales Automation', val: '$3.6M', width: '72%' },
      { label: 'Activation & Conversion Optimization', val: '$3.2M', width: '60%' },
      { label: 'Retention & Expansion Loops', val: '$2.6M', width: '45%' }
    ]
  },
  'gtm-pipeline': {
    badge: '3.8X PIPELINE LIFT',
    giantVal: '$8.5M',
    metricLabel: 'QUALIFIED B2B PIPELINE ADDED',
    roiChip: 'IMMEDIATE DISCOVERY',
    bars: [
      { label: 'ICP Account Targeting', val: '$3.2M', width: '92%' },
      { label: 'Outbound Sequence Automation', val: '$2.4M', width: '78%' },
      { label: 'Category Positioning Clarity', val: '$1.8M', width: '65%' },
      { label: 'Partner Channel Expansion', val: '$1.1M', width: '50%' }
    ]
  },
  'funnel-leakage': {
    badge: '95% RECOVERY RATE',
    giantVal: '$4.2M',
    metricLabel: 'RECOVERED REVENUE LEAKAGE',
    roiChip: '90 DAY FUNNEL FIX',
    bars: [
      { label: 'Trial-to-Paid Activation', val: '$1.9M', width: '85%' },
      { label: 'Cart & Onboarding Abandonment', val: '$1.2M', width: '70%' },
      { label: 'Churn Prevention Sequences', val: '$750K', width: '55%' },
      { label: 'Payment Retry & Recovery', val: '$350K', width: '40%' }
    ]
  },
  'cac-reduction': {
    badge: '-42% CAC REDUCTION',
    giantVal: '$3.9M',
    metricLabel: 'AD EFFICIENCY & CONVERSION SAVINGS',
    roiChip: 'HIGH EFFICIENCY',
    bars: [
      { label: 'High-Intent Search Campaigns', val: '$1.6M', width: '90%' },
      { label: 'Landing Page Conversion Rate', val: '$1.2M', width: '75%' },
      { label: 'Retargeting Optimization', val: '$700K', width: '58%' },
      { label: 'Creative & Messaging Refinement', val: '$400K', width: '42%' }
    ]
  },
  'ltv-retention': {
    badge: '+120% LTV EXPANSION',
    giantVal: '$6.4M',
    metricLabel: 'ANNUAL RECURRING EXPANSION',
    roiChip: 'EXPANSION READY',
    bars: [
      { label: 'Enterprise Account Upsell', val: '$2.8M', width: '86%' },
      { label: 'Feature Tier Upgrades', val: '$1.9M', width: '74%' },
      { label: 'Seat Expansion Automation', val: '$1.1M', width: '58%' },
      { label: 'Annual Contract Pre-Pay', val: '$600K', width: '45%' }
    ]
  },
  'maven-cohorts': {
    badge: '100% COHORT CAP',
    giantVal: '$2.4M',
    metricLabel: 'SOLD OUT COHORT REVENUE',
    roiChip: 'FULL CAPACITY',
    bars: [
      { label: 'Waitlist Nurture Engine', val: '$950K', width: '94%' },
      { label: 'Corporate B2B Seat Sales', val: '$720K', width: '78%' },
      { label: 'Founder Authority Branding', val: '$480K', width: '62%' },
      { label: 'Alumni Upsell Sequences', val: '$250K', width: '46%' }
    ]
  }
};

function selectExplorerTab(btnElement, key) {
  const allPills = document.querySelectorAll('.interactive-pill');
  allPills.forEach(p => p.classList.remove('active'));
  if (btnElement) btnElement.classList.add('active');

  const data = explorerDataMap[key];
  if (!data) return;

  // Update Badge Count
  const badgeEl = document.getElementById('explorer-badge-count');
  if (badgeEl) badgeEl.textContent = data.badge;

  // Update Giant Metric Value with animateCounter
  const giantValEl = document.getElementById('explorer-giant-val');
  if (giantValEl) {
    giantValEl.textContent = data.giantVal;
    giantValEl.style.transform = 'scale(1.06)';
    giantValEl.style.transition = 'transform 0.25s ease';
    setTimeout(() => {
      giantValEl.style.transform = 'scale(1)';
    }, 250);
  }

  // Update Sub Label
  const metricLabelEl = document.getElementById('explorer-metric-label');
  if (metricLabelEl) metricLabelEl.textContent = data.metricLabel;

  // Update ROI Chip Text
  const roiTextEl = document.getElementById('explorer-roi-text');
  if (roiTextEl) roiTextEl.textContent = data.roiChip;

  // Update Progress Bars
  data.bars.forEach((bar, index) => {
    const idx = index + 1;
    const labelEl = document.getElementById(`bar-label-${idx}`);
    const valEl = document.getElementById(`bar-val-${idx}`);
    const fillEl = document.getElementById(`bar-fill-${idx}`);

    if (labelEl) labelEl.textContent = bar.label;
    if (valEl) valEl.textContent = bar.val;
    if (fillEl) {
      fillEl.style.width = '0%';
      setTimeout(() => {
        fillEl.style.width = bar.width;
      }, 50 + index * 50);
    }
  });
}



const defaultCohortData = [
  { cohort: 'Cohort 1', short: 'C1', date: "May '24", valueText: '$39K', value: 39, period: 'Before Exito', state: 'without', labelled: false },
  { cohort: 'Cohort 2', short: 'C2', date: "Aug '24", valueText: '$34K', value: 34, period: 'Before Exito', state: 'without', labelled: true },
  { cohort: 'Cohort 3', short: 'C3', date: "Oct '24", valueText: '$50K', value: 50, period: 'Exito running growth', state: 'with', labelled: false },
  { cohort: 'Cohort 4', short: 'C4', date: "Feb '25", valueText: '$118K', value: 118, period: 'Exito running growth', state: 'with', labelled: false },
  { cohort: 'Cohort 5', short: 'C5', date: "May '25", valueText: '$165K', value: 165, period: 'Exito running growth', state: 'with', labelled: false },
  { cohort: 'Cohort 6', short: 'C6', date: "Aug '25", valueText: '$224K', value: 224, period: 'Exito running growth', state: 'with', labelled: false },
  { cohort: 'Cohort 7', short: 'C7', date: "Nov '25", valueText: '$356K', value: 356, period: 'Exito running growth', state: 'with', labelled: false },
  { cohort: 'Cohort 8', short: 'C8', date: "Feb '26", valueText: '$391K', value: 391, period: 'Exito running growth', state: 'peak', labelled: true },
  { cohort: 'Cohort 9', short: 'C9', date: "May '26", valueText: '$369K', value: 369, period: 'Exito running growth', state: 'with', labelled: false }
];

/* Cohort revenue chart: built from the data table inside each .cohort-chart */
function initCohortCharts() {
  document.querySelectorAll('.cohort-chart').forEach(figure => {
    const target = figure.querySelector('.cc-render');
    if (!target) return;
    const rows = Array.from(figure.querySelectorAll('tbody tr'));

    const data = rows.length ? rows.map(row => {
      const cells = row.querySelectorAll('td');
      const cohort = cells[0].textContent.trim();
      const valueText = cells[2].textContent.trim();
      return {
        cohort,
        short: 'C' + cohort.replace(/\D/g, ''),
        date: cells[1].textContent.trim(),
        valueText,
        value: parseFloat(valueText.replace(/[^0-9.]/g, '')),
        period: cells[3].textContent.trim(),
        state: row.dataset.state || 'with',
        labelled: row.hasAttribute('data-label')
      };
    }) : defaultCohortData;

    const max = Math.ceil(Math.max(...data.map(d => d.value)) / 100) * 100;
    const ticks = [];
    for (let t = 0; t <= max; t += 100) ticks.push(t);

    const withIdx = data.map((d, i) => d.state !== 'without' ? i : -1).filter(i => i >= 0);
    const bracket = withIdx.length
      ? `<div class="cc-grid"><div class="cc-bracket" style="grid-column: ${withIdx[0] + 1} / ${withIdx[withIdx.length - 1] + 2};">While we ran growth and revenue</div></div>`
      : '';

    const gridlines = ticks.map(t =>
      `<div style="bottom: ${(t / max) * 100}%;"><span>${t ? '$' + t + 'K' : ''}</span></div>`
    ).join('');

    const cols = data.map(d => {
      const h = (d.value / max) * 100;
      return `
        <div class="cc-col" data-state="${d.state}" style="--h: ${h}%;">
          <span class="cc-tip">${d.cohort} · ${d.date}<b>${d.valueText}</b>${d.period}</span>
          ${d.labelled ? `<span class="cc-val">${d.valueText}</span>` : ''}
          <div class="cc-bar" style="height: ${h}%;"></div>
        </div>`;
    }).join('');

    const xLabels = data.map(d =>
      `<div><b><span class="full">${d.cohort}</span><span class="short">${d.short}</span></b>${d.date}</div>`
    ).join('');

    target.style.setProperty('--cols', data.length);
    target.innerHTML = `
      ${bracket}
      <div class="cc-plot">
        <div class="cc-gridlines">${gridlines}</div>
        <div class="cc-grid cc-cols">${cols}</div>
      </div>
      <div class="cc-grid cc-x">${xLabels}</div>`;
    figure.classList.add('js-ready');
  });
}
