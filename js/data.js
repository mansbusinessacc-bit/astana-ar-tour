/* Build info — shown on the home screen so pilot testers can report the exact build */
const APP_VERSION = "2.0.0";
/* AR scene texts stay "draft" until SP-03 content approval is received */
const CONTENT = { arScenesApproved: false };

/* =========================================================
   Astana AR Tour — MVP data
   Source: TOUR.pdf (Tour Operations Team) + MVP Guided Tour Handbook.
   Coordinates are approximate (to be verified on site by Tour Operations).
   ========================================================= */

const CATEGORIES = {
  Historical:   { label: "Historical",            color: "#b45309" },
  Cultural:     { label: "Cultural",              color: "#7c3aed" },
  Youth:        { label: "Youth & modern",        color: "#0891b2" },
  Architecture: { label: "Architecture & photo",  color: "#be185d" },
  Family:       { label: "Family",                color: "#16a34a" },
  All:          { label: "Must-see",              color: "#4338ca" },
  Parks:        { label: "Parks & waterfront",    color: "#1f8a6a" },
};

const LANDMARKS = [
  {
    id: "baiterek", n: 1, name: "Baiterek Tower", emoji: "🌳", photo: "img/baiterek.jpg", pano: "img/hero-baiterek.jpg", ticket: 2500,
    blurb: "The 97-meter golden monument symbolizing 1997—Astana's capital inauguration—inspired by the Kazakh legend of the Samruk bird.",
    arTitle: "The Golden Sphere & 1997 Skyline Shift", monoTitle: "Symbol of Kazakhstan's Capital",
    address: "Nurzhol Boulevard 14", cats: ["All", "Cultural", "Youth", "Architecture"],
    lat: 51.12825, lng: 71.43053, visitMin: 60, zone: "z1",
    recog: { scan: { lat: 51.12835, lng: 71.42790 }, radius: 150, headingTol: 35, spot: "Nurzhol Boulevard, ~180 m west of the tower, facing east" },
    hours: "Open 10:00–21:00",
    desc: "Unveiled to commemorate 1997—the year Astana became the capital of Kazakhstan—Baiterek translates the ancient Kazakh myth of the sacred Tree of Life and the golden egg laid by the mythical bird Samruk into steel and gold-tinted glass.",
    facts: [
      "The viewing level is at 97 m — a reference to 1997, when the capital moved to Astana.",
      "From the deck you can see the whole central axis, from Khan Shatyr to Ak Orda.",
    ],
    ar: "Look up at the 22-meter chameleonic glass sphere: its hue shifts with sunlight across the Ishim River. In AR the bird Samruk circles the golden egg.",
    quest: { q: "Why is the viewing deck placed at 97 metres?", options: ["It is the tower's maximum height", "It marks 1997, the year the capital moved", "It is a building safety rule"], a: 1 },
  },
  {
    id: "nurzhol", n: 2, name: "Nurzhol Boulevard & Singing Fountains", emoji: "⛲", ticket: 0,
    address: "Nurzhol Boulevard, between Baiterek and Khan Shatyr", cats: ["Youth", "Cultural", "Architecture", "Parks"],
    lat: 51.12640, lng: 71.42150, visitMin: 40, zone: "z1",
    hours: "Open 24/7 · fountains run in the warm season",
    desc: "A walk past very different buildings: government towers, residential blocks, glass and golden roofs. Each building tells something about the new capital.",
    facts: [
      "The boulevard is the central axis of the master plan of the new capital.",
      "The singing fountains run in the warm season.",
    ],
    ar: "Floating labels name each building on the boulevard and its architect.",
    quest: { q: "Find the detail: which two landmarks close the boulevard at its ends?", options: ["Khan Shatyr and Ak Orda", "EXPO and Astana Arena", "Opera and Central Park"], a: 0 },
  },
  {
    id: "khanshatyr", n: 3, name: "Khan Shatyr", emoji: "⛺", photo: "img/khan-shatyr.jpg", ticket: 0,
    blurb: "Norman Foster's 150m translucent tensile marquee. Features indoor tropical sky beach, retail atrium, and panoramic views.",
    arTitle: "The Khan's Tent of Light", monoTitle: "A Tent for a Nomadic Capital",
    address: "Turan Ave 37", cats: ["Youth", "Cultural", "Architecture", "All"],
    lat: 51.13240, lng: 71.40360, visitMin: 45, zone: "z1",
    recog: { scan: { lat: 51.13190, lng: 71.40720 }, radius: 150, headingTol: 35, spot: "Square in front of the main (east) entrance" },
    hours: "Daily 10:00–22:00 (verify)",
    desc: "A transparent tent-shaped centre designed by Norman Foster and opened in 2010. It keeps a mild climate inside a city with very cold winters and hot summers.",
    facts: [
      "Its Kazakh name means “the Khan's tent” and echoes the nomadic home.",
      "Designed by Foster + Partners, opened in 2010.",
    ],
    ar: "A traditional yurt appears next to the building to compare the shapes.",
    quest: { q: "Which architect designed Khan Shatyr?", options: ["Zaha Hadid", "Norman Foster", "Frank Gehry"], a: 1 },
  },
  {
    id: "loverspark", n: 4, name: "Lovers' Park", emoji: "💞", ticket: 0,
    address: "Across the road from Khan Shatyr, start of Nurzhol Boulevard", cats: ["Youth", "Cultural", "Parks"],
    lat: 51.13000, lng: 71.40980, visitMin: 20, zone: "z1",
    hours: "Open 24/7",
    desc: "A green space on the capital's main axis. Here the story of how the city grew from 1997 is told — and how its master plan was drawn on an open steppe.",
    facts: ["In 1997 the capital moved from Almaty to Akmola (later renamed Astana)."],
    ar: "A time-lapse of the steppe turning into the modern skyline.",
    quest: { q: "From which city did the capital move in 1997?", options: ["Shymkent", "Karaganda", "Almaty"], a: 2 },
  },
  {
    id: "akorda", n: 5, name: "Ak Orda (exterior view)", emoji: "🏛️", ticket: 0,
    address: "Bend of the Yesil River, east end of Nurzhol Boulevard", cats: ["Historical", "Architecture"],
    lat: 51.12575, lng: 71.44660, visitMin: 20, zone: "z1", viewOnly: true,
    hours: "Exterior view only",
    desc: "The presidential residence, seen from the boulevard. A good place to learn the symbols of the state flag.",
    facts: ["The flag shows a golden sun and a steppe eagle on a sky-blue field."],
    ar: "The state flag unfolds in AR with labels for each symbol.",
    quest: { q: "What is shown on the flag of Kazakhstan?", options: ["A golden sun and a steppe eagle", "A star and a crescent", "A horse and a mountain"], a: 0 },
  },
  {
    id: "palace", n: 6, name: "Palace of Peace and Reconciliation", emoji: "🔺", ticket: 0,
    address: "Tauelsizdik Ave 57", cats: ["Cultural", "Historical", "Architecture"],
    lat: 51.12290, lng: 71.46370, visitMin: 25, zone: "z2",
    hours: "Exterior view (interior hours: verify)",
    desc: "A pyramid designed by Norman Foster to host the Congress of Leaders of World and Traditional Religions — a symbol of dialogue between cultures in a country of many peoples.",
    facts: ["Locals simply call it “the pyramid”."],
    ar: "The pyramid's glass apex lights up with doves of peace.",
    quest: { q: "What event was the pyramid built to host?", options: ["The Winter Asian Games", "The Congress of Leaders of World and Traditional Religions", "EXPO 2017"], a: 1 },
  },
  {
    id: "hazratsultan", n: 7, name: "Hazrat Sultan Mosque", emoji: "🕌", photo: "img/hazrat-sultan.jpg", ticket: 0,
    blurb: "One of Central Asia's largest mosques, uniting classic Islamic domes, white marble colonnades, and traditional Kazakh ornament.",
    arTitle: "Domes, Marble & Steppe Ornament", monoTitle: "Faith and Ornament",
    address: "Tauelsizdik Ave 48", cats: ["Cultural", "Historical", "Architecture"],
    lat: 51.12550, lng: 71.47220, visitMin: 55, zone: "z2", viewOnly: true,
    recog: { scan: { lat: 51.12550, lng: 71.47000 }, radius: 150, headingTol: 35, spot: "Plaza on the west side, facing the main entrance (exterior only)" },
    hours: "Exterior only · avoid prayer times (esp. Friday midday)",
    desc: "One of the largest mosques in Central Asia. A story about how Islam sits alongside older steppe traditions in Kazakh culture.",
    facts: ["Dress code nearby: shoulders and knees covered.", "Photograph only from permitted areas; no photos of worshippers."],
    ar: "Ornament patterns of the facade are highlighted and explained.",
    quest: { q: "Find the detail: how many minarets does the mosque have?", options: ["Two", "Four", "Six"], a: 1 },
  },
  {
    id: "natmuseum", n: 8, name: "National Museum of Kazakhstan", emoji: "🏺",
    address: "Tauelsizdik Ave 54 (corner of Nazhimedenov St)", cats: ["Historical", "Cultural"],
    lat: 51.11880, lng: 71.47040, visitMin: 75, zone: "z2", indoor: true,
    hours: "Tue–Sun 10:00–18:00 · closed Mondays",
    desc: "From Saka gold and nomad life to the Kazakh Khanate and independence. Three objects tell the story: a gold piece, a yurt part and an independence-era item.",
    facts: ["Free cloakroom and lockers; café inside.", "Main indoor warm-up stop for cold days."],
    ar: "The Golden Man warrior appears in full armour.",
    quest: { q: "Which Saka-era find became a national symbol?", options: ["The Golden Man", "The Silver Horse", "The Bronze Eagle"], a: 0 },
  },
  {
    id: "mangilikel", n: 9, name: "Mangilik El Arch and Monument", emoji: "🏟️", ticket: 0,
    address: "Mangilik El Ave × Ulytau Alley, near the Botanical Garden", cats: ["Historical", "Cultural", "Architecture"],
    lat: 51.09620, lng: 71.42050, visitMin: 25, zone: "z3",
    hours: "Open 24/7",
    desc: "The symbol of an independent country and the avenue that carries its name — the road from independence in 1991 to the capital move in 1997.",
    facts: ["“Mangilik El” means “Eternal Nation”.", "Kazakhstan became independent on 16 December 1991."],
    ar: "Key dates from 1991 to 1997 appear along the arch.",
    quest: { q: "What does “Mangilik El” mean?", options: ["Golden Steppe", "Eternal Nation", "Great Road"], a: 1 },
  },
  {
    id: "alemai", n: 10, name: "Alem.ai (Museum of the Singularity)", emoji: "🤖",
    address: "Mangilik El Ave 55/1", cats: ["Youth", "Cultural"],
    lat: 51.08800, lng: 71.41820, visitMin: 40, zone: "z3", indoor: true, lesserKnown: true,
    hours: "Verify on site",
    desc: "A centre about artificial intelligence and future technologies on the EXPO grounds.",
    facts: ["“Älem” means “world” in Kazakh."],
    ar: "An AI hologram guide greets you in Kazakh and English.",
    quest: { q: "What does the Kazakh word “älem” mean?", options: ["World", "Future", "Light"], a: 0 },
  },
  {
    id: "opera", n: 11, name: "Astana Opera", emoji: "🎭",
    address: "Dinmukhamed Konayev St 1, Left Bank", cats: ["Cultural", "Architecture"],
    lat: 51.13720, lng: 71.41300, visitMin: 25, zone: "z1",
    hours: "Box office & tours: verify",
    desc: "One of the largest opera houses in the region, built in a neoclassical style.",
    facts: ["Opera and ballet performances run through the season."],
    ar: "A ballerina silhouette dances on the front steps.",
    quest: { q: "What is performed at Astana Opera?", options: ["Only concerts", "Opera and ballet", "Cinema premieres"], a: 1 },
  },
  {
    id: "prespark", n: 12, name: "Presidential Park & embankment", emoji: "🌿", ticket: 0,
    address: "Next to Ak Orda, Yesil embankment", cats: ["Youth", "Cultural", "Family", "Parks"],
    lat: 51.12280, lng: 71.45500, visitMin: 40, zone: "z2",
    hours: "Open 24/7 · public toilets near the observation deck",
    desc: "A green walk along the water, with a view of Ak Orda. A calm end of the day.",
    facts: ["The park runs along the Yesil (Ishim) river."],
    ar: "The river glows with a timeline of the city's growth.",
    quest: { q: "Which river does the park run along?", options: ["Ural", "Irtysh", "Yesil (Ishim)"], a: 2 },
  },
  {
    id: "arena", n: 13, name: "Astana Arena (exterior)", emoji: "⚽", ticket: 0,
    address: "Kabanbay Batyr Ave 11/4 · LRT line", cats: ["Youth", "Architecture"],
    lat: 51.10830, lng: 71.40260, visitMin: 20, zone: "z3", viewOnly: true,
    hours: "Exterior view only",
    desc: "The city's main stadium, seen from the LRT station. Why does a stadium sit next to the rail line?",
    facts: ["The arena has a retractable roof, so matches are possible in any weather."],
    ar: "The roof opens and closes in AR.",
    quest: { q: "What makes the arena usable in winter?", options: ["Heated seats only", "A retractable roof", "An underground pitch"], a: 1 },
  },
  {
    id: "lrt", n: 14, name: "LRT line — Tarlan Astana", emoji: "🚈",
    address: "Airport ↔ Nurly Zhol station (18 stations)", cats: ["Youth", "All"],
    lat: 51.12650, lng: 71.43750, visitMin: 15, zone: "z1", isLRT: true,
    hours: "Verify current timetable and fare (~200 ₸)",
    desc: "Astana's light rail opened on 16 May 2026: a driverless line with 18 stations over about 22.4 km, from the airport to Nurly Zhol station. Renamed Tarlan Astana in July 2026.",
    facts: ["The elevated line lets you see more landmarks on the way.", "Stations include Atameken, Esil, Mangilik El, Astana Zhuldyzy, Nura, Baiterek and National Museum."],
    ar: "LRT story card: why the line was built, how it was delayed and finally opened.",
    quest: { q: "How many stations does the LRT line have?", options: ["12", "18", "24"], a: 1 },
  },
  {
    id: "megasilkway", n: 15, name: "Mega Silk Way", emoji: "🛍️",
    address: "Kabanbay Batyr Ave 62", cats: ["Youth"],
    lat: 51.08960, lng: 71.40840, visitMin: 20, zone: "z3", indoor: true,
    hours: "Daily 10:00–22:00 (verify)",
    desc: "The name points to the Silk Road, the ancient trade route that crossed the Kazakh steppe. A warm walk-through stop.",
    facts: ["Silk, spices, tea and ideas travelled along the Silk Road."],
    ar: "A caravan of camels walks through the mall atrium.",
    quest: { q: "What travelled along the Silk Road?", options: ["Only gold", "Silk, spices, tea and ideas", "Oil and gas"], a: 1 },
  },
  {
    id: "nu", n: 16, name: "Nazarbayev University (view only)", emoji: "🎓", ticket: 0,
    address: "Kabanbay Batyr Ave 53, opposite Mega Silk Way", cats: ["Youth", "Cultural"],
    lat: 51.09030, lng: 71.39800, visitMin: 15, zone: "z3", viewOnly: true,
    hours: "View from outside only",
    desc: "An English-language research university founded in 2010 — a symbol of the country's focus on education and science.",
    facts: ["Founded in 2010.", "Teaching is in English."],
    ar: "Floating icons of the university's schools appear over the campus.",
    quest: { q: "In which language are most courses taught?", options: ["English", "French", "German"], a: 0 },
  },
  {
    id: "expo", n: 17, name: "EXPO park and territory", emoji: "⚡", ticket: 0,
    address: "EXPO grounds", cats: ["Youth", "Cultural", "Architecture"],
    lat: 51.08780, lng: 71.41300, visitMin: 30, zone: "z3",
    hours: "Open 24/7",
    desc: "EXPO 2017 was held on the theme of future energy. After the exhibition the pavilions found new lives.",
    facts: ["The theme of EXPO 2017 was “Future Energy”."],
    ar: "Wind turbines and solar panels appear over the pavilions.",
    quest: { q: "What was the theme of EXPO 2017?", options: ["Future Energy", "Smart Cities", "Space Travel"], a: 0 },
  },
  {
    id: "nuralem", n: 33, name: "Nur-Alem — Museum of the Future", emoji: "🔮", ticket: 2500,
    address: "EXPO grounds, central sphere", cats: ["Youth", "Cultural", "Architecture"],
    lat: 51.08960, lng: 71.41580, visitMin: 55, zone: "z3", indoor: true,
    hours: "Daily 10:00–20:00 (verify)",
    desc: "A sphere 80 m across — the central pavilion of EXPO 2017. Eight floors show how people make energy from sun, wind, water and more.",
    facts: ["80 m in diameter.", "8 floors of exhibitions."],
    ar: "The sphere splits into floors, each labelled with its energy theme.",
    quest: { q: "How many floors does Nur-Alem have?", options: ["5", "8", "12"], a: 1 },
  },
  {
    id: "ballet", n: 18, name: "Astana Ballet theatre", emoji: "🩰",
    address: "Uly Dala St 9", cats: ["Cultural"],
    lat: 51.09450, lng: 71.41000, visitMin: 15, zone: "z3",
    hours: "Exterior; evening performances (tickets via theatre)",
    desc: "The capital's ballet company. How classical ballet came to Kazakhstan and how Kazakh themes and music appear on stage.",
    facts: ["Optional: book an evening ballet performance."],
    ar: "Dancers in national costumes perform on the square.",
    quest: { q: "What appears on stage at Astana Ballet besides classics?", options: ["Kazakh themes and music", "Only foreign plays", "Circus acts"], a: 0 },
  },
  {
    id: "botanical", n: 19, name: "Botanical Garden", emoji: "🌸", ticket: 932,
    address: "Near Astana Arena and the Mangilik El Arch", cats: ["Cultural", "Family", "Parks"],
    lat: 51.10350, lng: 71.41550, visitMin: 35, zone: "z3",
    hours: "Daily (verify season hours)",
    desc: "A green stop that shows the plants of the steppe and beyond — a calm break after the city.",
    facts: ["Good for families and a quiet rest."],
    ar: "Steppe tulips bloom around you in AR.",
    quest: { q: "Which wild flower is famous in the Kazakh steppe?", options: ["Tulip", "Orchid", "Lotus"], a: 0 },
  },
  {
    id: "houseministers", n: 20, name: "House of Ministers (exterior)", emoji: "🏢", ticket: 0,
    address: "Mangilik El Ave 8 (Syganak side)", cats: ["Historical", "Architecture"],
    lat: 51.12710, lng: 71.43920, visitMin: 20, zone: "z1", viewOnly: true,
    hours: "Exterior only",
    desc: "The government quarter of the new capital. The ministries moved here after 1997; Baiterek is seen in the distance.",
    facts: ["Meeting point of the History & Independence guided tour (Syganak side, 10:00)."],
    ar: "Labels show which ministry sits in which block.",
    quest: { q: "Which tower can you see in the distance from here?", options: ["Baiterek", "Eiffel Tower", "Kok-Tobe TV tower"], a: 0 },
  },
  {
    id: "firstpresident", n: 21, name: "Museum of the First President", emoji: "📜",
    address: "Beibitshilik St 11 (Abay Ave)", cats: ["Historical"],
    lat: 51.16620, lng: 71.41960, visitMin: 60, zone: null, indoor: true, lesserKnown: true,
    hours: "Verify on site",
    desc: "A history museum on the right bank, housed in the former presidential residence.",
    facts: ["Optional add-on; can replace the National Museum if it is closed."],
    ar: "Archive photos of the early capital float in the halls.",
    quest: { q: "On which bank of the river is this museum?", options: ["Left bank", "Right bank", "On an island"], a: 1 },
  },
  {
    id: "modernart", n: 22, name: "Museum of Modern Art", emoji: "🎨",
    address: "Respublika Ave 3", cats: ["Cultural"],
    lat: 51.16900, lng: 71.42900, visitMin: 45, zone: null, indoor: true, lesserKnown: true,
    hours: "Verify on site",
    desc: "Kazakh and international modern art on the right bank.",
    facts: ["A quiet indoor stop for art lovers."],
    ar: "A painting comes alive and tells its story.",
    quest: { q: "What kind of art is shown here?", options: ["Modern and contemporary art", "Only icons", "Only sculpture"], a: 0 },
  },
  {
    id: "seyfullin", n: 23, name: "Seyfullin Museum", emoji: "✒️",
    address: "Mukhtar Auezov St 20", cats: ["Historical", "Cultural"],
    lat: 51.17350, lng: 71.42300, visitMin: 40, zone: null, indoor: true, lesserKnown: true,
    hours: "Verify on site",
    desc: "A museum about Saken Seifullin, poet, writer and statesman of the early 20th century.",
    facts: ["The oldest wooden building in the city, built in the 19th century.", "Saken Seifullin was one of the founders of modern Kazakh literature."],
    ar: "Lines of his poetry float in the air.",
    quest: { q: "Saken Seifullin is best known as a…", options: ["Poet and writer", "Football player", "Architect"], a: 0 },
  },
  {
    id: "manuscripts", n: 24, name: "National Center of Manuscripts and Rare Books", emoji: "📚",
    address: "Nurzhol Boulevard 12", cats: ["Cultural", "Historical"],
    lat: 51.12780, lng: 71.42500, visitMin: 40, zone: "z1", indoor: true, lesserKnown: true,
    hours: "Verify on site",
    desc: "Rare books and manuscripts that tell the written history of the steppe.",
    facts: ["Right on the boulevard — easy to add to a city walk."],
    ar: "An ancient manuscript opens and its pages turn.",
    quest: { q: "What does this centre keep?", options: ["Manuscripts and rare books", "Cars", "Coins only"], a: 0 },
  },
  {
    id: "military", n: 25, name: "National Military-Patriotic Center", emoji: "🎖️",
    address: "Respublika Ave 2 (Military-Historical Museum)", cats: ["Historical", "Youth"],
    lat: 51.16700, lng: 71.43300, visitMin: 45, zone: null, indoor: true, lesserKnown: true,
    hours: "Verify on site",
    desc: "The Military-Historical Museum of the Armed Forces of Kazakhstan.",
    facts: ["Open-air display of equipment (verify)."],
    ar: "Historic uniforms appear on a virtual mannequin.",
    quest: { q: "What is the official name of the museum here?", options: ["Military-Historical Museum", "Space Museum", "Railway Museum"], a: 0 },
  },
  {
    id: "firefighters", n: 26, name: "Museum of Firefighters and Rescuers", emoji: "🚒",
    address: "Zhakyp Omarov St 91", cats: ["Family", "Youth"],
    lat: 51.16000, lng: 71.47000, visitMin: 35, zone: null, indoor: true, lesserKnown: true,
    hours: "Verify on site",
    desc: "A family-friendly museum about firefighters and rescue services.",
    facts: ["Emergency numbers in Kazakhstan: 112 unified, 101 fire."],
    ar: "A fire truck parks next to you in AR.",
    quest: { q: "Which number calls the fire service in Kazakhstan?", options: ["101", "911", "999"], a: 0 },
  },
  {
    id: "space", n: 27, name: "National Space Center (open-air)", emoji: "🚀",
    address: "Turan Ave 89", cats: ["Family", "Youth"],
    lat: 51.11700, lng: 71.38700, visitMin: 35, zone: null, lesserKnown: true,
    hours: "Seasonal, verify",
    desc: "An open-air display about Kazakhstan's space programme.",
    facts: ["Kazakhstan is home to Baikonur, the world's first spaceport."],
    ar: "A rocket launches from the square.",
    quest: { q: "Which famous cosmodrome is located in Kazakhstan?", options: ["Cape Canaveral", "Baikonur", "Kourou"], a: 1 },
  },
  {
    id: "ailand", n: 28, name: "Ailand Family Recreation Center", emoji: "🎡",
    address: "Korgalzhyn Hwy 2", cats: ["Family"],
    lat: 51.14620, lng: 71.41420, visitMin: 60, zone: null, indoor: true,
    hours: "Verify on site",
    desc: "An indoor family recreation centre — a good warm stop with children.",
    facts: ["Indoor — useful on cold days."],
    ar: "Cartoon characters invite kids to a mini-game.",
    quest: { q: "Ailand is mainly designed for…", options: ["Families with children", "Business meetings", "Sports teams"], a: 0 },
  },
  {
    id: "centralpark", n: 29, name: "Central Park", emoji: "🌳", ticket: 0,
    address: "Turan Ave 4/2", cats: ["Family", "Youth", "Parks"],
    lat: 51.14400, lng: 71.41100, visitMin: 30, zone: null,
    hours: "Open 24/7",
    desc: "A large city park on the Yesil river with paths and attractions.",
    facts: ["Good place for a family break."],
    ar: "Seasonal AR: falling leaves or snowflakes with facts about the park.",
    quest: { q: "Which river flows past Central Park?", options: ["Yesil", "Syr Darya", "Ili"], a: 0 },
  },
  {
    id: "centralmosque", n: 30, name: "Main Mosque (Astana Grand Mosque)", emoji: "🕌", ticket: 0,
    address: "Mangilik El Ave 65", cats: ["Historical", "Cultural", "Architecture"],
    lat: 51.08300, lng: 71.44900, visitMin: 25, zone: null, lesserKnown: true,
    recog: { scan: { lat: 51.08450, lng: 71.44900 }, radius: 150, headingTol: 35, spot: "Main square in front of the entrance (exterior only)" },
    hours: "Exterior · avoid prayer times",
    desc: "One of the largest mosques in Central Asia, opened in 2022.",
    facts: ["Dress code nearby: shoulders and knees covered."],
    ar: "Patterns of the domes are highlighted and explained.",
    quest: { q: "This mosque is one of the largest in…", options: ["Central Asia", "Europe", "South America"], a: 0 },
  },
  {
    id: "bozok", n: 31, name: "Bozok settlement", emoji: "🏺",
    address: "About 10–11 km from the centre", cats: ["Historical"],
    lat: 51.09500, lng: 71.33000, visitMin: 90, zone: null, far: true, lesserKnown: true,
    hours: "Half-day trip · taxi / minibus",
    desc: "Medieval archaeology near the capital — the ruins of an ancient settlement.",
    facts: ["Optional add-on, half-day, reached by taxi or minibus."],
    ar: "The medieval walls are rebuilt in AR.",
    quest: { q: "Bozok is an archaeological site of which era?", options: ["Medieval", "Soviet", "21st century"], a: 0 },
  },
  {
    id: "alzhir", n: 32, name: "ALZHIR Memorial", emoji: "🕯️",
    address: "Akmol village, Lineynaya 2b (outside the city)", cats: ["Historical"],
    lat: 51.00130, lng: 71.06020, visitMin: 120, zone: null, far: true, lesserKnown: true,
    hours: "Half-day trip · plan food in advance",
    desc: "A memorial and museum on the site of the Akmola camp for wives of “traitors to the Motherland” in the Stalin era.",
    facts: ["Optional add-on outside the city; reached by taxi, car or minibus."],
    ar: "Names of former prisoners appear on the memorial wall (respectful mode, no game elements).",
    quest: { q: "Who were the main prisoners of the ALZHIR camp?", options: ["Wives of repressed men", "Prisoners of war", "Gold miners"], a: 0 },
  },
];

