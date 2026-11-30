import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';

/** Confirmation du « ? » : ce qu'il va faire (objet Indice, attaque moins forte…). */
export function UnknownConfirm(p: {
  readonly message: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}) {
  return (
    <ConfirmDialog
      title="Besoin d’aide ?"
      message={p.message}
      confirm="Oui, aide-moi"
      cancel="Je cherche encore"
      mood="ok"
      positive
      onConfirm={p.onConfirm}
      onCancel={p.onCancel}
    />
  );
}
