import React, { useState } from 'react';
import { Trash2, LayoutTemplate } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type { UserTemplate, Project } from '../../data/types';

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'apply' | 'save';
  templates: UserTemplate[];
  projects: Project[];
  currentProjectIds: string[];
  onApplyTemplate: (template: UserTemplate) => void;
  onSaveTemplate: (name: string, projectIds: string[]) => void;
  onDeleteTemplate: (id: string) => void;
}

export const TemplateModal: React.FC<TemplateModalProps> = ({
  isOpen,
  onClose,
  mode,
  templates,
  projects,
  currentProjectIds,
  onApplyTemplate,
  onSaveTemplate,
  onDeleteTemplate,
}) => {
  const [activeTab, setActiveTab] = useState<'apply' | 'save'>(mode);
  const [templateName, setTemplateName] = useState('');

  const projectMap = new Map(projects.map((p) => [p.id, p]));

  const handleSave = () => {
    if (templateName.trim() && currentProjectIds.length > 0) {
      onSaveTemplate(templateName.trim(), currentProjectIds);
      setTemplateName('');
      onClose();
    }
  };

  const handleApply = (template: UserTemplate) => {
    onApplyTemplate(template);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Templates"
      size="md"
    >
      {/* Tabs */}
      <div className="flex border-b border-border mb-4">
        <button
          type="button"
          onClick={() => setActiveTab('apply')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'apply'
              ? 'border-coral text-coral'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          Apply Template
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('save')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === 'save'
              ? 'border-coral text-coral'
              : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          Save Current
        </button>
      </div>

      {activeTab === 'apply' && (
        <div className="space-y-2">
          {templates.length === 0 ? (
            <div className="flex flex-col items-center py-8 text-center">
              <LayoutTemplate className="w-8 h-8 text-text-muted mb-2" />
              <p className="text-sm text-text-muted">No templates saved yet.</p>
              <p className="text-xs text-text-muted mt-1">
                Save your current week structure as a template to reuse later.
              </p>
            </div>
          ) : (
            templates.map((template) => (
              <div
                key={template.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-gray-50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text-primary">{template.name}</p>
                  <p className="text-xs text-text-muted truncate">
                    {template.projectIds
                      .map((id) => projectMap.get(id)?.projectCode ?? id)
                      .join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-1 ml-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleApply(template)}
                  >
                    Apply
                  </Button>
                  <button
                    type="button"
                    onClick={() => onDeleteTemplate(template.id)}
                    className="p-1.5 rounded text-text-muted hover:text-danger hover:bg-danger-light transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'save' && (
        <div className="space-y-4">
          {currentProjectIds.length === 0 ? (
            <p className="text-sm text-text-muted text-center py-4">
              Add projects to your current week before saving a template.
            </p>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Template Name
                </label>
                <input
                  type="text"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="e.g., Standard Week"
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg
                    focus:outline-none focus:border-coral focus:ring-1 focus:ring-coral/30"
                />
              </div>
              <div>
                <p className="text-xs text-text-secondary mb-2">
                  Projects to include ({currentProjectIds.length}):
                </p>
                <div className="flex flex-wrap gap-1">
                  {currentProjectIds.map((id) => {
                    const p = projectMap.get(id);
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-gray-100 text-text-secondary"
                      >
                        {p?.projectCode ?? id}
                      </span>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  onClick={handleSave}
                  disabled={!templateName.trim()}
                >
                  Save Template
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </Modal>
  );
};
