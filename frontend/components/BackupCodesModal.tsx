import { Check, Copy, Download } from "lucide-react";

interface BackupCodesModalProps {
  isOpen: boolean;
  onClose: () => void;
  newBackupCodes: string[];
  copiedIndex: number | null;
  copyToClipboard: (code: string, index: number) => void;
  downloadBackupCodes: () => void;
}

export default function BackupCodesModal({
  isOpen,
  onClose,
  newBackupCodes,
  copiedIndex,
  copyToClipboard,
  downloadBackupCodes,
}: BackupCodesModalProps) {
  if (!isOpen) return null;

  const handleCopyAll = () => {
    navigator.clipboard.writeText(newBackupCodes.join("\n"));
    alert("All codes copied to clipboard!");
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-card border border-border/80 max-w-md w-full rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="text-center space-y-1">
          <h3 className="text-base font-bold tracking-tight">
            New Backup Codes Generated
          </h3>
          <p className="text-xs text-muted-foreground">
            Previous codes are revoked. Store these 6 new codes in a secure
            location.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-3 bg-muted/60 rounded-xl font-mono text-xs">
          {newBackupCodes.map((code, idx) => (
            <button
              type="button"
              key={idx}
              onClick={() => copyToClipboard(code, idx)}
              className="p-2 bg-background/80 border border-border/60 rounded-lg text-center hover:border-primary/50 transition-colors flex items-center justify-center gap-1.5 group cursor-pointer"
            >
              <span>{code}</span>
              {copiedIndex === idx ? (
                <Check size={12} className="text-emerald-500" />
              ) : (
                <Copy
                  size={12}
                  className="text-muted-foreground group-hover:text-foreground transition-colors"
                />
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={downloadBackupCodes}
            className="flex-1 py-2 bg-secondary text-secondary-foreground font-semibold text-xs rounded-lg hover:bg-secondary/80 transition-all flex items-center justify-center gap-1.5 border border-border/50"
          >
            <Download size={14} /> Download TXT
          </button>

          <button
            type="button"
            onClick={handleCopyAll}
            className="flex-1 py-2 bg-secondary text-secondary-foreground font-semibold text-xs rounded-lg hover:bg-secondary/80 transition-all flex items-center justify-center gap-1.5 border border-border/50"
          >
            <Copy size={14} /> Copy All
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2 bg-primary text-primary-foreground font-semibold text-xs rounded-lg hover:bg-primary/90 transition-all shadow-xs"
        >
          I Have Saved These Codes
        </button>
      </div>
    </div>
  );
}