LANDMARKS.push(
  {
    id: "kubrin", n: 34, name: "Merchant Kubrin's House", emoji: "🏚️", ticket: 0,
    address: "Old Akmola, right bank (verify)", cats: ["Historical", "Architecture"],
    lat: 51.17450, lng: 71.41850, visitMin: 20, zone: "z4", viewOnly: true, lesserKnown: true,
    hours: "Exterior · photo stop",
    desc: "The house of Vasily Kubrin, son of the Akmola merchant Matvey Kubrin — one of the few merchant houses left from old Akmola.",
    facts: ["After the October Revolution of 1917 it housed state institutions, the militia, a pioneers' house and a museum.", "After 1991 it housed the city archives and the Embassy of Ukraine.", "Today it is a children's art school."],
    ar: "The house appears as it looked in merchant Akmola, with a horse cart at the door.",
    quest: { q: "What is in the Kubrin house today?", options: ["A children's art school", "A bank", "A hotel"], a: 0 },
  },
  {
    id: "oldsquare", n: 35, name: "City Square (Old Square)", emoji: "🏛️", ticket: 0,
    address: "In front of the city Akimat, right bank (verify)", cats: ["Historical"],
    lat: 51.16900, lng: 71.42450, visitMin: 30, zone: "z4", lesserKnown: true,
    hours: "Open 24/7",
    desc: "The former central square of the town, in front of the Akimat — the heart of old Akmola before the capital grew on the left bank.",
    facts: ["The town was founded by Siberian Cossacks in 1830.", "Its names: Akmola, Akmolinsk, Tselinograd, Aqmola, Astana, Nur-Sultan (2019–2022) and Astana again.", "In 1998 Akmola was renamed Astana by Presidential Decree."],
    ar: "A timeline of the city's names unrolls across the square.",
    quest: { q: "Who founded the town in 1830?", options: ["Siberian Cossacks", "Silk Road merchants", "Soviet engineers"], a: 0 },
  },
  {
    id: "kenesary", n: 36, name: "Monument to Khan Kenesary", emoji: "🐎", ticket: 0,
    address: "Right bank of the Yesil (verify)", cats: ["Historical", "Cultural"],
    lat: 51.16400, lng: 71.42700, visitMin: 20, zone: "z4",
    hours: "Open 24/7",
    desc: "An equestrian monument to Kenesary Kasymuly, the last khan of the Kazakhs.",
    facts: ["Kenesary Kasymuly led the national liberation uprising of 1837–1847."],
    ar: "The khan's banner rises above the monument.",
    quest: { q: "Kenesary Kasymuly is known as…", options: ["The last khan of the Kazakhs", "The first cosmonaut", "The city's architect"], a: 0 },
  },
  {
    id: "atyrau", n: 37, name: "Atyrau pedestrian bridge", emoji: "🌉", ticket: 0,
    address: "Across the Yesil river (verify)", cats: ["Youth", "Architecture", "Parks"],
    lat: 51.15050, lng: 71.43000, visitMin: 25, zone: null,
    hours: "Open 24/7",
    desc: "A pedestrian bridge across the Yesil — the walk from the old right bank towards the new city.",
    facts: ["It links the right and left banks for people on foot."],
    ar: "The river shows the city's growth from the old town to the new capital.",
    quest: { q: "Which river does the bridge cross?", options: ["Yesil (Ishim)", "Irtysh", "Ural"], a: 0 },
  },
);

