import { Check } from "lucide-react";
import { DESIGNS, type DesignVariant } from "../services/designs";
import { Envelope } from "./Envelope";

interface Props {
  value: DesignVariant | null;
  error: string | null;
  onChange: (design: DesignVariant) => void;
}

export function DesignPicker({ value, error, onChange }: Props) {
  return (
    <fieldset className="min-w-0" aria-describedby={error ? "design-error" : undefined}>
      <legend className="field-label">Elige el diseño de tu carta</legend>
      <div className="designs" data-invalid={!!error || undefined}>
        {DESIGNS.map((design) => (
          <label key={design.id} className="design">
            <input
              type="radio"
              name="design_variant"
              value={design.id}
              checked={value === design.id}
              onChange={() => onChange(design.id)}
              required
            />
            <span className="design__art">
              <Envelope design={design.id} open />
            </span>
            <span className="design__name">{design.name}</span>
            <span className="design__detail">{design.detail}</span>
            <span className="design__check" aria-hidden="true">
              <Check size={18} strokeWidth={3} />
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id="design-error" className="field-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
