// Places, categories, travel points and other fixed information

const HUB_ID = "cloud9";
const MAP_CENTER = [9.82, 126.1];
const STREET_URL = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}";
const TOPO_URL = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}";
const LABELS_URL = "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";
const SAT_URL = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

const CATEGORIES = {
  Surf: { key: "surf", label: "Surf", icon: "i-wave" },
  Island: { key: "island", label: "Island", icon: "i-island" },
  Nature: { key: "nature", label: "Nature", icon: "i-leaf" }
};

const PHOTO_POS = {
  cloud9: "50% 60%",
  pacifico: "50% 50%",
  guyam: "50% 55%",
  daku: "50% 62%",
  naked: "50% 50%",
  magpupungko: "50% 45%",
  tayangban: "50% 55%",
  sohoton: "50% 45%"
};

const START_POINTS = {
  airport: { name: "Sayak (Siargao) Airport", lat: 9.859, lng: 126.0139 },
  dapa: { name: "Dapa Port", lat: 9.7597, lng: 126.0556 },
  luna: { name: "General Luna town", lat: 9.7833, lng: 126.1583 }
};

const ACCESS = {
  cloud9: null,
  pacifico: null,
  magpupungko: null,
  tayangban: null,
  guyam: "luna",
  daku: "luna",
  naked: "luna",
  sohoton: "dapa"
};

const FEE_NOTE = "Fees are reported by visitors and travel guides from 2025 to 2026. They change often, so confirm on arrival.";

