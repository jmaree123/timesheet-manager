import React from 'react';
import { Plus } from 'lucide-react';
import type { Project } from '../../data/types';
import { PHASE_CONFIG } from '../../data/constants';

interface SuggestedProjectRowProps {
  project: Project;
  onAdd: (projectId: string) => void;
}

const SuggestedProjectRowInner: React.FC<SuggestedProjectRowProps> = ({
  project,
  onAdd,
}) => {
  const phaseConfig = PHASE_CONFIG[project.phase];

  return (
    <div className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-gray-50 transition-colors">
      <div className="w-52 shrink-0 opacity-60">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-text-secondary italic">
            {project.projectCode}
          </span>
          <span
            className="shrink-0 inline-flex items-center px-1.5 py-0 rounded-full text-[10px] font-medium"
            style={{
              color: phaseConfig.colour,
              backgroundColor: phaseConfig.bgColour,
            }}
          >
            {phaseConfig.label}
          </span>
        </div>
        <p className="text-sm text-text-muted italic truncate leading-tight" title={project.projectName}>
          {project.projectName}
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <button
          type="button"
          onClick={() => onAdd(project.id)}
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-coral
            border border-coral/30 rounded-md hover:bg-coral/5 transition-colors cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          Add
        </button>
      </div>
    </div>
  );
};

export const SuggestedProjectRow = React.memo(SuggestedProjectRowInner);
