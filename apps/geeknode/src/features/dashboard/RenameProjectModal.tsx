import { memo, useEffect, useState, useCallback } from "react";
import { Modal } from "@geeklego/ui";
import { Button } from "@/components/atoms/Button/Button";
import { Input } from "@/components/atoms/Input/Input";
import { Label } from "@/components/atoms/Label/Label";

export interface RenameProjectModalProps {
  isOpen: boolean;
  initialName: string;
  onClose: () => void;
  onSubmit: (name: string) => void;
}

export const RenameProjectModal = memo(function RenameProjectModal({
  isOpen,
  initialName,
  onClose,
  onSubmit,
}: RenameProjectModalProps) {
  const [value, setValue] = useState(initialName);

  useEffect(() => {
    if (isOpen) setValue(initialName);
  }, [isOpen, initialName]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = value.trim();
      if (!trimmed) return;
      onSubmit(trimmed);
    },
    [value, onSubmit]
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" title="Rename project">
      <form onSubmit={handleSubmit}>
        <Modal.Body>
          <div className="flex flex-col gap-[var(--space-2)]">
            <Label htmlFor="rename-project-name">Project name</Label>
            <Input
              id="rename-project-name"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoFocus
              placeholder="Project name"
            />
          </div>
        </Modal.Body>
        <Modal.Footer>
          <div className="flex justify-end gap-[var(--space-2)]">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!value.trim()}>
              Save
            </Button>
          </div>
        </Modal.Footer>
      </form>
    </Modal>
  );
});