const LUNCH_ZONES = {
  z1: {
    id: "z1", name: "Zone 1 — Nurzhol Boulevard", near: "Baiterek, Singing Fountains",
    lat: 51.12900, lng: 71.42900,
    venues: [
      { name: "Navat", addr: "Dostyk 13", cuisine: "Kazakh & Central Asian teahouse: samsa, sorpa, plov, lagman, beshbarmak", price: "from ~5,000 ₸", hours: "Daily 10:00–00:00", type: "Traditional Kazakh" },
      { name: "Kausar (chaikhana)", addr: "Dostyk 13", cuisine: "Eastern, halal; Uzbek & Kazakh dishes, pizza", price: "3,000–3,500 ₸", hours: "08:00–02:00", type: "Quick bite" },
      { name: "Coffee Boom", addr: "Dostyk 13", cuisine: "European: shashlik, burgers, manty, steaks, soups, salads, coffee & cakes", price: "~5,000 ₸", hours: "Daily 10:00–22:00", type: "Café" },
    ],
  },
  z2: {
    id: "z2", name: "Zone 2 — Independence Square", near: "Palace of Peace, National Museum, Hazrat Sultan",
    lat: 51.12050, lng: 71.46600,
    venues: [
      { name: "Rabiya", addr: "Akhmet Baitursynuly 5, block D6", cuisine: "Eastern, Uzbek & Kazakh: plov, lagman, manty, soups, pizza", price: "5,000–7,000 ₸", hours: "11:00–00:00", type: "Traditional" },
      { name: "Ortaq", addr: "Kasym Amanzholov 24", cuisine: "European & national: kuyrdak, manty, kazan kebab", price: "~5,000 ₸", hours: "12:00–00:00", type: "Kazakh restaurant" },
      { name: "Coffee Boom", addr: "Shamshi Kaldayakov 3", cuisine: "European: shashlik, burgers, manty, steaks, soups, salads, coffee & cakes", price: "3,000–6,000 ₸", hours: "08:00–23:00", type: "Café" },
    ],
  },
  z3: {
    id: "z3", name: "Zone 3 — EXPO & Nur-Alem", near: "Kabanbay Batyr Avenue",
    lat: 51.08950, lng: 71.40600,
    venues: [
      { name: "Nauryz", addr: "Kabanbay Batyr Ave (verify)", cuisine: "Bauyrsak, plov, manty, lagman, pizza, salads", price: "3,000–4,000 ₸", hours: "24/7", type: "Quick bite" },
      { name: "Aulá", addr: "Kabanbay Batyr 56", cuisine: "Kazakh national: kazan-kebab, tandoor samsa, baursaki, shubat, kumys", price: "5,000–10,000 ₸", hours: "Daily 12:00–00:00", type: "Traditional Kazakh" },
      { name: "Keruen", addr: "Kabanbay Batyr 64", cuisine: "European, Eastern European & Uzbek; suited to groups", price: "3,500–4,000 ₸", hours: "Daily 08:00–23:00", type: "Group-friendly" },
    ],
  },
  z4: {
    id: "z4", name: "Right bank — old town", near: "Seifullin Museum, Old Square, Kenesary monument",
    lat: 51.16550, lng: 71.42950,
    venues: [
      { name: "Farhi", addr: "Azerbaijan Mambetov St 3", cuisine: "Kazakh full dishes, eastern cuisine", price: "5,000–10,000 ₸", hours: "11:00–23:00", type: "Kazakh restaurant" },
      { name: "Turfan", addr: "Azerbaijan Mambetov St 10", cuisine: "Eastern and Kazakh food", price: "3,000–6,000 ₸", hours: "11:00–23:00", type: "Eastern cuisine" },
    ],
  },
  z5: {
    id: "z5", name: "Turan Avenue", near: "Left bank, Turan Ave",
    lat: 51.12900, lng: 71.40600,
    venues: [
      { name: "Na vostoke", addr: "Turan Ave 44/2", cuisine: "Eastern and Kazakh food", price: "3,000–6,000 ₸", hours: "11:00–01:00", type: "Eastern cuisine" },
    ],
  },
};

