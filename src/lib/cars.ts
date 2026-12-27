import bmw7 from "@/assets/car-bmw7.jpg";
import bmw5 from "@/assets/car-bmw7.jpg";
import g63 from "@/assets/car-g63.jpg";
import cullinan from "@/assets/car-cullinan.jpg";
import huracan from "@/assets/car-huracan.jpg";
import sclass from "@/assets/car-sclass.jpg";
import continental from "@/assets/car-continental.jpg";
import mclaren from "@/assets/car-mclaren.jpg";
import cayenne from "@/assets/car-cayenne.jpg";
import landcruiser from "@/assets/car-landcruiser.jpg";
import phantom from "@/assets/car-phantom.jpg";
import rrsport from "@/assets/car-rrsport.jpg";
import p911 from "@/assets/car-911.jpg";
import roma from "@/assets/car-roma.jpg";
import s_burj from "@/assets/spot-burj.jpg";
import s_frame from "@/assets/spot-frame.jpg";
import s_museum from "@/assets/spot-museum.jpg";
import s_aquarium from "@/assets/spot-aquarium.jpg";
import s_palm from "@/assets/spot-palm.jpg";
import s_aquaventure from "@/assets/spot-aquaventure.jpg";
import s_global from "@/assets/spot-global.jpg";
import s_garden from "@/assets/spot-garden.jpg";
import s_mosque from "@/assets/spot-mosque.jpg";
import s_louvre from "@/assets/spot-louvre.jpg";
import s_qasr from "@/assets/spot-qasr.jpg";
import s_ferrari from "@/assets/spot-ferrari.jpg";
import s_national from "@/assets/spot-national.jpg";
import s_yaswater from "@/assets/spot-yaswater.jpg";
import rolls from "@/assets/car-rolls.jpg";
import urus from "@/assets/car-urus.jpg";
import maybach from "@/assets/car-maybach.jpg";
import ferrari from "@/assets/car-ferrari.jpg";
import range from "@/assets/car-range.jpg";
import bentley from "@/assets/car-bentley.jpg";
import escaladeImg from "@/assets/car-escalade.jpg";
export { escaladeImg };
import yukon from "@/assets/car-yukon.jpg";
import lexus from "@/assets/car-lexus.jpg";
import coaster from "@/assets/car-coaster.jpg";
import safari from "@/assets/exp-safari.jpg";
import yacht from "@/assets/exp-yacht.jpg";
import balloon from "@/assets/exp-balloon.jpg";
import dhow from "@/assets/exp-dhow.jpg";
import city from "@/assets/exp-city.jpg";

export const PHONE = "+971 54 524 3668";
export const TEL = "tel:+971545243668";
export const wa = (msg = "I would like to book a ride.") =>
  `https://api.whatsapp.com/send/?phone=971545243668&text=${encodeURIComponent(
    `Hello LIMOVIA TOURISM, ${msg}`,
  )}`;

const raw = (text: string) =>
  `https://api.whatsapp.com/send/?phone=971545243668&text=${encodeURIComponent(text)}`;

export const waTicket = (name: string, city: string, location: string) =>
  raw(`Hello LIMOVIA TOURISM 👋

🎟️ *Ticket Booking Request*
Attraction: ${name}
Location: ${location}, ${city}

📅 Date of visit:
👥 Number of adults:
🧒 Number of children:
🚗 Need chauffeur service? (Yes/No):

Please share availability and the best rate. Thank you!`);

export const waCar = (car: string, category: string) =>
  raw(`Hello LIMOVIA TOURISM 👋

🚘 *Chauffeur Booking Request*
Car: ${car}
Type: ${category}

📅 Travel date & time:
📍 Pickup location:
⏱️ Duration (hours/days):
👤 Service required for: Dubai / Abu Dhabi / Airport / Tour

Please confirm availability and the price. Thank you!`);

export const waCarWithRates = (car: Car) => {
  const rates = car.rates;
  const rateLines = [
    rates?.hourly ? `Hourly: AED ${rates.hourly}` : null,
    rates?.halfDay ? `Half day: AED ${rates.halfDay}` : null,
    rates?.fullDay ? `Full day: AED ${rates.fullDay}` : null,
  ].filter(Boolean);

  return raw(
    `Hello LIMOVIA TOURISM 👋\n\n🚘 *Chauffeur Booking Request*\nVehicle: ${car.brand} ${car.name}\n${rateLines.join("\\n")}\n\nPlease confirm availability and booking details.`,
  );
};

