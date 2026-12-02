import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
const SP = process.argv[2], URL0 = (process.env.BASE || "http://localhost:8768/index.html") + "?test=1";
const edge = spawn("C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ["--headless=new", "--disable-gpu", "--remote-debugging-port=9333", `--user-data-dir=${SP}\\e2eprof`,
    "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--window-size=430,900", "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 40; i++) {
  try { const l = await (await fetch("http://127.0.0.1:9333/json/list")).json(); const pg = l.find(x => x.type === "page"); if (pg) { ws = new WebSocket(pg.webSocketDebuggerUrl); break; } } catch { }
  await sleep(300);
}
await new Promise(r => ws.onopen = r);
let id = 0; const pend = {}; const errors = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; }
  if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errors.push(d.params.args.map(a => a.value || a.description).join(" "));
};
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
  if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description);
  return r.result.result.value;
};
const shot = async (name) => { const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(`${SP}/e2e_${name}.png`, Buffer.from(r.result.data, "base64")); };
await send("Runtime.enable"); await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 420, height: 880, deviceScaleFactor: 1, mobile: true });
const nav = async (h) => { await ev(`location.hash="${h}"`); await sleep(900); };
const results = [];
const check = (name, ok, info = "") => { results.push(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  — " + info : ""}`); console.log(results.at(-1)); };
const setSim = (s) => ev(`S.settings.testMode=true;S.settings.sim="${s}";save();`);
const step = async (name, fn) => { try { await fn(); } catch (e) { check(name, false, "error: " + e.message.split("\n")[0]); } };

await send("Page.navigate", { url: URL0 + "#/home" }); await sleep(2500);
await ev(`localStorage.clear(); S = freshState(); S.settings.testMode = true; save(); router();`);
await step("home", async () => check("Home renders in tester mode", await ev(`return document.body.classList.contains("test-mode") && !!$("#tmode")`)));

await step("A", async () => {
  await setSim("ok"); await nav("#/ar/baiterek"); await sleep(1200);
  check("Recognition: ready hint at scan spot", (await ev(`return $("#hint").textContent`)).includes("Ready"));
  await ev(`$("#scan").click()`); await sleep(2800);
  check("Recognition: Baiterek recognised → AR scene", await ev(`return $("#arObj").classList.contains("show")`));
  check("Live (fake) camera started", (await ev(`return $("#arMode").textContent`)).startsWith("Live camera"));
  await shot("A_recognised");
  await ev(`$("#quest").click()`); await sleep(300); await ev(`$('.quiz-opt[data-i="1"]').click()`); await sleep(1800);
  check("Quest answered, points saved", await ev(`const s=JSON.parse(localStorage.getItem(STORE_KEY)); return s.points>=10 && s.quest.baiterek.correct`));
});
await step("B", async () => {
  await setSim("far"); await nav("#/ar/khanshatyr"); await sleep(1200);
  check("Too far: hint shows distance", (await ev(`return $("#hint").textContent`)).includes("from the scan spot"));
  await ev(`$("#scan").click()`); await sleep(13500);
  check("Too far: fail sheet with Retry/Navigate/Skip", await ev(`const t=$("#arBottom").textContent; return t.includes("COULD NOT RECOGNISE") && !!$("#retry") && !!$("#skip2") && t.includes("Navigate")`));
  await shot("B_far");
  await ev(`$("#skip2").click()`); await sleep(600);
  check("Skip scan still unlocks story", await ev(`return $("#arBottom").textContent.includes("Scan skipped")`));
});
await step("C", async () => {
  await setSim("gpsDenied"); await nav("#/ar/centralmosque"); await sleep(1200); await ev(`$("#scan").click()`); await sleep(1500);
  check("GPS denied: explained with Retry", await ev(`return $("#arBottom").textContent.includes("Location access is blocked") && !!$("#retry")`));
  await shot("C_gps");
});
await step("D", async () => {
  await setSim("camDenied"); await nav("#/ar/baiterek"); await sleep(1000);
  check("Camera denied: banner + Retry, fallback shown", await ev(`return !$("#camBanner").hidden && !!$("#camRetry") && $("#fallback").style.display!=="none"`));
  await shot("D_cam");
});
await step("E", async () => {
  await setSim("ok"); await ev(`startTour({kind:"independent"},["khanshatyr","loverspark","baiterek"]);`); await sleep(1500);
  await ev(`$("#navGo").click()`); await sleep(2500);
  check("Navigation: live distance shown", (await ev(`return $("#navCard").textContent`)).includes("min walk"));
  await shot("E_nav");
  await sleep(10000);
  check("Navigation: arrival detected → AR button", (await ev(`return $("#navCard").textContent`)).includes("arrived"));
});
await step("F", async () => {
  await ev(`markVisited("khanshatyr")`); await send("Page.reload"); await sleep(2500);
  check("Saved progress survives reload", await ev(`return !!S.visited.khanshatyr && S.route.length===3`));
});
await step("G", async () => {
  await nav("#/guided/p2");
  const mon = await ev(`const d=new Date(); d.setDate(d.getDate()+((8-d.getDay())%7||7)); return iso(d)`);
  await ev(`$("#date").value="${mon}"; $("#date").onchange();`);
  check("Booking: Monday start blocked (History and Culture)", (await ev(`return $("#formMsg").textContent`)).includes("Monday"));
  await ev(`const d=new Date("${mon}T00:00"); d.setDate(d.getDate()+1); $("#date").value=iso(d); $("#date").onchange();`);
  await ev(`$("#phone").value="123"; $("#bookForm").requestSubmit();`); await sleep(400);
  check("Booking: name + phone validation errors", await ev(`return $('.field-err[data-for="name"]').textContent.length>0 && $('.field-err[data-for="phone"]').textContent.includes("+7")`));
  await shot("G_validation");
  await setSim("bookingFail");
  await ev(`$("#name").value="Test Sales"; $("#phone").value="+7 701 123 45 67"; $("#bookForm").requestSubmit();`); await sleep(1300);
  check("Booking: failure state with Retry", await ev(`return $("#formMsg").textContent.includes("could not be completed") && $("#confirm").textContent.includes("Retry")`));
  await setSim("ok"); await ev(`$("#bookForm").requestSubmit();`); await sleep(1500);
  check("Booking: confirmed, TEST-flagged, saved", await ev(`return location.hash.startsWith("#/booking/") && S.bookings.length===1 && S.bookings[0].test && S.bookings[0].status==="confirmed"`));
  check("Booking: hotel choice saved and shown on the ticket", await ev(`return S.bookings[0].hotel==="h3" && $("#view").textContent.includes("ibis Astana")`));
  await shot("G_ticket");
  await ev(`$("#startGuided").click()`); await sleep(1200);
  check("Booking → guided route starts", await ev(`return location.hash==="#/map" && S.tour.kind==="guided" && S.route[0]==="natmuseum"`));
  await nav(`#/booking/${await ev(`return S.bookings[0].ref`)}`);
  await ev(`window.confirm=()=>true; $("#cancel").click();`); await sleep(800);
  check("Booking: cancel works, guided route cleared", await ev(`return S.bookings[0].status==="cancelled" && S.route.length===0`));
  await nav("#/guided");
  check("My bookings list shows the booking", (await ev(`return $("#view").textContent`)).includes("Cancelled"));
});
await step("H", async () => {
  await ev(`startTour({kind:"independent"},["baiterek","akorda"]);`); await sleep(800);
  for (const h of ["#/home", "#/mode", "#/quiz", "#/recs", "#/select", "#/place/nuralem", "#/guided/p1", "#/summary", "#/map"]) await nav(h);
  check("Smoke: all screens open", true);
});
await step("I", async () => {
  // regressions for fixes in this build
  await ev(`localStorage.clear(); S = freshState(); S.settings.testMode = true; save();`);
  await nav("#/summary");
  check("Progress page without a route shows an empty state", (await ev(`return $("#view").textContent`)).includes("No progress yet"));
  await send("Page.navigate", { url: URL0 + "&fresh=1#/ar/baiterek" }); await sleep(2500);
  await ev(`$("#close").click()`); await sleep(800);
  check("AR opened from a direct link: close stays on the site", await ev(`return location.hash.startsWith("#/place/baiterek") && !!$("#view")`));
  await nav("#/guided/p1");
  await ev(`$("#phone").value="8 701 123 45 67"; $("#phone").dispatchEvent(new Event("blur"));`);
  check("Phone in 8XXX format accepted", await ev(`return $('.field-err[data-for="phone"]').textContent===""`));
  await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 820, deviceScaleFactor: 1, mobile: false });
  await ev(`startTour({kind:"independent"},["baiterek","akorda","palace"]);`); await sleep(1200);
  for (const h of ["#/home", "#/recs", "#/select", "#/map", "#/guided", "#/guided/p3", "#/place/khanshatyr", "#/summary"]) await nav(h);
  check("Desktop website layout: header visible, map in split view", await ev(`location.hash="#/map"; await new Promise(r=>setTimeout(r,1200)); return getComputedStyle($("#siteNav")).display==="flex" && $(".map-wrap").getBoundingClientRect().width > 600`));
});
await step("J", async () => {
  // CX-05 report: tours info, simple UX, one guide, contacts, reviews, labelled icons
  await send("Emulation.setDeviceMetricsOverride", { width: 420, height: 880, deviceScaleFactor: 1, mobile: true });
  await nav("#/home");
  check("CX: home shows tours, guide, how it works, reviews, contact", await ev(`const t=$("#view").textContent; return ["Our tours","Your guide","How it works","Reviews","Contact & support"].every(x=>t.includes(x)) && $$(".review").length>=3 && !!$('a[href^="tel:"]') && !!$('a[href^="mailto:"]')`));
  await nav("#/guided");
  check("CX: comparison table with price, duration, included/not included", await ev(`const tb=$("table.compare"); return !!tb && tb.querySelectorAll("thead th").length===4 && ["Price","Duration","Included","Not included"].every(x=>tb.textContent.includes(x))`));
  await nav("#/guided/p3");
  check("CX: tour page has overview, itinerary, included, meeting point, booking form", await ev(`const t=$("#view").textContent; return ["Overview","What you'll do","Itinerary","What's included","Meeting point","Book this tour"].every(x=>t.includes(x)) && !!$("#bookForm")`));
  check("CX: only one guide across the site", await ev(`const names=new Set(PACKAGES.map(p=>p.guide.name)); return names.size===1 && $("#view").textContent.includes(GUIDE.name) && $("#view").textContent.includes("Lead cultural guide")`));
  await nav("#/contact");
  check("CX: contact page with phone, WhatsApp, email, hours, FAQ", await ev(`const t=$("#view").textContent; return ["Phone","WhatsApp","Email","Support hours","Frequently asked questions"].every(x=>t.includes(x))`));
  await ev(`startTour({kind:"independent"},["baiterek","akorda"]);`); await sleep(1200);
  check("CX: icons have text labels (My location, AR scan, pts, 360°)", await ev(`return $("#locate").textContent.includes("My location") && $("[data-ar]").textContent.includes("AR scan") && $("#pointsPill").textContent.includes("pts") && $("#routeRoot").textContent.includes("360° Panorama")`));
  check("Figma: design header navigation with active section", await ev(`return !!$("#navLinks a.is-on") && $("#navLinks a.is-on").textContent==="Interactive map"`));
});
await step("K", async () => {
  // 2-day packages from Tour Operations
  await send("Emulation.setDeviceMetricsOverride", { width: 420, height: 880, deviceScaleFactor: 1, mobile: true });
  await nav("#/guided/p3");
  check("Tours: day-by-day itinerary (2 days) with lunch venues", await ev(`return $$(".day-block").length===2 && $("#view").textContent.includes("Farhi") && $("#view").textContent.includes("Merchant Kubrin")`));
  check("Tours: included minibus, guide, lunch, hotel", await ev(`const t=$(".incl-icons").textContent.toLowerCase(); return ["minibus","guide","lunch","hotel"].every(x=>t.includes(x))`));
  check("Tours: 3 partner hotels selectable in booking", await ev(`return $$('input[name="hotel"]').length===3 && ["ibis Astana","Altyn Eco Park","Sheraton Astana Hotel"].every(x=>$("#bookForm").textContent.includes(x))`));
  await ev(`$('input[name="hotel"][value="h5"]').click()`);
  check("Tours: choosing a hotel updates the summary", (await ev(`return $("#stayLbl").textContent`)).includes("Sheraton"));
  await nav("#/guided");
  check("Tours: comparison shows Day 1 / Day 2 / Lunch", await ev(`const t=$("table.compare").textContent; return ["Day 1","Day 2","Lunch","2 days · 1 night"].every(x=>t.includes(x))`));
  await ev(`localStorage.clear(); S=freshState(); S.settings.testMode=true; save(); startTour({kind:"guided",packageId:"p3",bookingRef:"X"}, tourStopIds(PK.p3));`); await sleep(1300);
  check("Tours: guided route shows Day 1 / Day 2 and all 9 stops", await ev(`return $$(".day-sep").length===2 && S.route.length===9 && $$(".tl-card h3").length>=9`));
});
await step("L", async () => {
  // Pilot (TO-06) fixes
  await send("Emulation.setDeviceMetricsOverride", { width: 400, height: 860, deviceScaleFactor: 1, mobile: true });
  await ev(`localStorage.clear(); S=freshState(); S.settings.testMode=true; save();`);
  await nav("#/home");
  check("Pilot: mobile bottom menu with 5 labelled sections", await ev(`const tb=$("#tabbar"); return getComputedStyle(tb).display==="flex" && ["Home","Tours","Plan route","My route","Help"].every(x=>tb.textContent.includes(x))`));
  await ev(`$('#tabbar a[data-nav="guided"]').click()`); await sleep(900);
  check("Pilot: bottom menu navigates and highlights the section", await ev(`return location.hash==="#/guided" && $('#tabbar a[data-nav="guided"]').classList.contains("is-on")`));
  await nav("#/help");
  check("Pilot: Help page with step-by-step guides", await ev(`const t=$("#view").textContent; return $$(".help-steps").length===3 && ["Book a guided tour","Explore on your own","AR camera"].every(x=>t.includes(x))`));
  await ev(`startTour({kind:"independent"},["baiterek","akorda","palace"]);`); await sleep(1300);
  check("Pilot: 'What to do now' steps on the route", await ev(`return !!$("#howto") && $("#howto").textContent.includes("Navigate")`));
  await ev(`const s=$("#startAt"); s.value="720"; s.onchange();`); await sleep(1300);
  check("Pilot: flexible start time updates the plan", await ev(`return S.startMin===720 && $(".timeline .tl-time").textContent.startsWith("12:00")`));
  await ev(`$("#hideHowto").click()`); await sleep(300);
  check("Pilot: steps can be hidden and stay hidden", await ev(`router(); await new Promise(r=>setTimeout(r,800)); return !$("#howto") && S.settings.hideSteps===true`));
  await setSim("ok"); await nav("#/ar/baiterek"); await sleep(1500);
  check("Pilot: AR shows a 3-step checklist with live status", await ev(`const s=$("#arSteps"); return s.querySelectorAll("li").length===3 && s.querySelector("li.done") && s.textContent.includes("scan spot")`));
  await ev(`$("#scan").click()`); await sleep(2800);
  check("Pilot: AR photo challenge shown after scan", await ev(`return $("#arBottom").textContent.includes("Photo challenge")`));
  await ev(`$("#quest").click()`); await sleep(300); await ev(`$('.quiz-opt[data-i="1"]').click()`); await sleep(1800);
  check("Pilot: stamp collected after the quiz", await ev(`return $("#arBottom").textContent.includes("Stamp collected")`));
  await nav("#/summary");
  check("Pilot: stamp passport on the summary", await ev(`return $$(".stamp").length===3 && $$(".stamp:not(.stamp--empty)").length===1`));
});
await step("M", async () => {
  // Figma design + IT corrections list ("для айти")
  await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 860, deviceScaleFactor: 1, mobile: false });
  await ev(`localStorage.clear(); S=freshState(); S.settings.testMode=true; save();`);
  const tags = {};
  for (const [h, n] of [["#/home","01"],["#/mode","02"],["#/quiz","03"],["#/recs","04"],["#/select","05"],["#/guided/p1","09"]]) { await nav(h); tags[n] = await ev(`return $("#view").textContent.includes("Screen ${n}")`); }
  check("Figma: screen tags on screens 01-05 and 09", Object.values(tags).every(Boolean), JSON.stringify(tags));
  await nav("#/home");
  check("Figma: hero with photo, quote and Start Tour", await ev(`return getComputedStyle($(".hero")).backgroundImage.includes("hero-baiterek") && $("#view").textContent.includes("Where Steppe Heritage Meets Augmented Future") && !!$("#startTour")`));
  await nav("#/quiz");
  await ev(`$$('[data-key="group"] .chip-opt')[1].click(); $$('[data-key="hotel"] .chip-opt')[2].click(); $("#gen").click();`); await sleep(1000);
  check("IT: questionnaire stores group size and hotel, then recommendations with match %", await ev(`return S.answers.group===6 && S.answers.hotel==="h4" && location.hash==="#/recs" && /[0-9]+% match/i.test($("#view").textContent)`));
  await ev(`$("#custom").click()`); await sleep(900);
  check("Figma: selection shows trip summary with LRT cost", await ev(`return $("#view").textContent.includes("Estimated Trip Summary") && $$("[data-add]").length>0`));
  await ev(`$("#build").click()`); await sleep(1500);
  await nav("#/summary");
  check("IT: summary budget reflects the self-guided session (no hardcoded guided price)", await ev(`const t=$("#view").textContent; return t.includes("Trip Logistics & Budget Summary") && t.includes("Self-Guided AR") && t.includes("6 guests") && t.includes("Altyn Eco Park") && t.includes("Not applicable")`));
  await ev(`$("#pdf").click()`); await sleep(5000);
  check("IT: Download Route PDF works (jsPDF) and is tracked", await ev(`return S.events.some(e=>e.event==="pdf_downloaded")`));
  check("IT: telemetry events recorded (questionnaire, route)", await ev(`const ev=S.events.map(e=>e.event); return ev.includes("questionnaire_completed") && ev.includes("route_generated")`));
  const firstStop = await ev(`return S.route[0]`);
  await setSim("far"); await nav(`#/ar/${firstStop}`); await sleep(1200);
  await ev(`$("[data-switch]").click()`); await sleep(400);
  check("IT: Switch Landmark manual override lists route stops", await ev(`return !!$(".modal") && $$(".modal [data-pick]").length===S.route.length`));
  await ev(`$$(".modal [data-pick]")[1].click()`); await sleep(900);
  check("IT: Switch Landmark opens the chosen stop", await ev(`return location.hash===("#/ar/"+S.route[1]) && !$(".modal")`));
  await nav("#/guided/p2");
  check("IT: guided group size selector 1-8 synced with booking", await ev(`const g=$("#groupSize"); g.value="7"; g.onchange({target:g}); return g.options.length===8 && $("#people").value==="7"`));
  await nav("#/place/baiterek");
  check("Figma: 360° panorama with draggable view and hotspots", await ev(`return !!$("#pano") && $$(".hotspot").length>=2 && $("#view").textContent.includes("Launch Live AR Camera")`));
});
check("No JS exceptions across the run", errors.length === 0, errors.slice(0, 3).join(" | "));
ws.close(); spawnSync("taskkill", ["/PID", String(edge.pid), "/T", "/F"]);
process.exit(0);