/* =========================================================
   Guided tour packages — 2 days, 1 night (Tour Operations, Dec 2026)
   Included in every package: minibus for all transfers, a guide for the
   whole tour, lunch on both days, 1 night at a partner hotel (3★/4★/5★).
   Itinerary is the same for every client; only hotel level and price change.
   ========================================================= */
const PACKAGES = [
  {
    id: "p1", title: "Symbols of the Capital", theme: "Modern Astana · left bank",
    cats: ["All", "Youth", "Cultural", "Architecture"],
    area: "Left bank: Khan Shatyr, Nurzhol, Baiterek, EXPO", transport: "Minibus + walking", duration: "2 days · 1 night", hours: 16,
    price: null, startTimes: ["09:00"], noMondays: false,
    meeting: "Your partner hotel lobby — minibus pick-up",
    desc: "The modern face of Astana. The left bank is the newer, futuristic part of the city, built after Astana became the capital, and it holds the landmarks most visitors recognise. The guide explains the idea behind each landmark and why it became a symbol of the capital. It is the full tour of the new city.",
    highlights: ["Khan Shatyr & Baiterek", "EXPO 2017 & Nur-Alem", "Astana Arena & Botanical Garden"],
    coldSwap: "More time inside Khan Shatyr and Nur-Alem; the minibus covers every transfer.",
    days: [
      { title: "Day 1 · Arrival day", sub: "Khan Shatyr, Nurzhol Boulevard, Baiterek, Ak Orda" },
      { title: "Day 2", sub: "EXPO 2017, Mega Silk Way, Nazarbayev University, Astana Arena, Botanical Garden" },
    ],
    timeline: [
      { day: 1, type: "meet", t: "09:00", text: "Gathering at the meeting point" },
      { day: 1, type: "stop", t: "09:30–10:20", id: "khanshatyr", dur: "Exploring · 50 min" },
      { day: 1, type: "stop", t: "10:30–11:30", id: "nurzhol", how: "Minibus 3 km · 10–15 min", dur: "20 min walk" },
      { day: 1, type: "stop", t: "11:45–12:45", id: "baiterek", dur: "40 min visit" },
      { day: 1, type: "lunch", t: "12:45–14:00", zone: "z1", venues: ["Kausar", "Navat"], how: "Walk 0.4 km · 5 min", dur: "75 min" },
      { day: 1, type: "stop", t: "14:05–14:15", id: "akorda", dur: "Sightseeing" },
      { day: 2, type: "meet", t: "09:00", text: "Gathering at the meeting point" },
      { day: 2, type: "stop", t: "09:30–11:30", id: "nuralem", name: "EXPO 2017: Nur-Alem sphere, museum & grounds", how: "Minibus 3.3 km · 10 min", dur: "120 min" },
      { day: 2, type: "stop", t: "11:55–12:15", id: "megasilkway", name: "Mega Silk Way & Nazarbayev University", how: "Walk 0.7 km · 10 min", dur: "Sightseeing" },
      { day: 2, type: "lrt", t: "12:15–12:30", how: "LRT from Nazarbayev University station to Uly Dala · 5 min" },
      { day: 2, type: "lunch", t: "12:30–13:45", zone: "z3", venues: ["Nauryz", "Aulá"], dur: "75 min" },
      { day: 2, type: "stop", t: "14:00–14:20", id: "arena", how: "Walk about 1 km · 15 min", dur: "Exterior view" },
      { day: 2, type: "stop", t: "14:30–15:00", id: "botanical", how: "Walk about 0.5 km · 5 min", dur: "30 min visit" },
    ],
  },
  {
    id: "p2", title: "History and Culture", theme: "History · faith · traditions",
    cats: ["Historical", "Cultural", "Architecture"],
    area: "Independence Square & the cultural centre", transport: "Minibus + walking", duration: "2 days · 1 night", hours: 16,
    price: null, startTimes: ["09:00"], noMondays: true, draft: true,
    meeting: "Your partner hotel lobby — minibus pick-up",
    desc: "This package introduces the history, faith and traditions of Kazakhstan through the city's main cultural and religious sites. The guide connects them into one story about how the country presents its past and its culture today. It is the package for guests who want to understand Kazakhstan, not only see the city.",
    highlights: ["National Museum", "Hazrat Sultan & the Main Mosque", "Palace of Peace and Reconciliation"],
    coldSwap: "More time inside the National Museum; the minibus covers every transfer.",
    days: [
      { title: "Day 1 · Arrival day", sub: "National Museum, Hazrat Sultan Mosque, Palace of Peace and Reconciliation" },
      { title: "Day 2", sub: "Main Mosque, National Center of Manuscripts, Presidential Park" },
    ],
    timeline: [
      { day: 1, type: "meet", t: "09:00", text: "Gathering at the meeting point" },
      { day: 1, type: "stop", t: "Time TBC", id: "natmuseum", dur: "Indoor visit" },
      { day: 1, type: "stop", t: "Time TBC", id: "hazratsultan", dur: "Exterior" },
      { day: 1, type: "stop", t: "Time TBC", id: "palace", dur: "Exterior" },
      { day: 1, type: "lunch", t: "Time TBC", zone: "z5", venues: ["Na vostoke"], how: "Minibus" },
      { day: 2, type: "meet", t: "09:00", text: "Gathering at the meeting point" },
      { day: 2, type: "stop", t: "Time TBC", id: "centralmosque", dur: "Exterior" },
      { day: 2, type: "stop", t: "Time TBC", id: "manuscripts", dur: "Indoor visit" },
      { day: 2, type: "stop", t: "Time TBC", id: "prespark", dur: "Walk & view of Ak Orda" },
    ],
  },
  {
    id: "p3", title: "From Akmola to Astana", theme: "Old town → new capital",
    cats: ["Historical", "Cultural", "Family"],
    area: "Right bank (old Akmola) → left bank", transport: "Minibus + walking", duration: "2 days · 1 night", hours: 16,
    price: null, startTimes: ["09:00"], noMondays: false,
    meeting: "Your partner hotel lobby — the tour starts at 09:30 (guests arrive at 06:00)",
    desc: "How the city grew. The right bank is the older, historic part of Astana, while the left bank is the newer, more futuristic part. The city was founded by Siberian Cossacks in 1830 and has had many names: Akmola, Akmolinsk, Tselinograd, Aqmola and Nur-Sultan (2019–2022). In 1998 Akmola was renamed Astana by Presidential Decree. The guide tells this story at every stop, and no other package covers the old city.",
    highlights: ["Saken Seifullin Museum", "Merchant Kubrin's house & Old Square", "Atyrau bridge → Baiterek"],
    coldSwap: "Shorter outdoor walks and more time in the Seifullin Museum; the minibus covers every transfer.",
    days: [
      { title: "Day 1 · Arrival day — old Astana", sub: "Seifullin Museum, Kubrin's house, Old Square, Khan Kenesary monument" },
      { title: "Day 2 — the city grows into a capital", sub: "Atyrau bridge, Central Park, Ailand, Nurzhol Boulevard, Baiterek" },
    ],
    timeline: [
      { day: 1, type: "meet", t: "09:00", text: "Gathering at the meeting point" },
      { day: 1, type: "stop", t: "09:35–10:35", id: "seyfullin", name: "Saken Seifullin Museum", dur: "60 min · the oldest wooden building in the city (19th century)" },
      { day: 1, type: "stop", t: "10:45–11:05", id: "kubrin", how: "Walk 0.7 km · 15 min", dur: "Photo stop" },
      { day: 1, type: "stop", t: "11:15–11:45", id: "oldsquare", how: "Walk 0.8 km · 10–12 min", dur: "30 min" },
      { day: 1, type: "stop", t: "11:55–12:15", id: "kenesary", how: "Minibus · 5 min (about 1 km)", dur: "20 min" },
      { day: 1, type: "lunch", t: "12:30–13:30", zone: "z4", venues: ["Farhi", "Turfan"], how: "Walk 0.2 km · 5 min", dur: "60 min · near the river" },
      { day: 2, type: "meet", t: "09:00", text: "Gathering at the meeting point" },
      { day: 2, type: "stop", t: "09:30–09:55", id: "atyrau", how: "Minibus from the hotel, about 5 km · 12–15 min", dur: "25 min" },
      { day: 2, type: "stop", t: "10:10–10:50", id: "centralpark", how: "Walk · 20 min towards Ailand", dur: "40 min" },
      { day: 2, type: "stop", t: "11:05–11:30", id: "ailand", dur: "Sightseeing only, no tickets · 20 min" },
      { day: 2, type: "stop", t: "11:45–12:15", id: "nurzhol", how: "Minibus about 3 km · 10 min", dur: "30 min walk" },
      { day: 2, type: "stop", t: "12:25–13:05", id: "baiterek", how: "Walk 0.8 km · 10 min", dur: "40 min visit" },
      { day: 2, type: "lunch", t: "13:15–14:15", zone: "z1", venues: ["Kausar", "Navat"], how: "Walk 0.4 km · 5 min", dur: "75 min" },
    ],
  },
];

