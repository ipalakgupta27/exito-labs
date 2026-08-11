/* ==========================================================================
   EXITO LABS - APPLICATION INTERACTIVITY LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // Theme Toggle (Dark / Light)
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      
      if (themeIcon) {
        themeIcon.setAttribute('data-lucide', newTheme === 'dark' ? 'sun' : 'moon');
        lucide.createIcons();
      }
    });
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
  cards.forEach(card => {
    if (category === 'all' || card.getAttribute('data-cat') === category) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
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

function openBookingModal(focusArea) {
  const modal = document.getElementById('booking-modal');
  if (modal) {
    modal.classList.add('open');
    const select = modal.querySelector('select');
    if (select) {
      if (focusArea) {
        let matched = false;
        for (let i = 0; i < select.options.length; i++) {
          if (select.options[i].text.toLowerCase().includes('maven') || select.options[i].value === focusArea) {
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
    desc: "Create a brand customers remember—not because it's louder, but because it's clearer and solves real pain.",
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
        <button class="btn btn-primary" onclick="closeModal('details-modal'); openBookingModal();">Book Strategy Call <i data-lucide="arrow-right"></i></button>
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
  synth: {
    client: "SynthAI (San Francisco, USA)",
    title: "Positioning & GTM Strategy for B2B AI Developer Platform",
    metric: "+280% Qualified Enterprise Leads",
    challenge: "SynthAI possessed state-of-the-art AI model technology but struggled with generic messaging that failed to convert technical enterprise buyers.",
    solution: "Exito Labs re-architected their positioning from 'Generic AI Platform' to 'Enterprise Automated Workflow Engine', established clear ICP personas, and launched outbound AI demo funnels.",
    results: [
      "+280% increase in inbound demo requests from Fortune 2000 companies",
      "Sales cycle reduced from 120 days to 45 days",
      "Closed $3.2M in net new ARR within 2 quarters"
    ]
  },
  cloudscale: {
    client: "CloudScale (Bengaluru, India)",
    title: "Building Predictable Self-Serve & Sales-Led Revenue Engine",
    metric: "3.8x ARR Growth in 9 Months",
    challenge: "High website traffic but severe drop-off during the 14-day free trial period due to unguided onboarding.",
    solution: "Implemented interactive onboarding checklists, behavior-triggered email sequences, and transparent usage-based pricing tiers.",
    results: [
      "Trial-to-paid conversion increased from 12.8% to 37.4%",
      "3.8x ARR growth scaling from $400k to $1.52M ARR",
      "Net Revenue Retention (NRR) reached 124%"
    ]
  },
  finpulse: {
    client: "FinPulse (London, UK)",
    title: "Enterprise Positioning & Automated Outbound Pipeline Engine",
    metric: "+320% Enterprise Pipeline Growth",
    challenge: "FinPulse had a powerful B2B fintech analytics API but struggled to open doors with enterprise banking and compliance executives.",
    solution: "Exito Labs re-engineered their ICP targeting, built automated prospect enrichment workflows, and launched targeted C-suite account-based outreach campaigns.",
    results: [
      "+320% increase in enterprise qualified sales pipeline within 4 months",
      "Average contract deal size increased from $45k to $140k ARR",
      "Outbound meeting booking rate increased from 1.2% to 5.8%"
    ]
  },
  maven: {
    client: "Maven Instructors (Global)",
    title: "Brand Authority & Audience Engine for High-Ticket Cohort",
    metric: "100% Cohort Capacity Sold Out",
    challenge: "Instructor needed to transition from sporadic social media posts to a predictable cohort enrollment funnel for a $2,500 course.",
    solution: "Built a high-converting lead magnet framework, automated email nurture engine, and strategic LinkedIn breakdown posts.",
    results: [
      "50/50 cohort seats sold out 3 weeks before launch",
      "$125,000 revenue generated per cohort run",
      "Waitlist built with 400+ qualified applicants for next cohort"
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
      
      <div style="background: var(--primary); color: #FFF; padding: 1rem 1.25rem; border-radius: var(--radius-md); font-size: 1.35rem; font-weight: 800; margin-bottom: 1.5rem;">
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
          ${data.results.map(r => `<li style="font-size: 0.95rem; font-weight: 600; color: var(--text-main);">🟢 ${r}</li>`).join('')}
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

// 60-Second Diagnostic Audit Modal
function openDiagnosticModal() {
  const content = `
    <div style="text-align: left;" id="diagnostic-step-1">
      <span class="badge badge-green" style="margin-bottom: 0.75rem;">60-SECOND AUDIT</span>
      <h2 style="color: var(--secondary); margin-bottom: 0.5rem;">Where is your funnel leaking revenue?</h2>
      <p style="margin-bottom: 1.5rem;">Answer 3 quick questions to get an instant bottleneck diagnosis.</p>

      <div style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1.5rem;">
        <label style="font-weight: 700;">1. What best describes your primary goal right now?</label>
        <button class="btn btn-outline" style="justify-content: flex-start;" onclick="runDiagnosticStep2('Launch new product to market')">🚀 Launching a new product / entering market</button>
        <button class="btn btn-outline" style="justify-content: flex-start;" onclick="runDiagnosticStep2('Scaling pipeline and leads')">⚡ Accelerating existing pipeline & ARR</button>
        <button class="btn btn-outline" style="justify-content: flex-start;" onclick="runDiagnosticStep2('Improving trial conversion & retention')">🔒 Fixing low trial conversion & user churn</button>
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

function runDiagnosticStep2(goal) {
  const content = `
    <div style="text-align: left;">
      <span class="badge badge-green" style="margin-bottom: 0.75rem;">DIAGNOSIS COMPLETE</span>
      <h2 style="color: var(--secondary); margin-bottom: 0.5rem;">Audit Result & Recommendation</h2>
      <p style="margin-bottom: 1.25rem;">Based on your focus on <strong>"${goal}"</strong>:</p>

      <div style="background: var(--tertiary-light); border: 1px solid var(--primary); padding: 1.5rem; border-radius: var(--radius-md); margin-bottom: 1.5rem;">
        <h4 style="color: var(--secondary); margin-bottom: 0.5rem;">Recommended Engine Focus:</h4>
        <p style="color: var(--secondary); font-weight: 600; margin-bottom: 0.75rem;">Systematic Product Marketing & AI-Driven Outbound Integration</p>
        <p style="font-size: 0.9rem; color: var(--text-muted);">You are likely losing 30-40% of potential conversions due to positioning gaps and unoptimized buyer touchpoints.</p>
      </div>

      <button class="btn btn-primary" style="width: 100%;" onclick="closeModal('details-modal'); openBookingModal();">
        Get Custom Roadmap on Strategy Call <i data-lucide="arrow-right"></i>
      </button>
    </div>
  `;

  const detailsContainer = document.getElementById('details-modal-content');
  if (detailsContainer) {
    detailsContainer.innerHTML = content;
    lucide.createIcons();
  }
}

/* Calculator Logic */
function updateCalculator() {
  const slider = document.getElementById('arr-slider');
  const arrDisplay = document.getElementById('arr-val');
  const bottleneck = document.getElementById('calc-bottleneck');
  const resultArr = document.getElementById('calc-result-arr');
  const upsideVal = document.getElementById('calc-upside-val');

  if (!slider || !bottleneck || !resultArr || !upsideVal) return;

  const currentArr = parseFloat(slider.value);
  const multiplier = parseFloat(bottleneck.value);

  arrDisplay.textContent = '$' + currentArr.toLocaleString();

  const scaledArr = Math.round(currentArr * multiplier);
  const upside = scaledArr - currentArr;

  resultArr.textContent = '$' + scaledArr.toLocaleString();
  upsideVal.textContent = '+$' + upside.toLocaleString();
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
      <span class="badge badge-green" style="margin-bottom: 0.75rem;">EXCEL INSIGHT</span>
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
  let focusVal = form.querySelector('#booking-focus')?.value || '';
  const focusOtherVal = form.querySelector('#booking-focus-other')?.value?.trim() || '';

  if ((focusVal === 'Others' || focusVal === 'Other') && focusOtherVal) {
    focusVal = `Other: ${focusOtherVal}`;
  }

  const payload = {
    "Full Name": nameVal,
    "Work Email": emailVal,
    "Website / Link": linkVal,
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
        <h2 style="color: var(--secondary); margin-bottom: 0.5rem;">Strategy Call Requested!</h2>
        <p style="color: var(--text-muted); font-size: 1.05rem; margin-bottom: 1.5rem;">
          Thank you, <strong>${nameVal || 'there'}</strong>! Your strategy request has been submitted successfully. Our team will review your details and send a calendar invitation shortly.
        </p>
        <button class="btn btn-primary" onclick="closeModal('booking-modal')">Return to Website</button>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
  }
}