const SITES = [
  {
    id: "cloud9",
    name: "Cloud 9 Boardwalk",
    area: "General Luna",
    category: "Surf",
    lat: 9.8106,
    lng: 126.1684,
    approx: false,
    query: "Cloud 9 Siargao",
    summary: "The island's best-known surf break. A wooden boardwalk and viewing deck reach out over a shallow reef, so you can watch surfers up close.",
    bestTime: "Check a surf forecast first. Swell changes through the year.",
    duration: "1 to 2 hours",
    getThere: "A short tricycle or scooter ride from General Luna town.",
    tip: "The reef is shallow and sharp. Watch from the boardwalk unless you are an experienced surfer.",
    history: "Cloud 9 breaks over the reef at Tuason Point and is Siargao's claim to fame. Where the name came from is disputed. One often-told story says a visiting surf crew named it after a Philippine chocolate bar. The boardwalk was badly damaged by Typhoon Odette in December 2021, then rebuilt and reopened in 2022.",
    fees: [
      ["Entrance", "₱100 per person, per day"],
      ["15-day pass", "₱750"],
      ["One-month pass", "₱1,500"],
      ["Surf lesson", "About ₱500 per hour"],
      ["Board rental", "About ₱200"]
    ],
    before: [
      "You register with your name and nationality at the entrance. Children are reported to enter free.",
      "Showers and toilets are just past the entrance.",
      "The reef is razor sharp, so wear water shoes if you go in.",
      "Sunrise and sunset are the best times for photos."
    ],
    links: [
      {
        kind: "Official",
        title: "Cloud 9 on Philippine Tourism",
        url: "https://philippinetourismusa.com/experience/cloud-9/"
      },
      {
        kind: "Guide",
        title: "Cloud 9 entrance fee and surf guide",
        url: "https://themanduls.com/blog/cloud-9-siargao-the-complete-guide/"
      }
    ]
  },
  {
    id: "pacifico",
    name: "Pacifico Beach",
    area: "San Isidro",
    category: "Surf",
    lat: 9.9471,
    lng: 126.1015,
    approx: true,
    query: "Pacifico Beach Siargao",
    pinNote: "The pin marks Pacifico village. The beach is along its coast.",
    summary: "A long beach on the north coast, known for surf and a much quieter feel than General Luna.",
    bestTime: "Check a surf forecast before you go.",
    duration: "Half a day",
    getThere: "A long ride north from General Luna by scooter or van.",
    tip: "Bring food and water, because services are limited.",
    history: "Pacifico is a quiet village in San Isidro, on Siargao's northeast coast. It is known for the Big Wish left-hand surf break and a long beach with far fewer visitors than General Luna. An old lighthouse by the beach is a local landmark.",
    fees: [["Entrance", "₱20 per person (private property)"], ["Parking", "Free at the entrance"]],
    before: [
      "The surf is for intermediate to advanced surfers. The best swells run from September to March.",
      "The reef can be dangerously shallow at low tide, so mid tide is safer.",
      "Services are limited, so bring cash, food and water."
    ],
    links: [
      {
        kind: "Guide",
        title: "Pacifico Bigwish Beach in San Isidro",
        url: "https://primer.com.ph/travel/?p=9642"
      },
      {
        kind: "Official",
        title: "Siargao Island guide",
        url: "https://www.tourism.gov.ph/destination/caraga/siargao-island/"
      }
    ]
  },
  {
    id: "guyam",
    name: "Guyam Island",
    area: "General Luna",
    category: "Island",
    lat: 9.765,
    lng: 126.1678,
    approx: false,
    query: "Guyam Island Siargao",
    summary: "A tiny sandy island ringed with coconut palms, about 2 km off General Luna.",
    bestTime: "Morning, when the water is calm and clear.",
    duration: "30 to 60 minutes",
    getThere: "By boat from General Luna. It is usually the first stop on an island-hopping tour.",
    tip: "There is very little shade. Bring water and sunscreen.",
    history: "Guyam is a small island ringed with coconut palms, about 2 km off General Luna. It is privately owned, and caretakers on the island collect the entrance fee. It is the closest of the three island-hopping stops, so many tours start or end here.",
    fees: [
      ["Siargao conservation fee", "₱100 per person, cash at the tourism office"],
      ["Island entrance", "Collected on the island, often included in tours"],
      ["Shared three-island tour", "From about ₱2,200 per person"]
    ],
    before: [
      "The order of the three islands depends on the tides, so your boatman may change it.",
      "Bring cash for the conservation fee and any extras.",
      "There is very little shade."
    ],
    links: [
      {
        kind: "Official",
        title: "Siargao Island guide",
        url: "https://www.tourism.gov.ph/destination/caraga/siargao-island/"
      },
      {
        kind: "Tour",
        title: "Tri-island hopping tour",
        url: "https://www.klook.com/activity/21227-tri-island-hopping-private-tour-siargao/"
      }
    ]
  },
  {
    id: "daku",
    name: "Daku Island",
    area: "General Luna",
    category: "Island",
    lat: 9.7545,
    lng: 126.179,
    approx: true,
    query: "Daku Island Siargao",
    summary: "The largest of the three island-hopping stops, with a white-sand beach where tours usually stop for lunch.",
    bestTime: "Midday, when tours stop for lunch.",
    duration: "1 to 2 hours",
    getThere: "By boat from General Luna as part of an island-hopping tour.",
    tip: "Carry small cash for food and fees.",
    history: "Daku means “big” in Visayan, and this is the largest of the three island-hopping stops. Tours usually visit it in the middle of the trip and stop here for lunch.",
    fees: [
      ["Siargao conservation fee", "₱100 per person, cash at the tourism office"],
      ["Shared three-island tour", "From about ₱2,200 per person"],
      ["Beach cottage", "Extra, if you want shade"]
    ],
    before: [
      "Lunch is usually a boodle-style meal on the beach, often included in the tour price.",
      "Bring small cash for drinks and cottages.",
      "Snorkel rental and drone photos are sold as optional extras."
    ],
    links: [
      {
        kind: "Official",
        title: "Siargao Island guide",
        url: "https://www.tourism.gov.ph/destination/caraga/siargao-island/"
      },
      {
        kind: "Tour",
        title: "Shared island tour: Daku, Naked and Guyam",
        url: "https://www.pelago.com/en/activity/p01fr8bt0-siargao-shared-island-tour-daku-island-naked-island-guyam-island-fish-sanctuary-secret-island-philippines-siargao/"
      }
    ]
  },
  {
    id: "naked",
    name: "Naked Island",
    area: "General Luna",
    category: "Island",
    lat: 9.7345,
    lng: 126.176,
    approx: true,
    query: "Naked Island Siargao",
    summary: "A bare white sandbar with no trees, surrounded by shallow turquoise water.",
    bestTime: "Around low tide, when the sandbar is widest.",
    duration: "30 to 45 minutes",
    getThere: "By boat from General Luna as part of an island-hopping tour.",
    tip: "There is no shade, so wear a hat.",
    history: "Naked Island is the nickname. Its official name is Pansukian Island. It is a bare white sandbar with no trees, which is where the name comes from. The sandbar changes size with the tide, so tours plan the stop around high and low tide.",
    fees: [
      ["Siargao conservation fee", "₱100 per person, cash at the tourism office"],
      ["Shared three-island tour", "From about ₱2,200 per person"]
    ],
    before: [
      "There is no shade at all, so bring a hat and sunscreen.",
      "Low tide gives you the most sand to walk on.",
      "There are no shops on the sandbar, so bring water."
    ],
    links: [
      {
        kind: "Official",
        title: "Siargao Island guide",
        url: "https://www.tourism.gov.ph/destination/caraga/siargao-island/"
      },
      {
        kind: "Guide",
        title: "Things to do in Siargao",
        url: "https://theworldpursuit.com/things-to-do-in-siargao/"
      }
    ]
  },
  {
    id: "magpupungko",
    name: "Magpupungko Rock Pools",
    area: "Pilar",
    category: "Nature",
    lat: 9.886,
    lng: 126.158,
    approx: true,
    query: "Magpupungko Rock Pools Siargao",
    summary: "Natural rock pools that fill with clear water at low tide, with a few spots for jumping.",
    bestTime: "Arrive one to two hours before low tide.",
    duration: "2 to 3 hours",
    getThere: "About 45 minutes from General Luna by scooter.",
    tip: "Wear water shoes. The rocks are sharp, and the pools close if you arrive after low tide.",
    history: "Magpupungko comes from the Visayan word for “to squat”, after a huge boulder that sits balanced on a smaller rock above the pools. The pools are tidal, so they fill and empty with the sea. The site has been closed for short periods so it can recover. Pilar closed it for two weeks in February 2026.",
    fees: [
      ["Entrance", "₱50 to ₱100 per person"],
      ["Motorbike parking", "₱20 to ₱30"],
      ["Car parking", "₱30 to ₱50"],
      ["Payment", "Cash only, no ATM nearby"]
    ],
    before: [
      "Arrive one to two hours before low tide. Check the Pilar tide table first.",
      "Wear water shoes with good grip. Flip-flops are not enough on these rocks.",
      "Some pools are deep, so swim carefully and follow the posted rules.",
      "Check whether the site is closed before you travel."
    ],
    links: [
      {
        kind: "Official",
        title: "Magpupungko Rock Pool",
        url: "https://philippinetourismusa.com/experience/magpupungko-rock-pool/"
      },
      {
        kind: "Guide",
        title: "Magpupungko rock pools guide",
        url: "https://www.thediscoveriesof.com/magpupungko-rock-pools/"
      }
    ]
  },
  {
    id: "tayangban",
    name: "Tayangban Cave Pool",
    area: "Pilar",
    category: "Nature",
    lat: 9.8575,
    lng: 126.1285,
    approx: true,
    query: "Tayangban Cave Pool Siargao",
    summary: "A cave you wade or swim through with a guide, ending in an open pool where visitors can jump from the rocks.",
    bestTime: "Daytime. Mornings are usually quieter.",
    duration: "About 1 hour",
    getThere: "About 30 minutes from General Luna by scooter.",
    tip: "A guide is required. Check the water before any jump.",
    history: "Tayangban Cave Pool was once known as Kantoloi Twin Cenotes. It sits on private land beside the main road in Pilar, and a local family runs it and guides every visit. A narrow crack in the rock leads into the cave and out to an emerald freshwater pool.",
    fees: [
      ["Entrance", "₱70 to ₱100 per person"],
      ["Guide", "Required. Some pay a tip of about ₱100"],
      ["Parking", "Free at the entrance"]
    ],
    before: [
      "A guide is required, and the cave is dark. Your guide carries the torch.",
      "You will get wet, so wear swimwear and water shoes.",
      "You can leave your bags at the entrance hut.",
      "Routes inside have changed over the years, so ask your guide what is open."
    ],
    links: [
      {
        kind: "Guide",
        title: "Tayangban Cave Pool visitor guide",
        url: "https://www.jonnymelon.com/tayangban-cave/"
      },
      {
        kind: "Official",
        title: "Siargao Island guide",
        url: "https://www.tourism.gov.ph/destination/caraga/siargao-island/"
      }
    ]
  },
  {
    id: "sohoton",
    name: "Sohoton Cove",
    area: "Socorro, Bucas Grande",
    category: "Nature",
    lat: 9.6736,
    lng: 125.9483,
    approx: true,
    query: "Sohoton Cove Bucas Grande",
    pinNote: "The pin marks Bucas Grande Island. The cove is on the island's coast.",
    summary: "A cove of small islets, lagoons and limestone caves on Bucas Grande Island, known for its jellyfish lagoon.",
    bestTime: "Morning, on a calm-sea day.",
    duration: "A full day trip",
    getThere: "By boat from Socorro. From General Luna it is a long day trip.",
    tip: "Go with a licensed guide, and bring water shoes.",
    history: "Bucas Grande means “large mouth” in Philippine Spanish, after the wide strait beside the island. Sohoton means “narrow opening”. Sohoton Cove is a cluster of small islets with lagoons, limestone caves and rock formations. Many guides call it Sohoton National Park, and it should not be confused with the similarly named Sohoton Caves and Natural Bridge Park in Samar.",
    fees: [
      ["Entrance and environmental", "About ₱50 to ₱100 per person"],
      ["Guide", "Required, about ₱330 to ₱350"],
      ["Small boat into the cove", "About ₱500"],
      ["Boat from Dapa", "₱3,000 to ₱3,500 for up to 5 (older rates)"]
    ],
    before: [
      "The jump-off point is Dapa port, then by boat via Socorro. Allow a full day.",
      "A guide and life vest are mandatory, and visits are regulated.",
      "Some passages need a kayak, so be ready to get wet.",
      "Most visitors join a tour, which usually includes the fees."
    ],
    links: [
      {
        kind: "Guide",
        title: "Sohoton Cove and Bucas Grande Island",
        url: "https://travelfeed.com/@kneelyrac/sohoton-cove-bucas-grande-island"
      },
      {
        kind: "News",
        title: "Bucas Grande itinerary with fees",
        url: "https://gmanetwork.com/news/newstv/biyahenidrew/391214/bakasyon-grande-sa-bucas-grande-a-biyahe-ni-drew-itinerary/story"
      }
    ]
  }
];

const TEMPLATES = [
  {
    name: "Island-hopping day",
    note: "Guyam, Daku and Naked Island",
    ids: ["guyam", "daku", "naked"]
  },
  {
    name: "Pilar nature day",
    note: "Tayangban Cave Pool, then Magpupungko",
    ids: ["tayangban", "magpupungko"]
  }
];

const TOUR_STEPS = [
  {
    target: "#mapWrap",
    title: "Tap a pin",
    text: "Each pin shows a photo of the place. The pin color shows the type: surf, island or nature. Tap one to read about it."
  },
  {
    target: "#finder",
    title: "Search or filter",
    text: "Type a name, or pick a type from the dropdown, to narrow down the pins and the list."
  },
  {
    target: "#siteList li:first-child",
    title: "Browse the list",
    text: "Pick a place to fly the map to it. You will see timing, how to get there and a tip."
  },
  {
    target: "#tabTrip",
    title: "Plan your day",
    text: "Add places to My trip to see the total distance and a rough travel time. You can open the route in Google Maps."
  }
];