/* Handbook content (MVP_Guided_Tour_Handbook.pdf) */
const HANDBOOK = {
  phone: [
    "Logged in, booking visible in the app",
    "GPS and camera permissions on",
    "Rear camera that supports AR scanning",
    "Mobile data for map, panoramas and AR",
    "Battery ≥ 80% + power bank",
  ],
  bring: [
    ["Always", "Comfortable closed shoes, weather clothing, ID/passport, water, medication"],
    ["Mosque area", "Shoulders and knees covered; a light scarf for women"],
    ["Winter", "Warm hat, gloves, thermal layer, warm socks, a warm drink"],
    ["Summer", "Sunscreen, sunglasses, hat, extra water"],
  ],
  faq: [
    ["I am late. What do I do?", "Call the guide (number on your tour card) and join the group at the next stop."],
    ["The AR scan does not work.", "Stand at the viewing spot shown in the panorama and retry. If it still fails, use “Skip scan” and answer the question for your points."],
    ["Can I go inside the mosque, pyramid or Ak Orda?", "The route covers exterior and viewing areas only."],
    ["What if it is very cold?", "The guide shortens the outdoor parts and adds time indoors."],
    ["Can I take photos?", "Yes, in permitted areas. No photos of restricted objects, officials or security."],
  ],
  emergency: [["112", "Unified emergency"], ["103", "Ambulance"], ["102", "Police"], ["101", "Fire"]],
};

