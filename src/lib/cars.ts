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
import a_cadillac from "@/assets/fleet-cadillac.jpg.asset.json";
import a_bmw_x7 from "@/assets/fleet-bmw-x7.jpg.asset.json";
import a_vclass from "@/assets/fleet-vclass.jpg.asset.json";
import a_gmc from "@/assets/fleet-gmc.jpg.asset.json";
import a_exeed from "@/assets/fleet-exeed.jpg.asset.json";
import a_patrol from "@/assets/fleet-patrol.jpg.asset.json";
import a_kia from "@/assets/fleet-kia.jpg.asset.json";
import a_eqs from "@/assets/fleet-eqs.jpg.asset.json";
import safari from "@/assets/exp-safari.jpg";
import yacht from "@/assets/exp-yacht.jpg";
import balloon from "@/assets/exp-balloon.jpg";
import dhow from "@/assets/exp-dhow.jpg";
import city from "@/assets/exp-city.jpg";

export const PHONE = "+971 54 524 3668";
export const TEL = "tel:+971545243668";
export const wa = (msg = "I would like to book a ride.") =>
  `https://api.whatsapp.com/send/?phone=971545243668&text=${encodeURIComponent(
    `Hello FD Dubai Travel & Tourism, ${msg}`,
  )}`;

export const SOCIAL = {
  facebook: "https://www.facebook.com/profile.php?id=61594229963160",
  instagram: "https://www.instagram.com/prime_ride_in_dubai/reels/",
  tiktok: "#",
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
};

export const cars: Car[] = [
  { slug: "rolls-royce-ghost-black-badge", brand: "Rolls-Royce", name: "Ghost Black Badge 2024", category: "Ultra Luxury", image: rolls, seats: 4, hp: 591, speed: "4.6s", engine: "6.75L V12", tagline: "The darker side of perfection." },
  { slug: "mercedes-maybach-s680", brand: "Mercedes-Maybach", name: "S 680 2024", category: "VIP Chauffeur", image: maybach, seats: 4, hp: 612, speed: "4.5s", engine: "6.0L V12", tagline: "First class, on four wheels." },
  { slug: "lamborghini-urus", brand: "Lamborghini", name: "Urus S 2024", category: "Super SUV", image: urus, seats: 5, hp: 657, speed: "3.5s", engine: "4.0L V8 Twin-Turbo", tagline: "Raw power, everyday luxury." },
  { slug: "ferrari-sf90", brand: "Ferrari", name: "SF90 Stradale", category: "Supercar", image: ferrari, seats: 2, hp: 986, speed: "2.5s", engine: "4.0L V8 Hybrid", tagline: "Formula One soul for the street." },
  { slug: "bentley-bentayga", brand: "Bentley", name: "Bentayga EWB 2024", category: "Ultra Luxury SUV", image: bentley, seats: 5, hp: 542, speed: "4.5s", engine: "4.0L V8", tagline: "Handcrafted British grandeur." },
  { slug: "range-rover-autobiography", brand: "Range Rover", name: "Autobiography 2025", category: "Luxury SUV", image: range, seats: 5, hp: 523, speed: "4.4s", engine: "4.4L V8", tagline: "Quiet authority, anywhere." },
  { slug: "cadillac-escalade", brand: "Cadillac", name: "Escalade 2025", category: "VIP Airport SUV", image: a_cadillac.url, seats: 7, hp: 420, speed: "5.9s", engine: "6.2L V8", tagline: "Arrive like a head of state." },
  { slug: "gmc-yukon-denali", brand: "GMC", name: "Yukon Denali 2025", category: "Family SUV", image: yukon, seats: 7, hp: 420, speed: "6.0s", engine: "6.2L V8", tagline: "Space and comfort for the whole family." },
  { slug: "lexus-lx600", brand: "Lexus", name: "LX 600 2025", category: "Luxury SUV", image: lexus, seats: 7, hp: 409, speed: "6.9s", engine: "3.5L V6 Twin-Turbo", tagline: "Refined, quiet, unstoppable." },
  { slug: "mercedes-v-class", brand: "Mercedes-Benz", name: "V-Class / Viano", category: "VIP Van", image: a_vclass.url, seats: 7, hp: 211, speed: "—", engine: "2.0L Turbo Diesel", tagline: "Business-class lounge on wheels." },
  { slug: "gmc-yukon-xl", brand: "GMC", name: "Yukon XL 2024", category: "Family SUV", image: a_gmc.url, seats: 7, hp: 420, speed: "6.1s", engine: "6.2L V8", tagline: "Our own GMC — big, bold, ready for the family." },
  { slug: "mercedes-eqs", brand: "Mercedes-Benz", name: "EQS 580", category: "Electric Luxury", image: a_eqs.url, seats: 4, hp: 516, speed: "4.1s", engine: "Dual-motor electric", tagline: "Silent, electric first class." },
  { slug: "bmw-x7", brand: "BMW", name: "X7 M Sport", category: "Luxury SUV", image: a_bmw_x7.url, seats: 7, hp: 375, speed: "5.8s", engine: "3.0L Turbo", tagline: "Seven seats of pure comfort." },
  { slug: "nissan-patrol", brand: "Nissan", name: "Patrol 2025", category: "Desert-ready SUV", image: a_patrol.url, seats: 7, hp: 425, speed: "6.6s", engine: "3.5L V6 Twin-Turbo", tagline: "The king of the UAE desert." },
  { slug: "exeed-vx", brand: "Exeed", name: "VX 7 Seater", category: "Family SUV", image: a_exeed.url, seats: 7, hp: 261, speed: "7.0s", engine: "2.0L Turbo", tagline: "Modern comfort for every trip." },
  { slug: "kia-7-seater", brand: "Kia", name: "7 Seater", category: "Economy", image: a_kia.url, seats: 7, hp: 145, speed: "—", engine: "1.6L Turbo", tagline: "Smart, comfortable and affordable." },
  { slug: "toyota-hiace", brand: "Toyota", name: "Hiace High Roof", category: "Group Van", image: coaster, seats: 13, hp: 201, speed: "—", engine: "3.5L V6", tagline: "Perfect for groups and airport runs." },
  { slug: "toyota-coaster", brand: "Toyota", name: "Coaster Luxury Bus", category: "Tour Bus", image: coaster, seats: 23, hp: 148, speed: "—", engine: "4.0L Diesel", tagline: "Comfortable group tours across the UAE." },
];

