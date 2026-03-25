import React from 'react';
import { Star } from 'lucide-react';
import type { Project } from '../../data/types';
import { PHASE_CONFIG } from '../../data/constants';

interface ProjectRowLabelProps {
  project: Project;
  isFavourite: boolean;
  onToggleFavourite: () => void;
  disabled?: boolean;
}

const ProjectRowLabelInner: React.FC<ProjectRowLabelProps> = ({
  project,
  isFavourite,
  onToggleFavourite,
  disabled = false,
}) => {
  const phaseConfig = PHASE_CONFIG[project.phase];

  return (
    <div className="flex items-center gap-2 min-w-0">
      <button
        type="button"
        onClick={onToggleFavourite}
        disabled={disabled}
        className={`
          shrink-0 p-0.5 rounded transition-colors cursor-pointer
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}
        `}
        title={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
      >
        <Star
          className={`w-4 h-4 ${
            isFavourite
              ? 'fill-warning text-warning'
              : 'text-text-muted hover:text-warning'
          }`}
        />
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-text-secondary truncate">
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
        <p className="text-sm text-text-primary truncate leading-tight" title={project.projectName}>
          {project.projectName}
        </p>
      </div>
    </div>
  );
};

export const ProjectRowLabel = React.memo(ProjectRowLabelInner);