const BADGES = [
  { pts: 10,  name: "First Step",     emoji: "👣" },
  { pts: 50,  name: "Steppe Explorer", emoji: "🧭" },
  { pts: 100, name: "Golden Egg",     emoji: "🥚" },
  { pts: 200, name: "Samruk Flyer",   emoji: "🦅" },
];

const POINTS = { quest: 10, questTry: 3, lrt: 20, lesserKnown: 15, finish: 50 };

/* =========================================================
   CX-05 changes: one guide, detailed tour info, contacts, reviews
   ========================================================= */

/* One guide for all tours (project requirement). Profile text must be confirmed by Tour Operations / HR. */
const GUIDE = {
  name: "Madiyar Khassanov", initials: "MK", color: "#2b2d42", photo: "img/guide.jpg",
  role: "Lead cultural guide",
  experience: "7+ years guiding diplomatic and international guests across Astana's Left Bank",
  background: "Certified historian & architectural storyteller.",
  languages: ["English", "Russian", "Kazakh"],
};

/* Same for every package */
const PACKAGE_INCLUDED = [
  { icon: "🚐", title: "Minibus", text: "For all transfers between sights" },
  { icon: "🧑‍🏫", title: "Guide", text: "For the whole tour" },
  { icon: "🍽️", title: "Lunch", text: "On both days, after the sights" },
  { icon: "🏨", title: "1 night at a hotel", text: "3★, 4★ or 5★ — your choice" },
];
const TOUR_DETAILS = {
  p1: { groupSize: "Group tour · minibus 15–20 seats", walking: "Light walking between sights", startDays: "Daily",
        activities: ["See Khan Shatyr, Nurzhol Boulevard and the Baiterek deck", "View Ak Orda, the presidential residence", "Explore EXPO 2017 and the Nur-Alem sphere", "Ride the LRT, see Astana Arena and walk in the Botanical Garden"],
        notIncluded: ["Dinner and personal expenses", "Entrance tickets — confirmed at booking"] },
  p2: { groupSize: "Group tour · minibus 15–20 seats", walking: "Light walking between sights", startDays: "Tuesday – Sunday start (National Museum is closed on Mondays)",
        activities: ["Discover Kazakh history at the National Museum", "See Hazrat Sultan Mosque and the Main Mosque", "Learn about the Palace of Peace and Reconciliation", "Walk in the Presidential Park with a view of Ak Orda"],
        notIncluded: ["Dinner and personal expenses", "Entrance tickets — confirmed at booking"] },
  p3: { groupSize: "Group tour · minibus 15–20 seats", walking: "Light walking between sights", startDays: "Daily",
        activities: ["Visit the Saken Seifullin Museum, the oldest wooden building in the city", "See merchant Kubrin's house, the Old Square and the Khan Kenesary monument", "Cross the Atyrau bridge and walk through Central Park", "Finish on Nurzhol Boulevard and at Baiterek"],
        notIncluded: ["Dinner and personal expenses", "Ailand is sightseeing only (no tickets)"] },
};
PACKAGES.forEach(p => Object.assign(p, TOUR_DETAILS[p.id], {
  guide: GUIDE,
  included: ["Minibus for all transfers between sights", "Guide for the whole tour", "Lunch on both days after the sights", "1 night at a partner hotel (3★, 4★ or 5★)"],
}));

