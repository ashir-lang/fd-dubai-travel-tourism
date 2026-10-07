import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Review = { id: string; name: string; rating: number; comment: string; created_at: string };

function Stars({ value, onChange, size = "h-5 w-5" }: { value: number; onChange?: (n: number) => void; size?: string }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} aria-label={`${n} stars`} className={onChange ? "transition-transform hover:scale-110" : "cursor-default"}>
          <Star className={`${size} ${n <= value ? "fill-gold text-gold" : "text-muted-foreground/40"}`} />
        </button>
      ))}
    </div>
  );
}

export function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const load = async () => {
    const { data } = await supabase.from("reviews").select("*").order("created_at", { ascending: false }).limit(30);
    if (data) setReviews(data as Review[]);
  };
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || comment.trim().length < 5) { setError("Please add your name and a short review."); return; }
    setStatus("sending"); setError("");
    const { error } = await supabase.from("reviews").insert({ name: name.trim().slice(0, 60), rating, comment: comment.trim().slice(0, 800) });
    if (error) { setStatus("error"); setError("Could not send your review. Please try again."); return; }
    setStatus("done"); setName(""); setComment(""); setRating(5); load();
  };

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <section id="reviews" className="mx-auto max-w-7xl px-6 py-24">
      <div className="eyebrow">Guest Reviews</div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <h2 className="text-5xl md:text-6xl">What our guests say</h2>
        {reviews.length > 0 && (
          <div className="flex items-center gap-3">
            <Stars value={Math.round(avg)} />
            <span className="font-display text-2xl text-gold">{avg.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">({reviews.length} reviews)</span>
          </div>
        )}
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-6 md:grid-cols-2">
          {reviews.length === 0 && <p className="text-muted-foreground">Be the first to share your experience.</p>}
          {reviews.map((r) => (
            <article key={r.id} className="border bg-card p-6 transition-all hover:border-gold hover:shadow-gold">
              <Stars value={r.rating} size="h-4 w-4" />
              <p className="mt-4 text-sm leading-relaxed">“{r.comment}”</p>
              <div className="mt-5 flex items-center justify-between border-t pt-4 text-xs">
                <span className="font-semibold uppercase tracking-[0.2em]">{r.name}</span>
                <span className="text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
            </article>
          ))}
        </div>

        <form onSubmit={submit} className="h-fit border bg-card p-8 shadow-sm">
          <div className="eyebrow">Write a review</div>
          <div className="mt-5"><Stars value={rating} onChange={setRating} size="h-7 w-7" /></div>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Your name" className="mt-5 w-full border bg-background px-4 py-3 text-sm outline-none focus:border-gold" />
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={800} rows={5} placeholder="Tell us about your trip…" className="mt-4 w-full border bg-background px-4 py-3 text-sm outline-none focus:border-gold" />
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
          {status === "done" && <p className="mt-3 text-sm text-gold">Thank you! Your review is live.</p>}
          <button disabled={status === "sending"} className="mt-5 w-full rounded-full bg-gold-gradient px-5 py-3 text-xs uppercase tracking-[0.3em] text-primary-foreground shadow-gold disabled:opacity-60">
            {status === "sending" ? "Sending…" : "Submit review"}
          </button>
        </form>
      </div>
    </section>
  );
}
