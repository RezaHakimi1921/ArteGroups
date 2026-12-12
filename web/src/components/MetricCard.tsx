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
      <dl className="metric-meta">
        <div>
          <dt>منبع</dt>
          <dd>{slot.source}</dd>
        </div>
        <div>
          <dt>فرمول</dt>
          <dd>{slot.formula ?? "—"}</dd>
        </div>
        <div>
          <dt>صورت / مخرج</dt>
          <dd>
            {slot.numerator ?? "—"} / {slot.denominator ?? "—"}
          </dd>
        </div>
        <div>
          <dt>واحد / دانه</dt>
          <dd>
            {slot.unit} · {slot.grain}
          </dd>
        </div>
        <div>
          <dt>بازه / منطقه زمانی</dt>
          <dd>
            {slot.time_window ?? "نامشخص"} · {slot.timezone}
          </dd>
        </div>
        <div>
          <dt>آخرین داده</dt>
          <dd>{slot.last_data_at ?? "ناموجود"}</dd>
        </div>
      </dl>
    </article>
  );
}