export const waExperience = (title: string) =>
  raw(`Hello LIMOVIA TOURISM 👋

🌴 *Tour Booking Request*
Experience: ${title}

📅 Preferred date:
👥 Number of guests:
🏨 Hotel / pickup location:

Please share availability and the price. Thank you!`);

export const SOCIAL = {
  facebook: "https://www.facebook.com/profile.php?id=61594229963160",
  instagram: "https://www.instagram.com/limovia_tourism/",
  tiktok: "https://www.tiktok.com/@fddubaitraveltourism",
};

export type CarRates = {
  hourly?: number;
  halfDay?: number;
  fullDay?: number;
};

export type Car = {
  slug: string;
  brand: string;
  name: string;
  category: string;
  image: string;
  seats: number;
  hp: number;
  speed: string;
  engine: string;
  tagline: string;
  rates?: CarRates;
};

export const cars: Car[] = [
  {
    slug: "mercedes-v-class",
    brand: "Mercedes-Benz",
    name: "V-Class / Viano",
    category: "VIP Van",
    rates: { hourly: 150, halfDay: 700, fullDay: 1200 },
    image: "/vclass.jpg",
    seats: 7,
    hp: 211,
    speed: "—",
    engine: "2.0L Turbo Diesel",
    tagline: "Business-class lounge on wheels.",
  },
  {
    slug: "cadillac-escalade",
    brand: "Cadillac",
    name: "Escalade",
    category: "VIP Airport SUV",
    rates: { hourly: 240, halfDay: 1000, fullDay: 1800 },
    image: "/fleet-cadillac.jpg",
    seats: 7,
    hp: 420,
    speed: "5.9s",
    engine: "6.2L V8",
    tagline: "Arrive like a head of state.",
  },
  {
    slug: "bmw-7-series",
    brand: "BMW",
    name: "7 Series",
    category: "VIP Chauffeur",
    rates: { hourly: 260, halfDay: 1000, fullDay: 1800 },
    image: bmw7,
    seats: 4,
    hp: 375,
    speed: "5.3s",
    engine: "3.0L Turbo",
    tagline: "Executive comfort for every journey.",
  },
  {
    slug: "gmc-yukon-xl",
    brand: "GMC",
    name: "Yukon XL",
    category: "Family SUV",
    rates: { hourly: 150, halfDay: 700, fullDay: 1200 },
    image: "/gmc.jpg",
    seats: 7,
    hp: 420,
    speed: "6.1s",
    engine: "6.2L V8",
    tagline: "Our own GMC — big, bold, ready for the family.",
  },
  {
    slug: "kia-carnival",
    brand: "Kia",
    name: "Carnival",
    category: "Luxury MPV",
    rates: { hourly: 120, halfDay: 600, fullDay: 1000 },
    image: "/kia.jpg  ",
    seats: 8,
    hp: 287,
    speed: "8.1s",
    engine: "3.5L V6",
    tagline: "Premium space, comfort and presence for families and groups.",
  },
  {
    slug: "rolls-royce-cullinan",
    brand: "Rolls-Royce",
    name: "Cullinan",
    category: "Ultra Luxury SUV",
    image: cullinan,
    seats: 5,
    hp: 563,
    speed: "5.2s",
    engine: "6.75L V12",
    tagline: "The ultimate VIP arrival.",
  },
  {
    slug: "rolls-royce-phantom",
    brand: "Rolls-Royce",
    name: "Phantom",
    category: "Ultra Luxury",
    image: phantom,
    seats: 4,
    hp: 563,
    speed: "5.3s",
    engine: "6.75L V12",
    tagline: "The pinnacle of chauffeured luxury.",
  },
  {
    slug: "mercedes-g63",
    brand: "Mercedes-AMG",
    name: "G 63",
    category: "Luxury SUV",
    rates: { fullDay: 2500 },
    image: g63,
    seats: 5,
    hp: 577,
    speed: "4.5s",
    engine: "4.0L V8 Biturbo",
    tagline: "Dubai's most iconic SUV.",
  },
  {
    slug: "mercedes-s-class",
    brand: "Mercedes-Benz",
    name: "S-Class",
    category: "VIP Chauffeur",
    rates: { hourly: 250, halfDay: 1200, fullDay: 2000 },
    image: "/s-class.webp",
    seats: 4,
    hp: 496,
    speed: "4.4s",
    engine: "4.0L V8",
    tagline: "The executive's choice.",
  },
  {
    slug: "lamborghini-huracan",
    brand: "Lamborghini",
    name: "Huracán",
    category: "Supercar",
    image: huracan,
    seats: 2,
    hp: 631,
    speed: "2.9s",
    engine: "5.2L V10",
    tagline: "Pure Italian adrenaline.",
  },
  {
    slug: "ferrari-roma-spider",
    brand: "Ferrari",
    name: "Roma Spider",
    category: "Convertible",
    image: roma,
    seats: 2,
    hp: 612,
    speed: "3.4s",
    engine: "3.9L V8 Twin-Turbo",
    tagline: "Open-top la dolce vita.",
  },
  {
    slug: "mclaren-720s",
    brand: "McLaren",
    name: "720S",
    category: "Supercar",
    image: mclaren,
    seats: 2,
    hp: 710,
    speed: "2.9s",
    engine: "4.0L V8 Twin-Turbo",
    tagline: "Engineered for exhilaration.",
  },
  {
    slug: "bentley-continental-gt",
    brand: "Bentley",
    name: "Continental GT",
    category: "Grand Tourer",
    image: continental,
    seats: 4,
    hp: 542,
    speed: "4.0s",
    engine: "4.0L V8",
    tagline: "Grand touring, perfected.",
  },
  {
    slug: "porsche-911",
    brand: "Porsche",
    name: "911 Carrera",
    category: "Sports Car",
    image: p911,
    seats: 4,
    hp: 379,
    speed: "4.0s",
    engine: "3.0L Flat-6 Turbo",
    tagline: "The legend of sports cars.",
  },
  {
    slug: "porsche-cayenne-coupe",
    brand: "Porsche",
    name: "Cayenne Coupé",
    category: "Luxury SUV",
    image: cayenne,
    seats: 5,
    hp: 348,
    speed: "5.0s",
    engine: "3.0L V6 Turbo",
    tagline: "Sport meets everyday comfort.",
  },
  {
    slug: "range-rover-sport",
    brand: "Range Rover",
    name: "Sport",
    category: "Luxury SUV",
    image: rrsport,
    seats: 5,
    hp: 523,
    speed: "4.3s",
    engine: "4.4L V8",
    tagline: "Dynamic luxury on every road.",
  },
  {
    slug: "toyota-land-cruiser",
    brand: "Toyota",
    name: "Land Cruiser",
    category: "Desert-ready SUV",
    image: landcruiser,
    seats: 7,
    hp: 409,
    speed: "6.7s",
    engine: "3.5L V6 Twin-Turbo",
    tagline: "Trusted across every dune.",
  },
  {
    slug: "rolls-royce-ghost-black-badge",
    brand: "Rolls-Royce",
    name: "Ghost Black Badge",
    category: "Ultra Luxury",
    image: rolls,
    seats: 4,
    hp: 591,
    speed: "4.6s",
    engine: "6.75L V12",
    tagline: "The darker side of perfection.",
  },
  {
    slug: "mercedes-maybach-s680",
    brand: "Mercedes-Maybach",
    name: "S 680",
    category: "VIP Chauffeur",
    image: maybach,
    seats: 4,
    hp: 612,
    speed: "4.5s",
    engine: "6.0L V12",
    tagline: "First class, on four wheels.",
  },
  {
    slug: "lamborghini-urus",
    brand: "Lamborghini",
    name: "Urus S",
    category: "Super SUV",
    image: urus,
    seats: 5,
    hp: 657,
    speed: "3.5s",
    engine: "4.0L V8 Twin-Turbo",
    tagline: "Raw power, everyday luxury.",
  },
  {
    slug: "ferrari-sf90",
    brand: "Ferrari",
    name: "SF90 Stradale",
    category: "Supercar",
    image: ferrari,
    seats: 2,
    hp: 986,
    speed: "2.5s",
    engine: "4.0L V8 Hybrid",
    tagline: "Formula One soul for the street.",
  },
  {
    slug: "bentley-bentayga",
    brand: "Bentley",
    name: "Bentayga EWB",
    category: "Ultra Luxury SUV",
    image: bentley,
    seats: 5,
    hp: 542,
    speed: "4.5s",
    engine: "4.0L V8",
    tagline: "Handcrafted British grandeur.",
  },
  {
    slug: "range-rover-autobiography",
    brand: "Range Rover",
    name: "Autobiography",
    category: "Luxury SUV",
    image: range,
    seats: 5,
    hp: 523,
    speed: "4.4s",
    engine: "4.4L V8",
    tagline: "Quiet authority, anywhere.",
  },
  {
    slug: "gmc-yukon-denali",
    brand: "GMC",
    name: "Yukon Denali",
    category: "Family SUV",
    image: yukon,
    seats: 7,
    hp: 420,
    speed: "6.0s",
    engine: "6.2L V8",
    tagline: "Space and comfort for the whole family.",
  },
  {
    slug: "lexus-es-350",
    brand: "Lexus",
    name: "ES 350",
    category: "Executive Sedan",
    rates: { hourly: 120, halfDay: 600, fullDay: 1000 },
    image: "/lexus-es350.jpg",
    seats: 5,
    hp: 302,
    speed: "7.0s",
    engine: "3.5L V6",
    tagline: "Silent luxury — the premium sedan of Dubai.",
  },
  {
    slug: "mercedes-eqs",
    brand: "Mercedes-Benz",
    name: "EQS 580",
    category: "Electric Luxury",
    rates: { hourly: 240, halfDay: 800, fullDay: 1400 },
    image: "/fleet-eqs.jpg",
    seats: 4,
    hp: 516,
    speed: "4.1s",
    engine: "Dual-motor electric",
    tagline: "Silent, electric first class.",
  },
  {
    slug: "bmw-5-series",
    brand: "BMW",
    name: "5 Series",
    category: "Executive Sedan",
    rates: { hourly: 200, halfDay: 800, fullDay: 1400 },
    image: bmw5,
    seats: 4,
    hp: 255,
    speed: "6.0s",
    engine: "2.0L Turbo",
    tagline: "Refined executive travel with BMW comfort.",
  },
  {
    slug: "mercedes-sprinter",
    brand: "Mercedes-Benz",
    name: "Sprinter 16 Seater",
    category: "Group Van",
    rates: { halfDay: 1200, fullDay: 2000 },
    image: "/sprinter.jpg",
    seats: 16,
    hp: 190,
    speed: "—",
    engine: "2.0L Turbo Diesel",
    tagline: "Spacious 16-seat luxury group transport.",
  },
  {
    slug: "bmw-x7",
    brand: "BMW",
    name: "X7 M Sport",
    category: "Luxury SUV",
    image: "/fleet-bmw-x7.jpg",
    seats: 7,
    hp: 375,
    speed: "5.8s",
    engine: "3.0L Turbo",
    tagline: "Seven seats of pure comfort.",
  },
  {
    slug: "nissan-patrol",
    brand: "Nissan",
    name: "Patrol",
    category: "Desert-ready SUV",
    rates: { halfDay: 1000, fullDay: 1600 },
    image: "/fleet-patrol.jpg",
    seats: 7,
    hp: 425,
    speed: "6.6s",
    engine: "3.5L V6 Twin-Turbo",
    tagline: "The king of the UAE desert.",
  },
  {
    slug: "exeed-vx",
    brand: "Exeed",
    name: "VX 7 Seater",
    category: "Family SUV",
    rates: { hourly: 120, halfDay: 600, fullDay: 1000 },
    image: "/fleet-exeed.jpg",
    seats: 7,
    hp: 261,
    speed: "7.0s",
    engine: "2.0L Turbo",
    tagline: "Modern comfort for every trip.",
  },
  {
    slug: "kia-7-seater",
    brand: "Kia",
    name: "7 Seater",
    category: "Economy",
    rates: { hourly: 100, halfDay: 500, fullDay: 900 },
    image: "/fleet-kia.jpg",
    seats: 7,
    hp: 145,
    speed: "—",
    engine: "1.6L Turbo",
    tagline: "Smart, comfortable and affordable.",
  },
  {
    slug: "toyota-hiace",
    brand: "Toyota",
    name: "Hiace High Roof",
    category: "Group Van",
    image: coaster,
    seats: 13,
    hp: 201,
    speed: "—",
    engine: "3.5L V6",
    tagline: "Perfect for groups and airport runs.",
  },
  {
    slug: "toyota-coaster",
    brand: "Toyota",
    name: "Coaster Luxury Bus",
    category: "Tour Bus",
    image: coaster,
    seats: 23,
    hp: 148,
    speed: "—",
    engine: "4.0L Diesel",
    tagline: "Comfortable group tours across the UAE.",
  },
];

