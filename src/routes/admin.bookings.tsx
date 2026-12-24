import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Clock3,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileText,
  KeyRound,
  Lock,
  Mail,
  MailCheck,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { buildPageMeta } from "@/lib/seo";
import {
  deleteServerBooking,
  deleteServerInquiry,
  getAdminPortalState,
  loginAdmin,
  logoutAdmin,
  replyToInquiryFromAdmin,
  saveAdminNotificationSettings,
  sendBookingEmailFromAdmin,
  sendTestNotificationEmail,
  setupAdminPassword,
  updateAdminPassword,
  updateServerBooking,
} from "@/lib/booking-store";
import {
  bookingStatusLabel,
  normalizeEmailList,
  type BookingRecord,
  type BookingStatus,
  type DatabaseInfo,
  type InquiryRecord,
  type PublicAdminSettings,
} from "@/lib/booking-types";
import { BookingVoucher } from "@/components/BookingVoucher";

export const Route = createFileRoute("/admin/bookings")({
  head: () =>
    buildPageMeta({
      title: "Private Admin Booking Portal",
      description: "Secure LIMOVIA booking management portal",
      path: "/admin/bookings",
      noIndex: true,
    }),
  component: AdminBookingsPortal,
});

type StatusFilter = "all" | "pending" | "approved" | "cancelled";
type ActiveTab = "bookings" | "inquiries" | "settings";

