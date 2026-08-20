interface DisableMfaModalProps {
  isOpen: boolean;
  onClose: () => void;
  confirmPassword: string;
  setConfirmPassword: (val: string) => void;
  handleDisableMfa: (e: React.FormEvent) => void;
  isDisabling: boolean;
}

export default function DisableMfaModal({
  isOpen,
  onClose,
  confirmPassword,
  setConfirmPassword,
  handleDisableMfa,
  isDisabling,
}: DisableMfaModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-card border border-border/80 max-w-md w-full rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="text-center space-y-1">
          <h3 className="text-base font-bold text-destructive tracking-tight">
            Disable Two-Factor Authentication?
          </h3>
          <p className="text-xs text-muted-foreground">
            This action revokes your TOTP secret key and all backup codes. Enter
            your password to confirm.
          </p>
        </div>

        <form onSubmit={handleDisableMfa} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground/90 block">
              Confirm Password
            </label>
            <input
              type="password"
              required
              placeholder="Enter your account password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 bg-background border border-border/80 rounded-lg text-xs outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 bg-secondary text-secondary-foreground font-semibold text-xs rounded-lg hover:bg-secondary/80 transition-all border border-border/50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isDisabling || !confirmPassword}
              className="flex-1 py-2 bg-destructive text-destructive-foreground font-semibold text-xs rounded-lg hover:opacity-90 disabled:opacity-50 transition-all shadow-xs"
            >
              {isDisabling ? "Processing..." : "Disable MFA"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