export type Experience = { slug: string; title: string; image: string; desc: string; tags: string[] };

export const experiences: Experience[] = [
  { slug: "desert-safari", title: "Desert Safari", image: safari, desc: "Dune bashing, camel rides, sandboarding and a BBQ dinner with live shows under the stars.", tags: ["Evening", "Morning", "Overnight"] },
  { slug: "yacht-cruise", title: "Luxury Yacht Cruise", image: yacht, desc: "Private yacht charters around Dubai Marina, Palm Jumeirah and Burj Al Arab.", tags: ["Private", "Parties", "Sunset"] },
  { slug: "dhow-cruise", title: "Dhow Dinner Cruise", image: dhow, desc: "Traditional dhow cruise with buffet dinner and entertainment on Dubai Creek or Marina.", tags: ["Dinner", "Family", "Live show"] },
  { slug: "hot-air-balloon", title: "Hot Air Balloon", image: balloon, desc: "Float over the desert at sunrise with breathtaking views and a falconry show.", tags: ["Sunrise", "Couples"] },
  { slug: "city-tour", title: "Dubai City Tour", image: city, desc: "Burj Khalifa, Dubai Frame, Old Dubai souks, Palm Jumeirah and more with a private driver.", tags: ["Half day", "Full day"] },
  { slug: "abu-dhabi-tour", title: "Abu Dhabi Tour", image: urus, desc: "Sheikh Zayed Grand Mosque, Louvre, Ferrari World and Yas Island — a full day in the capital.", tags: ["Full day", "Theme parks"] },
];

export type Ticket = { name: string; desc: string; note?: string };
export const tickets: { city: string; items: Ticket[] }[] = [
  { city: "Dubai", items: [
    { name: "Burj Khalifa (At the Top)", desc: "World's tallest building with panoramic views" },
    { name: "Dubai Frame", desc: "Giant landmark framing old and new Dubai" },
    { name: "Museum of the Future", desc: "Interactive museum exploring future innovation" },
    { name: "AYA Universe", desc: "Immersive light-and-sound experiential park" },
    { name: "Dubai Aquarium & Underwater Zoo", desc: "Inside Dubai Mall with thousands of marine animals" },
    { name: "The View at The Palm", desc: "360° observation deck over Palm Jumeirah" },
    { name: "Atlantis Aquaventure Waterpark", desc: "One of the world's largest waterparks" },
    { name: "Global Village", desc: "Culture, shopping and entertainment pavilions", note: "Seasonal" },
    { name: "Dubai Miracle Garden", desc: "World's largest natural flower garden", note: "Seasonal" },
    { name: "Desert Safari", desc: "Dune bashing, camel rides and BBQ dinner" },
  ]},
  { city: "Abu Dhabi", items: [
    { name: "Sheikh Zayed Grand Mosque", desc: "Stunning architectural landmark", note: "Free · booking required" },
    { name: "Louvre Abu Dhabi", desc: "World-class art and civilization museum" },
    { name: "Qasr Al Watan", desc: "Presidential palace with ornate architecture" },
    { name: "Ferrari World Abu Dhabi", desc: "Home to the world's fastest roller coaster" },
    { name: "Warner Bros. World Abu Dhabi", desc: "Indoor theme park with cartoon and DC characters" },
    { name: "SeaWorld Abu Dhabi", desc: "Next-generation marine life theme park" },
    { name: "The National Aquarium", desc: "The Middle East's largest aquarium" },
    { name: "Yas Waterworld", desc: "UAE-themed water park on Yas Island" },
  ]},
];
