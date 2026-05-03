import { memo } from "react";
import { Modal } from "@geeklego/ui";
import { Button } from "@/components/atoms/Button/Button";

export interface DeleteConfirmationModalProps {
  isOpen: boolean;
  projectName: string;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmationModal = memo(function DeleteConfirmationModal({
  isOpen,
  projectName,
  onClose,
  onConfirm,
}: DeleteConfirmationModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" title="Delete project">
      <Modal.Body>
        <p className="text-[var(--text-sm)] text-[var(--site-fg)]">
          Move <strong className="font-medium">{projectName}</strong> to trash? You can restore it
          from the Trash view later.
        </p>
      </Modal.Body>
      <Modal.Footer>
        <div className="flex justify-end gap-[var(--space-2)]">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" onClick={onConfirm}>
            Move to trash
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
});
