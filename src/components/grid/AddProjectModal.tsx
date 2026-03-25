import React, { useState, useMemo } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { SearchableDropdown } from '../ui/SearchableDropdown';
import type { Project } from '../../data/types';

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProjects: Project[];
  existingProjectIds: Set<string>;
  recentProjectIds: string[];
  onAddProject: (projectId: string) => void;
}

export const AddProjectModal: React.FC<AddProjectModalProps> = ({
  isOpen,
  onClose,
  activeProjects,
  existingProjectIds,
  recentProjectIds,
  onAddProject,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState('');

  const options = useMemo(() => {
    const available = activeProjects.filter((p) => !existingProjectIds.has(p.id));

    // Sort: recent first, then alphabetical
    const recentSet = new Set(recentProjectIds);
    const sorted = [...available].sort((a, b) => {
      const aRecent = recentSet.has(a.id);
      const bRecent = recentSet.has(b.id);
      if (aRecent && !bRecent) return -1;
      if (!aRecent && bRecent) return 1;
      return a.projectName.localeCompare(b.projectName);
    });

    return sorted.map((p) => ({
      value: p.id,
      label: `${p.projectCode} — ${p.projectName}`,
    }));
  }, [activeProjects, existingProjectIds, recentProjectIds]);

  const handleAdd = () => {
    if (selectedProjectId) {
      onAddProject(selectedProjectId);
      setSelectedProjectId('');
      onClose();
    }
  };

  const handleClose = () => {
    setSelectedProjectId('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add Project"
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAdd} disabled={!selectedProjectId}>
            Add to Week
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-text-secondary">
          Select a project to add to your timesheet for this week.
        </p>
        <SearchableDropdown
          options={options}
          value={selectedProjectId}
          onChange={setSelectedProjectId}
          placeholder="Search projects..."
        />
        {options.length === 0 && (
          <p className="text-sm text-text-muted text-center py-4">
            All active projects have already been added to this week.
          </p>
        )}
      </div>
    </Modal>
  );
};