function AdminBookingsPortal() {
  const [loading, setLoading] = useState(true);
  const [portalError, setPortalError] = useState<string | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [setupRequired, setSetupRequired] = useState(false);
  const [authSource, setAuthSource] = useState<"env" | "database" | "none">("none");
  const [database, setDatabase] = useState<DatabaseInfo | null>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [replyInquiry, setReplyInquiry] = useState<InquiryRecord | null>(null);
  const [replySubject, setReplySubject] = useState("");
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [settings, setSettings] = useState<PublicAdminSettings>({
    notificationEmails: [],
    hasEmailWebhookUrl: false,
    emailWebhookUrlMasked: "",
    envEmailWebhookConfigured: false,
    notifyOnNewBooking: true,
    notifyCustomerOnApproval: true,
    notifyAdminsOnApproval: true,
    updatedAt: "",
  });
  const [appsScriptTemplate, setAppsScriptTemplate] = useState("");

  const [activeTab, setActiveTab] = useState<ActiveTab>("bookings");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // Per-card editable dispatch notes
  const [draftNotes, setDraftNotes] = useState<Record<string, { chauffeurInfo: string; adminNote: string }>>({});

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<BookingRecord | null>(null);

  // Voucher modal
  const [voucherBooking, setVoucherBooking] = useState<BookingRecord | null>(null);

  // Send Email modal
  const [emailModalBooking, setEmailModalBooking] = useState<BookingRecord | null>(null);
  const [emailRecipients, setEmailRecipients] = useState<string[]>([]);
  const [customRecipientInput, setCustomRecipientInput] = useState("");
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);

  // Settings form state
  const [newEmailInput, setNewEmailInput] = useState("");
  const [webhookInput, setWebhookInput] = useState("");
  const [clearWebhook, setClearWebhook] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);

  // Change password state
  const [currentPw, setCurrentPw] = useState("");
  const [nextPw, setNextPw] = useState("");
  const [changingPw, setChangingPw] = useState(false);

  const loadPortal = useCallback(async () => {
    setLoading(true);
    setPortalError(null);
    try {
      const state = await getAdminPortalState({});
      setDatabase(state.database);
      setAuthSource(state.authSource);
      setSetupRequired(state.setupRequired);

      if (!state.authenticated) {
        setAuthenticated(false);
        return;
      }

      setAuthenticated(true);
      setBookings(state.bookings);
      setInquiries(state.inquiries ?? []);
      setSettings(state.settings);
      setAppsScriptTemplate(state.appsScriptTemplate);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to connect to server database.";
      setPortalError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPortal();
  }, [loadPortal]);

  // Silent background auto-refresh every 3 seconds when authenticated
  useEffect(() => {
    if (!authenticated) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      void getAdminPortalState({})
        .then((state) => {
          if (state.authenticated) {
            setBookings(state.bookings);
            setInquiries(state.inquiries ?? []);
          }
        })
        .catch(() => undefined);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [authenticated]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthBusy(true);
    setAuthError(null);
    try {
      const res = await loginAdmin({ data: { password } });
      if (!res.authenticated) {
        setAuthError(res.error || "Incorrect admin password.");
        setPassword("");
      } else {
        setPassword("");
        await loadPortal();
      }
    } catch {
      setAuthError("Sign-in failed. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleInitialSetup = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      setAuthError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    try {
      await setupAdminPassword({ data: { password } });
      setPassword("");
      setConfirmPassword("");
      toast.success("Admin password created securely.");
      await loadPortal();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Could not initialize password.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin({});
    setAuthenticated(false);
    setBookings([]);
    toast.success("Admin portal locked.");
  };

  const stats = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let cancelled = 0;
    for (const b of bookings) {
      if (b.status === "Confirmed") approved += 1;
      else if (b.status === "Cancelled") cancelled += 1;
      else pending += 1;
    }
    return { total: bookings.length, pending, approved, cancelled };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (filter === "pending" && (b.status === "Confirmed" || b.status === "Cancelled")) return false;
      if (filter === "approved" && b.status !== "Confirmed") return false;
      if (filter === "cancelled" && b.status !== "Cancelled") return false;
      if (!q) return true;
      return `${b.id} ${b.fullName} ${b.email} ${b.phone} ${b.car} ${b.pickup} ${b.dropoff} ${b.service}`
        .toLowerCase()
        .includes(q);
    });
  }, [bookings, filter, search]);

  const getDraftFor = (b: BookingRecord) =>
    draftNotes[b.id] ?? { chauffeurInfo: b.chauffeurInfo ?? "", adminNote: b.adminNote ?? "" };

  const setDraftField = (id: string, field: "chauffeurInfo" | "adminNote", value: string, fallback: BookingRecord) => {
    setDraftNotes((prev) => ({
      ...prev,
      [id]: {
        chauffeurInfo: prev[id]?.chauffeurInfo ?? fallback.chauffeurInfo ?? "",
        adminNote: prev[id]?.adminNote ?? fallback.adminNote ?? "",
        [field]: value,
      },
    }));
  };

  const handleStatusUpdate = async (booking: BookingRecord, status: BookingStatus) => {
    setBusyId(booking.id);
    const draft = getDraftFor(booking);
    try {
      const res = await updateServerBooking({
        data: {
          id: booking.id,
          status,
          chauffeurInfo: draft.chauffeurInfo,
          adminNote: draft.adminNote,
          sendNotificationEmail: true,
        },
      });
      setBookings((prev) => prev.map((item) => (item.id === booking.id ? res.booking : item)));
      const sentCount = res.emailLogs.filter((l) => l.status === "sent").length;
      const failedLog = res.emailLogs.find((l) => l.status === "failed");
      if (status === "Confirmed") {
        toast.success(
          sentCount > 0
            ? `Booking ${booking.id} approved & ${sentCount} notification email(s) sent.`
            : `Booking ${booking.id} approved.`,
        );
      } else {
        toast.success(
          sentCount > 0
            ? `Booking ${booking.id} marked as ${bookingStatusLabel(status)} & email sent.`
            : `Booking ${booking.id} marked as ${bookingStatusLabel(status)}.`,
        );
      }
      if (failedLog) {
        toast.error(`Email not sent: ${failedLog.detail || "Configure Google Apps Script URL in Unlimited Emails & Security."}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update booking.");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDeleteBooking = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    setBusyId(id);
    try {
      await deleteServerBooking({ data: { id } });
      setBookings((prev) => prev.filter((item) => item.id !== id));
      setDeleteTarget(null);
      toast.success(`Booking ${id} deleted permanently.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete booking.");
    } finally {
      setBusyId(null);
    }
  };

  const openReplyModal = (inquiry: InquiryRecord) => {
    setReplyInquiry(inquiry);
    setReplySubject(`Re: Your question to LIMOVIA TOURISM (${inquiry.id})`);
    setReplyText(inquiry.replyText ?? "");
  };

  const handleSendInquiryReply = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!replyInquiry) return;
    setSendingReply(true);
    try {
      const res = await replyToInquiryFromAdmin({
        data: { id: replyInquiry.id, subject: replySubject, replyText },
      });
      setInquiries((prev) => prev.map((item) => (item.id === replyInquiry.id ? res.inquiry : item)));
      if (res.ok) {
        toast.success(`Reply sent to ${replyInquiry.email}.`);
        setReplyInquiry(null);
      } else {
        toast.error(res.detail || "Could not send reply.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send reply.");
    } finally {
      setSendingReply(false);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await deleteServerInquiry({ data: { id } });
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      toast.success(`Inquiry ${id} deleted.`);
    } catch {
      toast.error("Failed to delete inquiry.");
    }
  };

  const openEmailModal = (booking: BookingRecord) => {
    setEmailModalBooking(booking);
    const initialRecipients = normalizeEmailList([booking.email, ...settings.notificationEmails]);
    setEmailRecipients(initialRecipients);
    setCustomRecipientInput("");
    setEmailSubject(`LIMOVIA Booking ${booking.id} — ${bookingStatusLabel(booking.status)}`);
    setEmailBody(
      `Hello ${booking.fullName},\n\nYour LIMOVIA TOURISM booking (${booking.id}) for ${booking.car} on ${booking.date} at ${booking.time} (${booking.pickup} -> ${booking.dropoff}) is currently: ${bookingStatusLabel(booking.status)}.`,
    );
  };

  const addCustomRecipientToModal = () => {
    const parts = customRecipientInput
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const merged = normalizeEmailList([...emailRecipients, ...parts]);
    if (merged.length === emailRecipients.length) {
      toast.error("Enter one or more valid email addresses.");
      return;
    }
    setEmailRecipients(merged);
    setCustomRecipientInput("");
  };

  const handleSendBookingEmail = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!emailModalBooking || emailRecipients.length === 0) {
      toast.error("Select or enter at least one recipient email.");
      return;
    }
    setSendingEmail(true);
    try {
      const res = await sendBookingEmailFromAdmin({
        data: {
          bookingId: emailModalBooking.id,
          recipients: emailRecipients,
          subject: emailSubject,
          customMessage: emailBody,
          kind: "manual",
        },
      });
      setBookings((prev) => prev.map((b) => (b.id === emailModalBooking.id ? res.booking : b)));
      if (res.ok) {
        toast.success(res.detail);
        setEmailModalBooking(null);
      } else {
        toast.error(res.detail);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send booking email.");
    } finally {
      setSendingEmail(false);
    }
  };

  const buildMailtoHref = (booking: BookingRecord) => {
    const to = emailRecipients[0] || booking.email;
    const bcc = emailRecipients.slice(1).join(",");
    const bodyText = `${emailBody}\n\nBooking ID: ${booking.id}\nTracking PIN: ${booking.trackingCode}\nVehicle: ${booking.car}\nService: ${booking.service}\nPickup: ${booking.pickup}\nDrop-off: ${booking.dropoff}\nDate & Time: ${booking.date} ${booking.time}\nCustomer: ${booking.fullName} (${booking.phone})`;
    const params = new URLSearchParams({
      subject: emailSubject,
      body: bodyText,
      ...(bcc ? { bcc } : {}),
    });
    return `mailto:${encodeURIComponent(to)}?${params.toString()}`;
  };

  const persistEmailList = async (nextEmails: string[], successMsg: string) => {
    setSettings((prev) => ({ ...prev, notificationEmails: nextEmails }));
    setSavingSettings(true);
    try {
      const res = await saveAdminNotificationSettings({
        data: {
          notificationEmails: nextEmails,
          emailWebhookUrl: webhookInput.trim() || undefined,
          clearEmailWebhookUrl: clearWebhook,
          notifyOnNewBooking: settings.notifyOnNewBooking,
          notifyCustomerOnApproval: settings.notifyCustomerOnApproval,
          notifyAdminsOnApproval: settings.notifyAdminsOnApproval,
        },
      });
      setSettings(res.settings);
      toast.success(successMsg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save email list.");
    } finally {
      setSavingSettings(false);
    }
  };

  const addNotificationEmails = () => {
    const incoming = newEmailInput
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const merged = normalizeEmailList([...settings.notificationEmails, ...incoming]);
    if (merged.length === settings.notificationEmails.length) {
      toast.error("Enter valid new email address(es).");
      return;
    }
    setNewEmailInput("");
    void persistEmailList(merged, `Email attached and saved (${merged.length} total).`);
  };

  const removeNotificationEmail = (emailToRemove: string) => {
    const next = settings.notificationEmails.filter((item) => item !== emailToRemove);
    void persistEmailList(next, `Removed ${emailToRemove}.`);
  };

  const handleSaveSettings = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedWebhook = webhookInput.trim();
    if (trimmedWebhook && trimmedWebhook.includes("script.google.com") && !trimmedWebhook.endsWith("/exec")) {
      toast.error("Google Apps Script Web App URL must end with /exec (use Deploy -> New deployment -> Web app).");
      return;
    }
    setSavingSettings(true);
    try {
      const res = await saveAdminNotificationSettings({
        data: {
          notificationEmails: settings.notificationEmails,
          emailWebhookUrl: trimmedWebhook || undefined,
          clearEmailWebhookUrl: clearWebhook,
          notifyOnNewBooking: settings.notifyOnNewBooking,
          notifyCustomerOnApproval: settings.notifyCustomerOnApproval,
          notifyAdminsOnApproval: settings.notifyAdminsOnApproval,
        },
      });
      setSettings(res.settings);
      setWebhookInput("");
      setClearWebhook(false);
      toast.success("Unlimited email notification settings saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (settings.notificationEmails.length === 0) {
      toast.error("Attach at least one notification email first.");
      return;
    }
    setTestingEmail(true);
    try {
      const res = await sendTestNotificationEmail({ data: { recipients: settings.notificationEmails } });
      if (res.ok) toast.success(res.detail);
      else toast.error(res.detail);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Test email failed.");
    } finally {
      setTestingEmail(false);
    }
  };

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (nextPw.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    setChangingPw(true);
    try {
      await updateAdminPassword({ data: { currentPassword: currentPw, newPassword: nextPw } });
      setCurrentPw("");
      setNextPw("");
      toast.success("Admin password updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update password.");
    } finally {
      setChangingPw(false);
    }
  };

  const exportCsv = () => {
    const headers = [
      "ID",
      "TrackingCode",
      "Status",
      "CreatedAt",
      "FullName",
      "Email",
      "Phone",
      "Car",
      "Service",
      "Pickup",
      "Dropoff",
      "Date",
      "Time",
      "Passengers",
      "Luggage",
      "Flight",
      "Notes",
    ];
    const escapeCsv = (val: unknown) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = filteredBookings.map((b) =>
      [
        b.id,
        b.trackingCode,
        bookingStatusLabel(b.status),
        b.createdAt,
        b.fullName,
        b.email,
        b.phone,
        b.car,
        b.service,
        b.pickup,
        b.dropoff,
        b.date,
        b.time,
        b.passengers,
        b.luggage,
        b.flight,
        b.notes,
      ]
        .map(escapeCsv)
        .join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `limovia-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <section className="min-h-screen bg-[#f4f7f8] px-5 pt-40 text-center">
        <div className="mx-auto max-w-sm rounded-3xl border border-[#185b78]/15 bg-white p-8 shadow-sm">
          <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#185b78]" />
          <p className="mt-3 text-sm font-medium text-[#53666d]">Connecting to secure booking database…</p>
        </div>
      </section>
    );
  }

  if (!authenticated) {
    return (
      <section className="min-h-screen bg-[#f4f7f8] px-5 pb-24 pt-36 md:pt-44">
        <div className="mx-auto max-w-md rounded-3xl border border-[#185b78]/15 bg-white p-7 shadow-[0_18px_50px_rgba(19,41,46,.10)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#b88424]">
              {setupRequired ? "First-Time Security Setup" : "Private Admin Area"}
            </span>
            <ShieldCheck className="h-5 w-5 text-[#1f8a5b]" />
          </div>

          <h1 className="mt-2 text-3xl text-[#13292e]">
            {setupRequired ? "Create Admin Password" : "Admin Booking Portal"}
          </h1>
          <p className="mt-2 text-sm text-[#53666d]">
            {setupRequired
              ? "No admin password is set yet. Create a strong password (hashed securely with PBKDF2) to lock your portal."
              : "Sign in with your administrator password to manage bookings, approvals, and unlimited email notifications."}
          </p>

          <form onSubmit={setupRequired ? handleInitialSetup : handleLogin} className="mt-6 space-y-3">
            {portalError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {portalError}
              </div>
            )}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={setupRequired ? "Create password (min 8 characters)" : "Admin password"}
              autoComplete={setupRequired ? "new-password" : "current-password"}
              required
              className="w-full rounded-xl border border-[#cfe0e6] px-4 py-3 text-sm outline-none focus:border-[#185b78]"
            />
            {setupRequired && (
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm admin password"
                autoComplete="new-password"
                required
                className="w-full rounded-xl border border-[#cfe0e6] px-4 py-3 text-sm outline-none focus:border-[#185b78]"
              />
            )}
            {authError && <p className="text-sm font-medium text-red-600">{authError}</p>}
            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-full bg-[#185b78] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#2a91ad] disabled:opacity-60"
            >
              {authBusy ? "Verifying…" : setupRequired ? "Save Password & Open Portal" : "Open Admin Portal"}
            </button>
          </form>

          {database && (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#f4f7f8] px-3 py-2 text-xs text-[#53666d]">
              <Database className="h-3.5 w-3.5 shrink-0 text-[#185b78]" />
              <span>Database: {database.label}</span>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#f4f7f8] px-4 pb-28 pt-32 md:px-8 md:pt-40">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#b88424]">
              LIMOVIA Secure Management
            </div>
            <h1 className="mt-1.5 text-3xl text-[#13292e] md:text-4xl">Admin Booking Portal</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              {database && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold ${
                    database.persistent
                      ? "bg-[#dff3e7] text-[#1f8a5b]"
                      : "bg-[#fbf4e4] text-[#8a6316]"
                  }`}
                >
                  <Database className="h-3.5 w-3.5" /> {database.label}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf4f5] px-3 py-1 font-semibold text-[#185b78]">
                <Mail className="h-3.5 w-3.5" /> {settings.notificationEmails.length} attached email(s)
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dff3e7] px-3 py-1 font-semibold text-[#1f8a5b]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#1f8a5b]" /> Live (3s)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadPortal()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#185b78]/20 bg-white px-4 py-2 text-xs font-bold text-[#185b78] hover:border-[#185b78]"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#185b78]/20 bg-white px-4 py-2 text-xs font-bold text-[#185b78] hover:border-[#185b78]"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#13292e] px-4 py-2 text-xs font-bold text-white"
            >
              <Lock className="h-3.5 w-3.5" /> Lock
            </button>
          </div>
        </div>

        {/* Booking Count Summary Cards */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => {
              setActiveTab("bookings");
              setFilter("all");
            }}
            className={`rounded-2xl border bg-white p-4 text-left transition ${
              activeTab === "bookings" && filter === "all"
                ? "border-[#185b78] ring-2 ring-[#185b78]/15"
                : "border-[#185b78]/15"
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7b8d93]">Total Bookings</div>
            <div className="mt-1 text-3xl font-bold text-[#13292e]">{stats.total}</div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("bookings");
              setFilter("pending");
            }}
            className={`rounded-2xl border bg-white p-4 text-left transition ${
              activeTab === "bookings" && filter === "pending"
                ? "border-[#b88424] ring-2 ring-[#b88424]/20"
                : "border-[#185b78]/15"
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#b88424]">Pending Approval</div>
            <div className="mt-1 text-3xl font-bold text-[#8a6316]">{stats.pending}</div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("bookings");
              setFilter("approved");
            }}
            className={`rounded-2xl border bg-white p-4 text-left transition ${
              activeTab === "bookings" && filter === "approved"
                ? "border-[#1f8a5b] ring-2 ring-[#1f8a5b]/20"
                : "border-[#185b78]/15"
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1f8a5b]">Approved</div>
            <div className="mt-1 text-3xl font-bold text-[#1f8a5b]">{stats.approved}</div>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("bookings");
              setFilter("cancelled");
            }}
            className={`rounded-2xl border bg-white p-4 text-left transition ${
              activeTab === "bookings" && filter === "cancelled"
                ? "border-red-400 ring-2 ring-red-200"
                : "border-[#185b78]/15"
            }`}
          >
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7b8d93]">Cancelled</div>
            <div className="mt-1 text-3xl font-bold text-[#b91c1c]">{stats.cancelled}</div>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-[#d9e4e8] pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("bookings")}
            className={`rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition ${
              activeTab === "bookings"
                ? "bg-[#185b78] text-white"
                : "bg-white text-[#53666d] hover:text-[#13292e]"
            }`}
          >
            Bookings Queue ({stats.total})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inquiries")}
            className={`rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition ${
              activeTab === "inquiries"
                ? "bg-[#185b78] text-white"
                : "bg-white text-[#53666d] hover:text-[#13292e]"
            }`}
          >
            Inquiries ({inquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition ${
              activeTab === "settings"
                ? "bg-[#185b78] text-white"
                : "bg-white text-[#53666d] hover:text-[#13292e]"
            }`}
          >
            <Settings className="h-3.5 w-3.5" /> Unlimited Emails &amp; Security
          </button>
        </div>

        {activeTab === "bookings" ? (
          <>
            {(settings.notificationEmails.length === 0 || !settings.hasEmailWebhookUrl) && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#b88424]/40 bg-[#fbf4e4] px-4 py-3 text-xs text-[#6a4c10]">
                <div>
                  {settings.notificationEmails.length === 0
                    ? "Email alerts are off because no notification email is attached yet."
                    : "FormSubmit relay can rate-limit server requests. Connect your free 60-second Google Apps Script Gmail webhook for unlimited reliable alerts."}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("settings")}
                  className="rounded-full bg-[#185b78] px-4 py-2 text-xs font-bold text-white"
                >
                  Set up free email alerts →
                </button>
              </div>
            )}

            {/* Search & Filter */}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 items-center gap-2 rounded-2xl border border-[#185b78]/15 bg-white px-4">
                <Search className="h-4 w-4 text-[#7b8d93]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Booking ID, name, email, phone, car, or location"
                  className="w-full py-3 text-sm outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", `All (${stats.total})`],
                    ["pending", `Pending (${stats.pending})`],
                    ["approved", `Approved (${stats.approved})`],
                    ["cancelled", `Cancelled (${stats.cancelled})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
                      filter === key
                        ? "bg-[#13292e] text-white"
                        : "border border-[#cfe0e6] bg-white text-[#53666d]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-[#185b78]/10 bg-white p-10 text-center text-sm text-[#68777b]">
                No bookings match this filter yet.
              </div>
            ) : (
              <div className="mt-6 overflow-hidden rounded-3xl border border-[#185b78]/15 bg-white shadow-[0_12px_34px_-22px_rgba(24,91,120,.45)]">
                {/* Desktop Horizontal Column Headers */}
                <div className="hidden border-b border-[#e5eef1] bg-[#f7fafb] px-5 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#60757c] lg:grid lg:grid-cols-[185px_190px_195px_minmax(0,1fr)_240px] lg:items-center lg:gap-4">
                  <div>Booking &amp; Status</div>
                  <div>Customer</div>
                  <div>Vehicle &amp; Service</div>
                  <div>Route &amp; Schedule</div>
                  <div className="text-right">Actions</div>
                </div>

                <div className="divide-y divide-[#e5eef1]">
                  {filteredBookings.map((booking) => {
                    const draft = getDraftFor(booking);
                    const isBusy = busyId === booking.id;
                    const lastLog = booking.emailLogs?.[0];
                    return (
                      <article key={booking.id} className="p-4 transition hover:bg-[#fafcfd] md:p-5">
                        {/* Main Horizontal Row */}
                        <div className="grid gap-4 lg:grid-cols-[185px_190px_195px_minmax(0,1fr)_240px] lg:items-center">
                          {/* Column 1: ID, PIN, Status */}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-sm font-bold text-[#13292e]">{booking.id}</span>
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  booking.status === "Confirmed"
                                    ? "bg-[#dff3e7] text-[#1f8a5b]"
                                    : booking.status === "Cancelled"
                                      ? "bg-[#fde8e8] text-[#b91c1c]"
                                      : booking.status === "Called"
                                        ? "bg-[#e3eff7] text-[#185b78]"
                                        : "bg-[#fbf4e4] text-[#8a6316]"
                                }`}
                              >
                                {bookingStatusLabel(booking.status)}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#b88424]">
                              <span className="font-mono">PIN: {booking.trackingCode}</span>
                              <span>·</span>
                              <span>{booking.source === "whatsapp" ? "WhatsApp" : "Website"}</span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#7b8d93]">
                              {new Date(booking.createdAt).toLocaleString()}
                            </div>
                          </div>

                          {/* Column 2: Customer */}
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-[#13292e]">{booking.fullName}</div>
                            <a
                              href={`tel:${booking.phone}`}
                              className="mt-0.5 block truncate text-xs font-semibold text-[#185b78] hover:underline"
                            >
                              {booking.phone}
                            </a>
                            <div className="mt-0.5 truncate text-xs text-[#68777b]">{booking.email}</div>
                          </div>

                          {/* Column 3: Vehicle & Service */}
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-[#13292e]">{booking.car}</div>
                            <div className="mt-0.5 truncate text-xs font-medium text-[#185b78]">{booking.service}</div>
                            <div className="mt-0.5 text-xs text-[#7b8d93]">
                              {booking.passengers} pax · {booking.luggage} bags
                              {booking.flight ? ` · ${booking.flight}` : ""}
                            </div>
                          </div>

                          {/* Column 4: Route & Schedule */}
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#13292e]">
                              <span className="text-[#185b78]">{booking.pickup}</span>
                              <span className="mx-1.5 text-[#b88424]">→</span>
                              <span>{booking.dropoff}</span>
                            </div>
                            <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#edf4f5] px-2.5 py-0.5 text-xs font-bold text-[#13292e]">
                              {booking.date} · {booking.time}
                            </div>
                            {booking.notes && (
                              <div className="mt-1 truncate text-xs text-[#53666d]" title={booking.notes}>
                                Note: {booking.notes}
                              </div>
                            )}
                          </div>

                          {/* Column 5: Actions */}
                          <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStatusUpdate(booking, "Confirmed")}
                              className="inline-flex items-center gap-1 rounded-full bg-[#1f8a5b] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#19724b] disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {booking.status === "Confirmed" ? "Save" : "Approve"}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStatusUpdate(booking, "Called")}
                              className="inline-flex items-center gap-1 rounded-full border border-[#185b78]/25 px-3 py-2 text-xs font-bold text-[#185b78] hover:border-[#185b78] disabled:opacity-50"
                            >
                              <Clock3 className="h-3.5 w-3.5" /> Called
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStatusUpdate(booking, "Rescheduled")}
                              className="inline-flex items-center gap-1 rounded-full border border-[#b88424]/40 bg-[#fbf4e4]/70 px-3 py-2 text-xs font-bold text-[#7a5a14] hover:border-[#b88424] disabled:opacity-50"
                            >
                              <CalendarClock className="h-3.5 w-3.5" /> Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => openEmailModal(booking)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#185b78]/25 px-3 py-2 text-xs font-bold text-[#185b78] hover:border-[#185b78]"
                            >
                              <Mail className="h-3.5 w-3.5" /> Email
                            </button>
                            <button
                              type="button"
                              onClick={() => setVoucherBooking(booking)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#d7b66a]/60 bg-[#13292e] px-3 py-2 text-xs font-bold text-[#d7b66a] hover:bg-[#1e3a42]"
                            >
                              <FileText className="h-3.5 w-3.5" /> Voucher
                            </button>
                            <a
                              href={`tel:${booking.phone}`}
                              aria-label={`Call ${booking.fullName}`}
                              className="inline-flex items-center gap-1 rounded-full bg-[#185b78] px-3 py-2 text-xs font-bold text-white"
                            >
                              <Phone className="h-3.5 w-3.5" /> Call
                            </a>
                            {booking.status !== "Cancelled" && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleStatusUpdate(booking, "Cancelled")}
                                aria-label="Cancel booking"
                                className="inline-flex items-center gap-1 rounded-full border border-amber-300 px-2.5 py-2 text-xs font-bold text-amber-800 disabled:opacity-50"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setDeleteTarget(booking)}
                              aria-label="Delete booking"
                              className="inline-flex items-center gap-1 rounded-full border border-red-200 px-2.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Secondary Horizontal Dispatch & Email Log Strip */}
                        <div className="mt-3 grid gap-2 rounded-2xl bg-[#f7f9fa] p-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-center">
                          <input
                            value={draft.chauffeurInfo}
                            onChange={(e) => setDraftField(booking.id, "chauffeurInfo", e.target.value, booking)}
                            placeholder="Chauffeur / Plate (visible on tracker)"
                            className="w-full rounded-xl border border-[#cfe0e6] bg-white px-3 py-1.5 text-xs text-[#13292e] outline-none focus:border-[#185b78]"
                          />
                          <input
                            value={draft.adminNote}
                            onChange={(e) => setDraftField(booking.id, "adminNote", e.target.value, booking)}
                            placeholder="Confirmation / Meet & greet note"
                            className="w-full rounded-xl border border-[#cfe0e6] bg-white px-3 py-1.5 text-xs text-[#13292e] outline-none focus:border-[#185b78]"
                          />
                          <div className="flex items-center gap-1.5 text-[11px] text-[#5c6f75]">
                            <MailCheck className="h-3.5 w-3.5 shrink-0 text-[#185b78]" />
                            <span className="truncate">
                              {lastLog
                                ? `Email ${lastLog.status} (${lastLog.provider})`
                                : "No email sent yet"}
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        ) : activeTab === "inquiries" ? (
          <div className="mt-6">
            {inquiries.length === 0 ? (
              <div className="rounded-2xl border border-[#185b78]/10 bg-white p-10 text-center text-sm text-[#68777b]">
                No customer inquiries yet. Questions from the Ask / Help widget and Contact page will appear here.
              </div>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-[#185b78]/15 bg-white shadow-[0_12px_34px_-22px_rgba(24,91,120,.45)]">
                <div className="divide-y divide-[#e5eef1]">
                  {inquiries.map((inq) => (
                    <article key={inq.id} className="grid gap-4 p-5 lg:grid-cols-[200px_minmax(0,1fr)_auto] lg:items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#13292e]">{inq.id}</span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              inq.status === "Replied" ? "bg-[#dff3e7] text-[#1f8a5b]" : "bg-[#fbf4e4] text-[#8a6316]"
                            }`}
                          >
                            {inq.status}
                          </span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-[#13292e]">{inq.name}</div>
                        <div className="text-xs font-medium text-[#185b78]">{inq.email}</div>
                        <div className="mt-0.5 text-[11px] text-[#7b8d93]">{new Date(inq.createdAt).toLocaleString()}</div>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm text-[#13292e]">{inq.message}</p>
                        {inq.replyText && (
                          <p className="mt-1.5 rounded-xl bg-[#f4f7f8] px-3 py-2 text-xs text-[#53666d]">
                            <strong>Your reply:</strong> {inq.replyText}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 lg:justify-end">
                        <button
                          type="button"
                          onClick={() => openReplyModal(inq)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#185b78] px-4 py-2 text-xs font-bold text-white"
                        >
                          <Mail className="h-3.5 w-3.5" /> Reply via Email
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteInquiry(inq.id)}
                          className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Unlimited Emails & Security Tab */
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {/* Unlimited Email Recipients */}
            <form
              onSubmit={handleSaveSettings}
              className="rounded-3xl border border-[#185b78]/15 bg-white p-6 shadow-sm"
            >
              <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#b88424]">
                Unlimited Free Notifications
              </div>
              <h2 className="mt-1 text-2xl font-bold text-[#13292e]">Attach Unlimited Notification Emails</h2>
              <p className="mt-2 text-sm text-[#53666d]">
                Attach as many dispatcher, manager, and owner email addresses as you need. Every address attached here receives booking notifications automatically at zero cost.
              </p>

              <div className="mt-5 flex gap-2">
                <input
                  value={newEmailInput}
                  onChange={(e) => setNewEmailInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addNotificationEmails();
                    }
                  }}
                  placeholder="Add email(s), comma-separated..."
                  className="flex-1 rounded-xl border border-[#cfe0e6] px-4 py-2.5 text-sm outline-none focus:border-[#185b78]"
                />
                <button
                  type="button"
                  onClick={addNotificationEmails}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#185b78] px-4 py-2.5 text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" /> Attach
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {settings.notificationEmails.length === 0 ? (
                  <p className="text-xs text-[#7b8d93]">No notification emails attached yet.</p>
                ) : (
                  settings.notificationEmails.map((email) => (
                    <span
                      key={email}
                      className="inline-flex items-center gap-2 rounded-full border border-[#185b78]/20 bg-[#edf4f5] px-3 py-1.5 text-xs font-semibold text-[#13292e]"
                    >
                      {email}
                      <button
                        type="button"
                        aria-label={`Remove ${email}`}
                        onClick={() => removeNotificationEmail(email)}
                        className="text-[#53666d] hover:text-red-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))
                )}
              </div>

              <div className="mt-6 space-y-3 border-t border-[#e5eef1] pt-5 text-sm">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.notifyOnNewBooking}
                    onChange={(e) => setSettings((p) => ({ ...p, notifyOnNewBooking: e.target.checked }))}
                    className="h-4 w-4 accent-[#185b78]"
                  />
                  <span>Email all attached recipients on new customer booking</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.notifyCustomerOnApproval}
                    onChange={(e) => setSettings((p) => ({ ...p, notifyCustomerOnApproval: e.target.checked }))}
                    className="h-4 w-4 accent-[#185b78]"
                  />
                  <span>Automatically email customer when admin approves booking</span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.notifyAdminsOnApproval}
                    onChange={(e) => setSettings((p) => ({ ...p, notifyAdminsOnApproval: e.target.checked }))}
                    className="h-4 w-4 accent-[#185b78]"
                  />
                  <span>Notify attached team emails when booking is approved</span>
                </label>
              </div>

              <div className="mt-6 border-t border-[#e5eef1] pt-5">
                <label className="block">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#53666d]">
                    Free Google Apps Script Email Webhook URL (Recommended)
                  </span>
                  <input
                    value={webhookInput}
                    onChange={(e) => {
                      setWebhookInput(e.target.value);
                      setClearWebhook(false);
                    }}
                    placeholder={
                      settings.hasEmailWebhookUrl
                        ? settings.emailWebhookUrlMasked
                        : "https://script.google.com/macros/s/.../exec"
                    }
                    className="mt-2 w-full rounded-xl border border-[#cfe0e6] px-4 py-2.5 text-sm outline-none focus:border-[#185b78]"
                  />
                </label>
                {settings.hasEmailWebhookUrl && !settings.envEmailWebhookConfigured && (
                  <label className="mt-2 inline-flex items-center gap-2 text-xs text-red-600">
                    <input
                      type="checkbox"
                      checked={clearWebhook}
                      onChange={(e) => setClearWebhook(e.target.checked)}
                    />
                    Clear saved webhook URL on save
                  </label>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="rounded-full bg-[#185b78] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white disabled:opacity-60"
                >
                  {savingSettings ? "Saving…" : "Save Email Settings"}
                </button>
                <button
                  type="button"
                  disabled={testingEmail}
                  onClick={() => void handleSendTestEmail()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#1f8a5b] px-5 py-3 text-xs font-bold text-[#1f8a5b] disabled:opacity-60"
                >
                  <Send className="h-3.5 w-3.5" /> {testingEmail ? "Sending…" : "Send Test Email"}
                </button>
              </div>
            </form>

            {/* Free Unlimited Email Guide & Security */}
            <div className="space-y-6">
              <div className="rounded-3xl border border-[#185b78]/15 bg-white p-6 shadow-sm">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#b88424]">
                  $0/Month Unlimited Email Relay
                </div>
                <h3 className="mt-1 text-xl font-bold text-[#13292e]">
                  Free Gmail / Google Apps Script Setup (60 seconds)
                </h3>
                <p className="mt-2 text-sm text-[#53666d]">
                  FormSubmit.co may rate-limit server IPs or ask for inbox activation. To send unlimited notifications through your own Gmail for <strong>$0/month</strong> (to both your team and customers):
                </p>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-5 text-[#35525a]">
                  <li>Open <strong>script.google.com</strong> → click <strong>New project</strong> and paste the script below.</li>
                  <li>Click <strong>Deploy → New deployment</strong> → type <strong>Web app</strong>.</li>
                  <li>Set <strong>Execute as: Me</strong> and <strong>Who has access: Anyone</strong> → click <strong>Deploy</strong> and authorize Gmail.</li>
                  <li>Copy the <strong>Web app URL</strong> (ends with <span className="font-mono">/exec</span>), paste it on the left, click <strong>Save Email Settings</strong>, then <strong>Send Test Email</strong>.</li>
                </ol>
                <div className="mt-4 rounded-2xl bg-[#13292e] p-4 text-xs text-[#e3eff2]">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[#d7b66a]">Code.gs</span>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(appsScriptTemplate);
                        toast.success("Apps Script copied");
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
                    >
                      <Copy className="h-3 w-3" /> Copy Script
                    </button>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono leading-5">
                    {appsScriptTemplate}
                  </pre>
                </div>
              </div>

              <div className="rounded-3xl border border-[#185b78]/15 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#1f8a5b]">
                  <KeyRound className="h-4 w-4" /> Portal Security &amp; Cloud Database
                </div>
                <p className="mt-2 text-sm text-[#53666d]">
                  Authentication source:{" "}
                  <strong>
                    {authSource === "env"
                      ? "Environment Secret (ADMIN_PASSWORD)"
                      : "Database PBKDF2-SHA256 Hash"}
                  </strong>
                </p>

                {authSource === "database" && (
                  <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
                    <input
                      type="password"
                      value={currentPw}
                      onChange={(e) => setCurrentPw(e.target.value)}
                      placeholder="Current admin password"
                      required
                      className="w-full rounded-xl border border-[#cfe0e6] px-4 py-2.5 text-sm outline-none focus:border-[#185b78]"
                    />
                    <input
                      type="password"
                      value={nextPw}
                      onChange={(e) => setNextPw(e.target.value)}
                      placeholder="New password (min 8 characters)"
                      required
                      className="w-full rounded-xl border border-[#cfe0e6] px-4 py-2.5 text-sm outline-none focus:border-[#185b78]"
                    />
                    <button
                      type="submit"
                      disabled={changingPw}
                      className="rounded-full bg-[#13292e] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      {changingPw ? "Updating…" : "Update Admin Password"}
                    </button>
                  </form>
                )}

                <div className="mt-4 rounded-2xl bg-[#f4f7f8] p-4 text-xs leading-5 text-[#53666d]">
                  <strong>Free Cloud Database Support:</strong> Connect{" "}
                  <span className="font-mono">TURSO_DATABASE_URL</span> +{" "}
                  <span className="font-mono">TURSO_AUTH_TOKEN</span> (free 5GB SQLite edge DB) or{" "}
                  <span className="font-mono">UPSTASH_REDIS_REST_URL</span> +{" "}
                  <span className="font-mono">UPSTASH_REDIS_REST_TOKEN</span> in your hosting Secrets for instant global cloud persistence.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reply to Inquiry Modal */}
      {replyInquiry && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#13292e]/55 px-4 backdrop-blur-sm">
          <form onSubmit={handleSendInquiryReply} role="dialog" aria-modal="true" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#b88424]">{replyInquiry.id}</div>
                <h3 className="mt-1 text-xl font-bold text-[#13292e]">Reply to {replyInquiry.name}</h3>
                <p className="text-xs text-[#185b78]">{replyInquiry.email}</p>
              </div>
              <button type="button" onClick={() => setReplyInquiry(null)} aria-label="Close" className="p-1 text-[#7b8d93] hover:text-[#13292e]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3 rounded-xl bg-[#f4f7f8] p-3 text-xs text-[#53666d]">
              <strong>Question:</strong> {replyInquiry.message}
            </div>
            <label className="mt-4 block">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#53666d]">Subject</span>
              <input value={replySubject} onChange={(e) => setReplySubject(e.target.value)} required className="mt-1.5 w-full rounded-xl border border-[#cfe0e6] px-3 py-2.5 text-sm outline-none focus:border-[#185b78]" />
            </label>
            <label className="mt-4 block">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#53666d]">Your Reply</span>
              <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)} required rows={4} placeholder="Write your answer..." className="mt-1.5 w-full rounded-xl border border-[#cfe0e6] px-3 py-2.5 text-sm outline-none focus:border-[#185b78]" />
            </label>
            <button type="submit" disabled={sendingReply} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#185b78] px-5 py-3 text-xs font-bold text-white disabled:opacity-60">
              <Send className="h-3.5 w-3.5" /> {sendingReply ? "Sending…" : "Send Reply Email"}
            </button>
          </form>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#13292e]/55 px-5 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-[#13292e]">Delete booking {deleteTarget.id}?</h3>
            <p className="mt-2 text-sm text-[#53666d]">
              This will permanently remove <strong>{deleteTarget.fullName}</strong>&apos;s booking from the database. This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-full border border-[#cfe0e6] px-4 py-2.5 text-xs font-bold text-[#13292e]"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget.id}
                onClick={() => void confirmDeleteBooking()}
                className="flex-1 rounded-full bg-red-600 px-4 py-2.5 text-xs font-bold text-white"
              >
                {busyId === deleteTarget.id ? "Deleting…" : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send Booking via Email Modal */}
      {emailModalBooking && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#13292e]/55 px-4 backdrop-blur-sm">
          <form
            onSubmit={handleSendBookingEmail}
            role="dialog"
            aria-modal="true"
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#b88424]">
                  {emailModalBooking.id}
                </div>
                <h3 className="mt-1 text-xl font-bold text-[#13292e]">Send Booking via Email</h3>
              </div>
              <button
                type="button"
                onClick={() => setEmailModalBooking(null)}
                aria-label="Close"
                className="rounded-full p-1 text-[#7b8d93] hover:text-[#13292e]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#53666d]">Recipients</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {emailRecipients.map((r) => (
                  <span
                    key={r}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#edf4f5] px-3 py-1 text-xs font-semibold text-[#13292e]"
                  >
                    {r}
                    <button
                      type="button"
                      onClick={() => setEmailRecipients((prev) => prev.filter((item) => item !== r))}
                      className="text-[#53666d] hover:text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  value={customRecipientInput}
                  onChange={(e) => setCustomRecipientInput(e.target.value)}
                  placeholder="Add extra recipient email(s)"
                  className="flex-1 rounded-xl border border-[#cfe0e6] px-3 py-2 text-xs outline-none focus:border-[#185b78]"
                />
                <button
                  type="button"
                  onClick={addCustomRecipientToModal}
                  className="rounded-xl border border-[#185b78]/25 px-3 py-2 text-xs font-bold text-[#185b78]"
                >
                  Add
                </button>
              </div>
            </div>

            <label className="mt-4 block">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#53666d]">Subject</span>
              <input
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-[#cfe0e6] px-3 py-2.5 text-sm outline-none focus:border-[#185b78]"
              />
            </label>

            <label className="mt-4 block">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#53666d]">Message</span>
              <textarea
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                rows={4}
                className="mt-1.5 w-full rounded-xl border border-[#cfe0e6] px-3 py-2.5 text-sm outline-none focus:border-[#185b78]"
              />
            </label>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={sendingEmail || emailRecipients.length === 0}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#185b78] px-5 py-3 text-xs font-bold text-white disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" /> {sendingEmail ? "Sending…" : "Send Instant Email"}
              </button>
              <a
                href={buildMailtoHref(emailModalBooking)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#185b78]/25 px-4 py-3 text-xs font-bold text-[#185b78]"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open Email App
              </a>
            </div>
          </form>
        </div>
      )}

      {/* Booking Voucher Modal */}
      {voucherBooking && (
        <BookingVoucher
          booking={voucherBooking}
          onClose={() => setVoucherBooking(null)}
        />
      )}
    </section>
  );
}