export type Experience = {
  slug: string;
  title: string;
  image: string;
  desc: string;
  tags: string[];
};

export const experiences: Experience[] = [
  {
    slug: "desert-safari",
    title: "Desert Safari",
    image: safari,
    desc: "Dune bashing, camel rides, sandboarding and a BBQ dinner with live shows under the stars.",
    tags: ["Evening", "Morning", "Overnight"],
  },
  {
    slug: "yacht-cruise",
    title: "Luxury Yacht Cruise",
    image: yacht,
    desc: "Private yacht charters around Dubai Marina, Palm Jumeirah and Burj Al Arab.",
    tags: ["Private", "Parties", "Sunset"],
  },
  {
    slug: "dhow-cruise",
    title: "Dhow Dinner Cruise",
    image: dhow,
    desc: "Traditional dhow cruise with buffet dinner and entertainment on Dubai Creek or Marina.",
    tags: ["Dinner", "Family", "Live show"],
  },
  {
    slug: "hot-air-balloon",
    title: "Hot Air Balloon",
    image: balloon,
    desc: "Float over the desert at sunrise with breathtaking views and a falconry show.",
    tags: ["Sunrise", "Couples"],
  },
  {
    slug: "city-tour",
    title: "Dubai City Tour",
    image: city,
    desc: "Burj Khalifa, Dubai Frame, Old Dubai souks, Palm Jumeirah and more with a private driver.",
    tags: ["Half day", "Full day"],
  },
  {
    slug: "abu-dhabi-tour",
    title: "Abu Dhabi Tour",
    image: urus,
    desc: "Sheikh Zayed Grand Mosque, Louvre, Ferrari World and Yas Island — a full day in the capital.",
    tags: ["Full day", "Theme parks"],
  },
];

