import React, { createContext, useContext, useEffect, useState } from "react";

export type LangCode = "en" | "ar" | "fr" | "ru" | "de" | "es";

export const LANGUAGES: { code: LangCode; label: string; native: string }[] = [
  { code: "en", label: "EN", native: "English" },
  { code: "ar", label: "AR", native: "العربية" },
  { code: "fr", label: "FR", native: "Français" },
  { code: "ru", label: "RU", native: "Русский" },
  { code: "de", label: "DE", native: "Deutsch" },
  { code: "es", label: "ES", native: "Español" },
];

const TRANSLATIONS: Record<LangCode, Record<string, string>> = {
  en: {
    home: "Home", about: "About", fleet: "Fleet", experiences: "Experiences", tickets: "Tickets", contact: "Contact",
    requestQuote: "REQUEST A QUOTE", title: "Tell us your itinerary", fullName: "FULL NAME",
    phone: "PHONE / WHATSAPP", dateTime: "DATE & TIME", pickup: "PICKUP LOCATION", destination: "DESTINATION",
    passengers: "PASSENGERS", service: "SERVICE", vehicle: "SELECT VEHICLE (TOP CHOICES FIRST)",
    topVehiclesGroup: "Priority Chauffeur Fleet", otherVehiclesGroup: "Additional Fleet Options",
    submitWhatsapp: "GET MY WHATSAPP QUOTE", airportTransfer: "Airport transfer", hourlyChauffeur: "Hourly chauffeur",
    dubaiAbuDhabi: "Dubai–Abu Dhabi", weddingTransfer: "Wedding transfer", privateTour: "Private tour",
  },
  ar: {
    home: "الرئيسية", about: "من نحن", fleet: "الأسطول", experiences: "التجارب", tickets: "التذاكر", contact: "اتصل بنا",
    requestQuote: "طلب عرض سعر", title: "أخبرنا عن خط سير رحلتك", fullName: "الاسم الكامل",
    phone: "رقم الهاتف / واتساب", dateTime: "التاريخ والوقت", pickup: "موقع الانطلاق", destination: "الوجهة",
    passengers: "عدد الركاب", service: "نوع الخدمة", vehicle: "اختر السيارة (الخيارات المميزة أولاً)",
    topVehiclesGroup: "الأسطول المميز", otherVehiclesGroup: "خيارات سيارات إضافية",
    submitWhatsapp: "احصل على عرض السعر عبر واتساب", airportTransfer: "توصيل المطار", hourlyChauffeur: "سائق خاص بالساعة",
    dubaiAbuDhabi: "دبي – أبوظبي", weddingTransfer: "توصيل أعراس", privateTour: "جولة خاصة",
  },
  fr: {
    home: "Accueil", about: "À propos", fleet: "Flotte", experiences: "Expériences", tickets: "Billets", contact: "Contact",
    requestQuote: "DEMANDER UN DEVIS", title: "Indiquez votre itinéraire", fullName: "NOM COMPLET",
    phone: "TÉLÉPHONE / WHATSAPP", dateTime: "DATE ET HEURE", pickup: "LIEU DE PRISE EN CHARGE", destination: "DESTINATION",
    passengers: "PASSAGERS", service: "SERVICE", vehicle: "CHOISIR UN VÉHICULE (CHOIX PRIORITAIRES)",
    topVehiclesGroup: "Flotte Prioritaire", otherVehiclesGroup: "Autres Véhicules",
    submitWhatsapp: "OBTENIR MON DEVIS WHATSAPP", airportTransfer: "Transfert aéroport", hourlyChauffeur: "Chauffeur à l'heure",
    dubaiAbuDhabi: "Dubaï–Abou Dabi", weddingTransfer: "Transfert mariage", privateTour: "Visite privée",
  },
  ru: {
    home: "Главная", about: "О нас", fleet: "Автопарк", experiences: "Экскурсии", tickets: "Билеты", contact: "Контакты",
    requestQuote: "ЗАПРОСИТЬ РАСЧЁТ", title: "Расскажите о вашем маршруте", fullName: "ПОЛНОЕ ИМЯ",
    phone: "ТЕЛЕФОН / WHATSAPP", dateTime: "ДАТА И ВРЕМЯ", pickup: "МЕСТО ПОДАЧИ", destination: "ПУНКТ НАЗНАЧЕНИЯ",
    passengers: "ПАССАЖИРЫ", service: "УСЛУГА", vehicle: "ВЫБЕРИТЕ АВТО (СНАЧАЛА ТОП-МОДЕЛИ)",
    topVehiclesGroup: "Приоритетный автопарк", otherVehiclesGroup: "Другие автомобили",
    submitWhatsapp: "ПОЛУЧИТЬ РАСЧЁТ В WHATSAPP", airportTransfer: "Трансфер в аэропорт", hourlyChauffeur: "Почасовая аренда с водителем",
    dubaiAbuDhabi: "Дубай — Абу-Даби", weddingTransfer: "Свадебный трансфер", privateTour: "Индивидуальный тур",
  },
  de: {
    home: "Startseite", about: "Über uns", fleet: "Fuhrpark", experiences: "Erlebnisse", tickets: "Tickets", contact: "Kontakt",
    requestQuote: "ANGEBOT ANFORDERN", title: "Teilen Sie uns Ihre Route mit", fullName: "VOLLSTÄNDIGER NAME",
    phone: "TELEFON / WHATSAPP", dateTime: "DATUM & UHRZEIT", pickup: "ABHOLORT", destination: "ZIELORT",
    passengers: "FAHRGÄSTE", service: "SERVICE", vehicle: "FAHRZEUG WÄHLEN (TOP-FAHRZEUGE ZUERST)",
    topVehiclesGroup: "Top-Chauffeurflotte", otherVehiclesGroup: "Weitere Fahrzeuge",
    submitWhatsapp: "WHATSAPP-ANGEBOT ANFORDERN", airportTransfer: "Flughafentransfer", hourlyChauffeur: "Chauffeur stundenweise",
    dubaiAbuDhabi: "Dubai–Abu Dhabi", weddingTransfer: "Hochzeitstransfer", privateTour: "Privattour",
  },
  es: {
    home: "Inicio", about: "Nosotros", fleet: "Flota", experiences: "Experiencias", tickets: "Entradas", contact: "Contacto",
    requestQuote: "SOLICITAR COTIZACIÓN", title: "Cuéntanos tu itinerario", fullName: "NOMBRE COMPLETO",
    phone: "TELÉFONO / WHATSAPP", dateTime: "FECHA Y HORA", pickup: "LUGAR DE RECOGIDA", destination: "DESTINO",
    passengers: "PASAJEROS", service: "SERVICIO", vehicle: "SELECCIONAR VEHÍCULO (OPCIONES TOP PRIMERO)",
    topVehiclesGroup: "Flota Prioritaria", otherVehiclesGroup: "Otras Opciones de Vehículos",
    submitWhatsapp: "OBTENER COTIZACIÓN POR WHATSAPP", airportTransfer: "Traslado al aeropuerto", hourlyChauffeur: "Chófer por horas",
    dubaiAbuDhabi: "Dubái–Abu Dabi", weddingTransfer: "Traslado de boda", privateTour: "Tour privado",
  },
};

interface LanguageContextValue { lang: LangCode; setLang: (code: LangCode) => void; isRtl: boolean; t: (key: string) => string }
const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<LangCode>("en");
  const isRtl = lang === "ar";

  useEffect(() => {
    const saved = window.localStorage.getItem("limovia-lang") as LangCode | null;
    if (saved && LANGUAGES.some((item) => item.code === saved)) setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
  }, [lang, isRtl]);

  const setLang = (code: LangCode) => {
    setLangState(code);
    window.localStorage.setItem("limovia-lang", code);
  };

  const t = (key: string) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  return <LanguageContext.Provider value={{ lang, setLang, isRtl, t }}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
};
