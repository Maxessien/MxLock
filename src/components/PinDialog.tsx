import { useState, type FormEvent } from "react";
import { ArrowIcon, LockIcon } from "./icons/Icons";

type PinDialogProps = {
  configured: boolean;
  saving: boolean;
  onClose: () => void;
  onSave: (pin: string) => Promise<boolean>;
};

export function PinDialog({
  configured,
  saving,
  onClose,
  onSave,
}: PinDialogProps) {
  const [pin, setPin] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{4,8}$/.test(pin)) {
      setError("Your PIN must be 4–8 digits.");
      return;
    }
    if (pin !== confirmation) {
      setError("Those PINs don't match. Try again.");
      return;
    }

    setError("");
    if (await onSave(pin)) {
      onClose();
    } else {
      setError("Couldn't save your PIN. Please try again.");
    }
  }

  return (
    <div
      className="dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        className="pin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pin-dialog-title"
        onSubmit={(event) => void submit(event)}
      >
        <button type="button" className="dialog-close" aria-label="Close" onClick={onClose}>×</button>
        <span className="dialog-lock-icon"><LockIcon /></span>
        <div className="eyebrow">YOUR PRIVATE KEY</div>
        <h2 id="pin-dialog-title">{configured ? "Change your PIN" : "Create your unlock PIN"}</h2>
        <p>Use 4–8 digits. You'll enter this PIN to open your protected apps.</p>
        <label className="pin-field">
          New PIN
          <input
            autoFocus
            type="password"
            inputMode="numeric"
            pattern="[0-9]{4,8}"
            minLength={4}
            maxLength={8}
            value={pin}
            onChange={(event) => setPin(event.currentTarget.value.replace(/\D/g, "").slice(0, 8))}
            required
          />
        </label>
        <label className="pin-field">
          Confirm PIN
          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]{4,8}"
            minLength={4}
            maxLength={8}
            value={confirmation}
            onChange={(event) => setConfirmation(event.currentTarget.value.replace(/\D/g, "").slice(0, 8))}
            required
          />
        </label>
        {error && <p className="pin-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? "Saving..." : "Save PIN"} <ArrowIcon />
          </button>
        </div>
      </form>
    </div>
  );
}