export type Ticket = { name: string; desc: string; note?: string; image: string; location: string };
export const tickets: { city: string; items: Ticket[] }[] = [
  {
    city: "Dubai",
    items: [
      {
        name: "Burj Khalifa (At the Top)",
        image: s_burj,
        location: "Downtown Dubai",
        desc: "World's tallest building with panoramic views",
      },
      {
        name: "Dubai Frame",
        image: s_frame,
        location: "Zabeel Park",
        desc: "Giant landmark framing old and new Dubai",
      },
      {
        name: "Museum of the Future",
        image: s_museum,
        location: "Sheikh Zayed Road",
        desc: "Interactive museum exploring future innovation",
      },
      {
        name: "AYA Universe",
        image: "/spot-aya.jpg",
        location: "Wafi City Mall",
        desc: "Immersive light-and-sound experiential park",
      },
      {
        name: "Dubai Aquarium & Underwater Zoo",
        image: s_aquarium,
        location: "The Dubai Mall",
        desc: "Inside Dubai Mall with thousands of marine animals",
      },
      {
        name: "The View at The Palm",
        image: s_palm,
        location: "Palm Jumeirah",
        desc: "360° observation deck over Palm Jumeirah",
      },
      {
        name: "Atlantis Aquaventure Waterpark",
        image: s_aquaventure,
        location: "Atlantis, The Palm",
        desc: "One of the world's largest waterparks",
      },
      {
        name: "Global Village",
        image: s_global,
        location: "Sheikh Mohammed Bin Zayed Rd",
        desc: "Culture, shopping and entertainment pavilions",
        note: "Seasonal",
      },
      {
        name: "Dubai Miracle Garden",
        image: s_garden,
        location: "Al Barsha South",
        desc: "World's largest natural flower garden",
        note: "Seasonal",
      },
      {
        name: "Desert Safari",
        image: safari,
        location: "Lahbab Desert",
        desc: "Dune bashing, camel rides and BBQ dinner",
      },
    ],
  },
  {
    city: "Abu Dhabi",
    items: [
      {
        name: "Sheikh Zayed Grand Mosque",
        image: s_mosque,
        location: "Abu Dhabi City",
        desc: "Stunning architectural landmark",
        note: "Free · booking required",
      },
      {
        name: "Louvre Abu Dhabi",
        image: s_louvre,
        location: "Saadiyat Island",
        desc: "World-class art and civilization museum",
      },
      {
        name: "Qasr Al Watan",
        image: s_qasr,
        location: "Ras Al Akhdar",
        desc: "Presidential palace with ornate architecture",
      },
      {
        name: "Ferrari World Abu Dhabi",
        image: s_ferrari,
        location: "Yas Island",
        desc: "Home to the world's fastest roller coaster",
      },
      {
        name: "Warner Bros. World Abu Dhabi",
        image: "/warnerbros.jpg",
        location: "Yas Island",
        desc: "Indoor theme park with cartoon and DC characters",
      },
      {
        name: "SeaWorld Abu Dhabi",
        image: "/sea world.jpg",
        location: "Yas Island",
        desc: "Next-generation marine life theme park",
      },
      {
        name: "The National Aquarium",
        image: s_national,
        location: "Al Qana",
        desc: "The Middle East's largest aquarium",
      },
      {
        name: "Yas Waterworld",
        image: s_yaswater,
        location: "Yas Island",
        desc: "UAE-themed water park on Yas Island",
      },
    ],
  },
];
