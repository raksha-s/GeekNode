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
        <div className="flex flex-col gap-[var(--space-3)]">
          <p className="text-[var(--text-sm)] text-[var(--site-fg)]">
            Delete <strong className="font-medium">{projectName}</strong>?
          </p>
          <p className="text-[var(--text-sm)] font-medium text-[var(--node-color-dropoff)]">
            Once deleted, this project cannot be revived.
          </p>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <div className="flex justify-end gap-[var(--space-2)]">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" onClick={onConfirm}>
            Delete project
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
});
