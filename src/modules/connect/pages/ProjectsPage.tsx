import { ModusWcButton, ModusWcIcon, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react';
import { useState } from 'react';

import { serverLocationLabel } from '../../../data/devices';
import { PROJECT_RECORDS } from '../../../data/projects';
import { usePageTitle } from '../../../hooks/usePageTitle';
import { ProjectCard } from '../components/ProjectCard';

const REGION_ID = 'northAmerica';

export function ConnectProjectsPage() {
  usePageTitle('Projects', 'Trimble Connect');
  const [view] = useState<'grid'>('grid');
  const projects = PROJECT_RECORDS.filter((project) => project.location === REGION_ID);
  const regionLabel = serverLocationLabel(REGION_ID);

  return (
    <div className="connect-projects">
      <div className="connect-projects-header">
        <ModusWcTypography hierarchy="h1" label="Projects" size="md" weight="semibold">
          <span>Projects</span>
        </ModusWcTypography>
        <div className="connect-projects-toolbar">
          <ModusWcButton
            aria-label="Grid view"
            aria-pressed={view === 'grid' ? 'true' : 'false'}
            color="tertiary"
            customClass="connect-projects-view"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="view_grid" size="sm" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="List view"
            aria-pressed="false"
            color="tertiary"
            customClass="connect-projects-view"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="view_list" size="sm" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="3D"
            color="tertiary"
            customClass="connect-projects-3d"
            size="sm"
            variant="borderless"
          >
            <span>3D</span>
          </ModusWcButton>
          <ModusWcButton color="primary" customClass="connect-projects-new" size="sm" variant="filled">
            <span>New</span>
          </ModusWcButton>
        </div>
      </div>
      <div className="connect-projects-region">
        <ModusWcButton
          aria-label={regionLabel}
          color="tertiary"
          customClass="connect-projects-region-button"
          size="sm"
          variant="borderless"
        >
          <span>{regionLabel}</span>
          <ModusWcIcon decorative name="expand_more" size="sm" />
        </ModusWcButton>
      </div>
      <div className="connect-projects-grid">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
}
