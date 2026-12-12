import { formatJalaliDateTime } from "@/lib/jalali";
import {
  displayMetricValue,
  metricStateLabel,
} from "@/lib/metric-slots";
import type { MetricSlot } from "@/lib/types";

export function MetricCard({ slot }: { slot: MetricSlot }) {
  const stateClass =
    slot.state === "available"
      ? "pill--ok"
      : slot.state === "not_supported"
        ? "pill--muted"
        : "pill--unknown";

  return (
    <article className="metric-card" data-state={slot.state}>
      <header className="metric-card__head">
        <h3>{slot.display_name}</h3>
        <span className={`pill ${stateClass}`}>{metricStateLabel(slot.state)}</span>
      </header>
      <p className="metric-card__value">{displayMetricValue(slot)}</p>
      <p className="metric-card__question">{slot.decision_question}</p>
      <p className="metric-card__meta muted">
        {slot.time_window ? `${slot.time_window} · ` : null}
        به‌روز: {formatJalaliDateTime(slot.last_data_at)}
      </p>
    </article>
  );
}