/* Partner hotels — one in each category, mid-priced. Price = one public listing. */
const HOTELS = [
  { id: "h3", tier: "Standard", stars: 3, name: "ibis Astana", address: "38 Tauelsizdik Ave, Astana", price: 43,
    location: "Near Independence Square", info: ["Airport 16 km · about 31 min by car", "Check-in from 15:00 · check-out by 12:00", "Luggage storage"] },
  { id: "h4", tier: "Comfort", stars: 4, name: "Altyn Eco Park", address: "22 Kerey and Zhanibek Khans St, Astana 010000", price: 47,
    location: "1.8 km from Baiterek, between EXPO and Baiterek (about 40 min walk either way)", info: ["Wi-Fi, restaurant, on-site parking", "Check-in from 14:00 · check-out until 12:00", "Buffet or halal breakfast"] },
  { id: "h5", tier: "Premium", stars: 5, name: "Sheraton Astana Hotel", address: "60/1 Syganak St, Z05T6B0 Astana", price: 125,
    location: "Yesil District, 9 min walk from Baiterek; connected to a shopping centre, near the Singing Fountains", info: ["Airport 20 min by car", "Check-in from 15:00 · check-out until 12:00", "Full-service spa, indoor pool and children's pool", "Breakfast buffet rated 8.8 by guests"] },
];

