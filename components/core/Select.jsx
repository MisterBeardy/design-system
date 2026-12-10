import { cx } from "./cx.js";
import { Icon } from "./Icon.jsx";

// A native <select>: the platform's own picker (a wheel on iOS, a sheet on
// Android, a menu on desktop), keyboard and form behaviour for free. Only the
// closed control is restyled, by core.css: .ds-select-wrap holds the select
// and the chevron drawn over its end.
export function Select({ options, value, onChange, disabled = false, bare = false, placeholder, className, ...props }) {
  const opts = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const empty = value == null || value === "";
  return (
    <span className="ds-select-wrap" data-bare={bare ? "true" : undefined}>
      <select
        {...props}
        value={value ?? ""}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        className={cx("ds-input", "ds-select", className)}
        data-bare={bare ? "true" : undefined}
        // Showing the placeholder, not a choice: read it as one.
        data-empty={empty && placeholder != null ? "true" : undefined}
      >
        {placeholder != null && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {opts.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon name={bare ? "chevron-right" : "chevron-down"} size={bare ? 14 : 16} className="ds-select-chevron" />
    </span>
  );
}
