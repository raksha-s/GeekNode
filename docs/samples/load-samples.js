/**
 * Load four sample projects into a local GeekNode dev build.
 *
 * The data is hand-written for demos and screenshots. It is NOT model output
 * and the percentages are not research findings.
 *
 * Usage: run `pnpm dev`, open http://localhost:5173, paste this whole file into
 * the browser DevTools console, and press Enter. It REPLACES any projects
 * already saved in that browser for this origin.
 */
(() => {
  if (!["localhost", "127.0.0.1"].includes(location.hostname)) {
    throw new Error("Sample loader only runs against a local dev server.");
  }

  // Node:  [id, kind, label, sublabel]      Edge: [source, target, percent]
  const graph = (nodes, edges) => ({
    nodes: nodes.map(([id, kind, label, sublabel]) => ({
      id,
      type: "flow",
      position: { x: 0, y: 0 }, // the app auto-lays out with Dagre
      data: { kind, label, sublabel },
    })),
    edges: edges.map(([source, target, pct]) => ({
      id: `e-${source}-${target}`,
      source,
      target,
      label: `${pct}%`,
      data: { weight: Math.max(1, Math.ceil(pct / 25)), variant: pct < 25 ? "dashed" : "solid" },
    })),
  });

  const insight = (conversion, topFriction, topDropoff) => ({ conversion, topFriction, topDropoff });

  const samples = [
    {
      id: "sample-fintech",
      name: "FinTech Onboarding",
      tag: "expected",
      brief:
        "A mobile investing app for first-time investors. Simulate onboarding from app open to first deposit: sign up, phone OTP, personal details, ID verification, bank linking and funding the wallet.",
      config: { deviceType: "mobile", userCount: 5000, personas: ["New users", "Casual browsers", "Task-focused users"], ageGroups: ["18-24", "25-34"] },
      definitions: {
        best: "Fast sign up, clean ID scan and an instant bank link lead to a funded wallet.",
        expected: "Users finish sign up but slow down at ID verification and bank linking.",
        worst: "Delayed SMS and manual review push users away before funding.",
        new: "Users explore stocks first and create an account only when ready to buy.",
      },
      successRate: 54,
      distribution: { best: 18, expected: 47, worst: 22, new: 13 },
      summary:
        "Most users get through sign-up quickly, then slow down at ID verification and bank linking. Fixing document capture is the largest single opportunity.",
      recommendations: [
        "Add live edge detection and glare warnings to ID capture.",
        "Let users browse markets before bank linking is complete.",
        "Auto-read the OTP and allow paste into a single field.",
        "Explain why date of birth and address are required, inline.",
      ],
      scenarios: {
        best: graph(
          [["a", "step", "App open", "Cold start"], ["b", "step", "Sign up", "Apple / Google"], ["c", "step", "Phone OTP", "Auto-read"], ["d", "step", "ID scan", "First try"], ["e", "step", "Bank link", "Instant"], ["f", "success", "Wallet funded", "Goal complete"], ["g", "dropoff", "Exit", "Not ready"]],
          [["a", "b", 100], ["b", "c", 96], ["b", "g", 4], ["c", "d", 100], ["d", "e", 100], ["e", "f", 100]],
        ),
        expected: graph(
          [["a", "step", "App open", "Cold start"], ["b", "step", "Sign up", "Email"], ["c", "friction", "Phone OTP", "Paste fails"], ["d", "step", "Personal info", "DOB, address"], ["e", "hesitation", "ID scan", "Long pause"], ["f", "friction", "Bank link", "Redirect"], ["g", "success", "Wallet funded", "Goal complete"], ["h", "dropoff", "Left at ID", "Privacy worry"], ["i", "dropoff", "Left at bank", "Login failed"]],
          [["a", "b", 100], ["b", "c", 100], ["c", "d", 100], ["d", "e", 100], ["e", "f", 78], ["e", "h", 22], ["f", "g", 74], ["f", "i", 26]],
        ),
        worst: graph(
          [["a", "step", "App open", "Slow network"], ["b", "friction", "Sign up", "Form errors"], ["c", "friction", "Phone OTP", "SMS delayed"], ["d", "hesitation", "ID scan", "Blurry retries"], ["e", "friction", "Manual review", "24h wait"], ["f", "success", "Wallet funded", "Returned later"], ["g", "dropoff", "Left at OTP", "Gave up"], ["h", "dropoff", "Never returned", "Lost interest"]],
          [["a", "b", 100], ["b", "c", 100], ["c", "d", 66], ["c", "g", 34], ["d", "e", 100], ["e", "f", 31], ["e", "h", 69]],
        ),
        new: graph(
          [["a", "step", "App open", "Referral link"], ["b", "step", "Explore first", "No account"], ["c", "step", "Pick a stock", "Watchlist"], ["d", "step", "Sign up", "At intent"], ["e", "hesitation", "ID scan", "Deferred"], ["f", "success", "First buy", "Funded"], ["g", "success", "Watchlist user", "Returns later"], ["h", "dropoff", "Browsed only", "Exit"]],
          [["a", "b", 100], ["b", "c", 72], ["b", "h", 28], ["c", "d", 63], ["c", "g", 37], ["d", "e", 100], ["e", "f", 100]],
        ),
      },
      perScenario: {
        best: insight(96, ["None significant"], ["Exit at sign up"]),
        expected: insight(58, ["OTP paste", "Bank redirect"], ["ID scan", "Bank link"]),
        worst: insight(20, ["SMS delay", "Manual review"], ["OTP", "Review wait"]),
        new: insight(45, ["Deferred ID check"], ["Browse without account"]),
      },
    },
    {
      id: "sample-food",
      name: "Food Delivery Checkout",
      tag: "best",
      brief:
        "A food delivery app. Simulate the flow from a filled cart to a confirmed order, including address, delivery time, coupons, fees and payment.",
      config: { deviceType: "mobile", userCount: 10000, personas: ["Returning users", "Power users", "Task-focused users"], ageGroups: ["18-24", "25-34", "35-44"] },
      definitions: {
        best: "A returning user pays in one tap with saved details.",
        expected: "Users confirm the address, try a coupon and weigh the fees before paying.",
        worst: "Sold-out items, surge fees and payment timeouts cause abandonment.",
        new: "Friends join a shared cart and split the bill.",
      },
      successRate: 71,
      distribution: { best: 31, expected: 46, worst: 14, new: 9 },
      summary:
        "Returning users check out in under a minute. Surprise fees at the bill summary and failed coupons cause most of the abandonment.",
      recommendations: [
        "Show delivery and platform fees on the cart screen, not at the end.",
        "Auto-apply the best available coupon.",
        "Offer one-tap retry with another method after a payment failure.",
      ],
      scenarios: {
        best: graph(
          [["a", "step", "Cart", "Saved items"], ["b", "step", "Address", "Pre-filled"], ["c", "step", "Pay", "One tap"], ["d", "success", "Order placed", "Under 40s"], ["e", "dropoff", "Exit", "Distracted"]],
          [["a", "b", 100], ["b", "c", 95], ["b", "e", 5], ["c", "d", 100]],
        ),
        expected: graph(
          [["a", "step", "Cart", "3 items"], ["b", "step", "Address", "Confirm pin"], ["c", "friction", "Coupon", "Not eligible"], ["d", "hesitation", "Bill summary", "Fees shown"], ["e", "step", "Payment", "UPI / card"], ["f", "success", "Order placed", "Confirmed"], ["g", "dropoff", "Left on fees", "Too costly"], ["h", "dropoff", "Payment failed", "No retry"]],
          [["a", "b", 100], ["b", "c", 100], ["c", "d", 100], ["d", "e", 83], ["d", "g", 17], ["e", "f", 91], ["e", "h", 9]],
        ),
        worst: graph(
          [["a", "step", "Cart", "Peak hour"], ["b", "friction", "Item sold out", "Replace item"], ["c", "friction", "Surge fee", "Added late"], ["d", "friction", "Payment", "Timeout"], ["e", "success", "Order placed", "On retry"], ["f", "dropoff", "Switched app", "Competitor"], ["g", "dropoff", "Abandoned", "Frustrated"]],
          [["a", "b", 100], ["b", "c", 64], ["b", "f", 36], ["c", "d", 70], ["c", "g", 30], ["d", "e", 52], ["d", "g", 48]],
        ),
        new: graph(
          [["a", "step", "Cart", "Group order"], ["b", "step", "Invite friends", "Share link"], ["c", "hesitation", "Wait for others", "Idle time"], ["d", "step", "Split bill", "Per person"], ["e", "success", "Group order placed", "Higher value"], ["f", "success", "Solo checkout", "Skipped group"], ["g", "dropoff", "Group stalled", "Expired"]],
          [["a", "b", 55], ["a", "f", 45], ["b", "c", 100], ["c", "d", 74], ["c", "g", 26], ["d", "e", 100]],
        ),
      },
      perScenario: {
        best: insight(95, ["None significant"], ["Distraction at address"]),
        expected: insight(76, ["Coupon eligibility", "Late fees"], ["Bill summary", "Payment failure"]),
        worst: insight(23, ["Sold out items", "Surge fee"], ["Item replacement", "Payment timeout"]),
        new: insight(86, ["Waiting on others"], ["Expired group cart"]),
      },
    },
    {
      id: "sample-health",
      name: "Telehealth Booking",
      tag: "worst",
      brief:
        "A telehealth web app. Simulate a patient finding a doctor, choosing a slot, adding insurance, and joining a video consultation. Include older and accessibility users.",
      config: { deviceType: "desktop", userCount: 2000, personas: ["New users", "Accessibility users"], ageGroups: ["45-54", "55-64", "65+"] },
      definitions: {
        best: "A returning patient books a same-day slot with insurance on file.",
        expected: "Patients compare doctors, then struggle with insurance and camera setup.",
        worst: "Dense filters, small slot targets and rejected insurance stop booking.",
        new: "A guided symptom chat suggests one doctor and reads the insurance card.",
      },
      successRate: 43,
      distribution: { best: 12, expected: 45, worst: 33, new: 10 },
      summary:
        "Insurance entry and the camera permission prompt are where older patients struggle most. A large share fall into the worst-case path.",
      recommendations: [
        "Let patients photograph the insurance card instead of typing it.",
        "Run a camera and microphone check right after booking.",
        "Increase slot button size and contrast; support full keyboard use.",
        "Offer a phone-call fallback when video fails.",
      ],
      scenarios: {
        best: graph(
          [["a", "step", "Search", "Symptom"], ["b", "step", "Choose doctor", "Ratings"], ["c", "step", "Pick slot", "Today"], ["d", "step", "Insurance", "On file"], ["e", "success", "Consult joined", "On time"], ["f", "dropoff", "Exit", "No fit"]],
          [["a", "b", 100], ["b", "c", 92], ["b", "f", 8], ["c", "d", 100], ["d", "e", 100]],
        ),
        expected: graph(
          [["a", "step", "Search", "Symptom"], ["b", "hesitation", "Choose doctor", "Comparing"], ["c", "step", "Pick slot", "This week"], ["d", "friction", "Insurance form", "ID format"], ["e", "friction", "Camera prompt", "Blocked"], ["f", "success", "Consult joined", "Completed"], ["g", "dropoff", "Left at insurance", "Error loop"], ["h", "dropoff", "Missed visit", "No video"]],
          [["a", "b", 100], ["b", "c", 100], ["c", "d", 100], ["d", "e", 72], ["d", "g", 28], ["e", "f", 80], ["e", "h", 20]],
        ),
        worst: graph(
          [["a", "step", "Search", "Unsure terms"], ["b", "hesitation", "Filters", "Overwhelmed"], ["c", "friction", "Slot grid", "Tiny targets"], ["d", "friction", "Insurance form", "Rejected"], ["e", "success", "Booked by phone", "Support help"], ["f", "dropoff", "Left at filters", "Gave up"], ["g", "dropoff", "Abandoned", "No help"]],
          [["a", "b", 100], ["b", "c", 68], ["b", "f", 32], ["c", "d", 75], ["c", "g", 25], ["d", "e", 29], ["d", "g", 71]],
        ),
        new: graph(
          [["a", "step", "Symptom chat", "Guided"], ["b", "step", "Suggested doctor", "One choice"], ["c", "step", "Pick slot", "Next free"], ["d", "step", "Card photo", "Auto-fill"], ["e", "success", "Consult joined", "Pre-checked"], ["f", "hesitation", "Trust check", "Why this one?"], ["g", "dropoff", "Exit", "Wanted choice"]],
          [["a", "b", 100], ["b", "c", 70], ["b", "f", 30], ["f", "c", 60], ["f", "g", 40], ["c", "d", 100], ["d", "e", 100]],
        ),
      },
      perScenario: {
        best: insight(92, ["None significant"], ["No suitable doctor"]),
        expected: insight(58, ["Insurance format", "Camera permission"], ["Insurance form", "Video setup"]),
        worst: insight(15, ["Small slot targets", "Filter overload"], ["Filters", "Insurance rejection"]),
        new: insight(79, ["Trust in suggestion"], ["Limited choice"]),
      },
    },
    {
      id: "sample-saas",
      name: "SaaS Team Invite",
      tag: "new",
      brief:
        "A B2B project management tool. Simulate a workspace owner signing up, creating a workspace, importing tasks, inviting teammates, and the first teammate becoming active.",
      config: { deviceType: "desktop", userCount: 1500, personas: ["New users", "Power users"], ageGroups: ["25-34", "35-44", "45-54"] },
      definitions: {
        best: "An owner imports tasks and invites the team on day one.",
        expected: "Owners hit column mapping, then delay inviting teammates.",
        worst: "Lost verification email and an empty board lead to churn.",
        new: "Owners start from a template and invite the team with a link.",
      },
      successRate: 62,
      distribution: { best: 22, expected: 44, worst: 16, new: 18 },
      summary:
        "Activation depends on the first invite. Owners who skip inviting rarely return, while template-first onboarding keeps them engaged.",
      recommendations: [
        "Offer a starter template before asking for an import.",
        "Allow invite by shareable link as well as email.",
        "Nudge owners who skip invites after their first completed task.",
      ],
      scenarios: {
        best: graph(
          [["a", "step", "Sign up", "Work SSO"], ["b", "step", "Create workspace", "Auto-named"], ["c", "step", "Import tasks", "One click"], ["d", "step", "Invite team", "Directory"], ["e", "success", "Team active", "Same day"], ["f", "dropoff", "Exit", "Evaluating"]],
          [["a", "b", 100], ["b", "c", 93], ["b", "f", 7], ["c", "d", 100], ["d", "e", 100]],
        ),
        expected: graph(
          [["a", "step", "Sign up", "Email"], ["b", "step", "Create workspace", "Name, URL"], ["c", "friction", "Import tasks", "Column mapping"], ["d", "hesitation", "Invite team", "Not ready"], ["e", "success", "Team active", "Within a week"], ["f", "dropoff", "Left at import", "Too complex"], ["g", "step", "Solo trial", "Skipped invite"], ["h", "dropoff", "Went inactive", "No return"]],
          [["a", "b", 100], ["b", "c", 100], ["c", "d", 86], ["c", "f", 14], ["d", "e", 68], ["d", "g", 32], ["g", "h", 100]],
        ),
        worst: graph(
          [["a", "step", "Sign up", "Email verify"], ["b", "friction", "Verify email", "In spam"], ["c", "friction", "Import tasks", "File rejected"], ["d", "hesitation", "Empty board", "What next?"], ["e", "success", "Team active", "After support"], ["f", "dropoff", "Never verified", "Lost"], ["g", "dropoff", "Churned", "Empty product"]],
          [["a", "b", 100], ["b", "c", 69], ["b", "f", 31], ["c", "d", 100], ["d", "e", 24], ["d", "g", 76]],
        ),
        new: graph(
          [["a", "step", "Sign up", "From template"], ["b", "step", "Pick template", "By team type"], ["c", "step", "Try a task", "Sample data"], ["d", "step", "Share link", "Invite later"], ["e", "success", "Team active", "Link joins"], ["f", "success", "Solo power user", "Converts later"], ["g", "dropoff", "Exit", "Wrong template"]],
          [["a", "b", 100], ["b", "c", 89], ["b", "g", 11], ["c", "d", 66], ["c", "f", 34], ["d", "e", 100]],
        ),
      },
      perScenario: {
        best: insight(93, ["None significant"], ["Early evaluation exit"]),
        expected: insight(58, ["Column mapping", "Invite timing"], ["Import", "Skipped invite"]),
        worst: insight(17, ["Email in spam", "Empty board"], ["Verification", "Empty state"]),
        new: insight(89, ["Template choice"], ["Wrong template"]),
      },
    },
  ];

  const projects = {};
  const simulations = {};
  const contexts = {};
  const configs = {};
  const now = Date.now();

  samples.forEach((s, i) => {
    const at = new Date(now - i * 3_600_000).toISOString();
    projects[s.id] = { id: s.id, name: s.name, createdAt: at, lastModified: at, scenarioTag: s.tag, bookmarked: i === 0 };
    simulations[s.id] = {
      scenarios: s.scenarios,
      activeScenario: s.tag,
      isDirty: false,
      lastRunAt: new Date(now).toISOString(),
      cumulative: {
        successRate: s.successRate,
        distribution: s.distribution,
        summary: s.summary,
        perScenario: s.perScenario,
        recommendations: s.recommendations,
      },
    };
    contexts[s.id] = { context: s.brief, screens: [], messages: [], scenarioDefinitions: s.definitions };
    configs[s.id] = {
      regions: [],
      global: true,
      entryContext: "first-screen",
      intent: "",
      accessibilityAware: true,
      trafficMix: "mixed",
      ...s.config,
    };
  });

  const save = (key, state) => localStorage.setItem(key, JSON.stringify({ state, version: 0 }));
  save("geeknode.projects.v1", { projects });
  save("geeknode.simulation.v1", { byProject: simulations });
  save("geeknode.workspace.context.v1", { byProject: contexts });
  save("geeknode.project.config.v1", { byProject: configs });
  // The local gate only checks that a value exists; real API calls still need the real password.
  if (!localStorage.getItem("gn_password")) localStorage.setItem("gn_password", "local-demo");

  location.assign("/");
})();