/* Customer support. demo: true = placeholder values, replace with the real support line before launch. */
const CONTACT = {
  phone: "+7 700 000 00 00",
  whatsapp: "77000000000",
  email: "support@astana-ar-tour.example",
  hours: "Daily 09:00–20:00 (Astana time)",
  demo: true,
};

/* Reviews. sample: true = example text until real pilot feedback is collected. */
const REVIEWS = [
  { name: "Example review", tour: "Symbols of the Capital", stars: 5, text: "Easy to follow, and the guide made the history of the new capital really interesting. The Baiterek deck was the highlight.", sample: true },
  { name: "Example review", tour: "From Akmola to Astana", stars: 5, text: "We finally saw the old part of the city. The minibus and lunch were included, so we didn't have to think about anything.", sample: true },
  { name: "Example review", tour: "Self-guided route", stars: 4, text: "The map and AR quizzes kept our kids busy. Would love more indoor stops for winter days.", sample: true },
];

/* Costs used for the trip budget (Figma rate card) */
const COSTS = { lrtFare: 200, lunchPerPerson: 3500 };
/* Questionnaire interests (Figma Screen 03) → landmark categories */
const INTERESTS = {
  arch:     { label: "Futuristic Architecture",       cats: ["Architecture", "Youth", "All"] },
  heritage: { label: "Spiritual & Cultural Heritage", cats: ["Historical", "Cultural"] },
  parks:    { label: "Botanical Parks & Waterfront",  cats: ["Parks", "Family"] },
};
