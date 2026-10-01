import rolls from "@/assets/car-rolls.jpg";
import urus from "@/assets/car-urus.jpg";
import maybach from "@/assets/car-maybach.jpg";
import ferrari from "@/assets/car-ferrari.jpg";
import range from "@/assets/car-range.jpg";
import bentley from "@/assets/car-bentley.jpg";
import escalade from "@/assets/car-escalade.jpg";

export const PHONE = "+971 54 524 3668";
export const TEL = "tel:+971545243668";
export const wa = (msg = "I would like to book a ride.") =>
  `https://api.whatsapp.com/send/?phone=971545243668&text=${encodeURIComponent(
    `Hello FD Dubai Travel & Tourism, ${msg}`,
  )}`;

export type Car = {
  slug: string;
  brand: string;
  name: string;
  category: string;
  image: string;
  price: number;
  seats: number;
  hp: number;
  speed: string;
  engine: string;
  tagline: string;
};

export const cars: Car[] = [
  { slug: "rolls-royce-ghost-black-badge", brand: "Rolls-Royce", name: "Ghost Black Badge 2024", category: "Ultra Luxury", image: rolls, price: 2999, seats: 4, hp: 591, speed: "4.6s", engine: "6.75L V12", tagline: "The darker side of perfection." },
  { slug: "mercedes-maybach-s680", brand: "Mercedes-Maybach", name: "S 680 2024", category: "VIP Chauffeur", image: maybach, price: 2499, seats: 4, hp: 612, speed: "4.5s", engine: "6.0L V12", tagline: "First class, on four wheels." },
  { slug: "lamborghini-urus", brand: "Lamborghini", name: "Urus S 2024", category: "Super SUV", image: urus, price: 2799, seats: 5, hp: 657, speed: "3.5s", engine: "4.0L V8 Twin-Turbo", tagline: "Raw power, everyday luxury." },
  { slug: "ferrari-sf90", brand: "Ferrari", name: "SF90 Stradale", category: "Supercar", image: ferrari, price: 4999, seats: 2, hp: 986, speed: "2.5s", engine: "4.0L V8 Hybrid", tagline: "Formula One soul for the street." },
  { slug: "bentley-bentayga", brand: "Bentley", name: "Bentayga EWB 2024", category: "Ultra Luxury SUV", image: bentley, price: 2299, seats: 5, hp: 542, speed: "4.5s", engine: "4.0L V8", tagline: "Handcrafted British grandeur." },
  { slug: "range-rover-autobiography", brand: "Range Rover", name: "Autobiography 2025", category: "Luxury SUV", image: range, price: 1499, seats: 5, hp: 523, speed: "4.4s", engine: "4.4L V8", tagline: "Quiet authority, anywhere." },
  { slug: "cadillac-escalade", brand: "Cadillac", name: "Escalade 2025", category: "VIP Airport SUV", image: escalade, price: 1199, seats: 7, hp: 420, speed: "5.9s", engine: "6.2L V8", tagline: "Arrive like a head of state." },
];
