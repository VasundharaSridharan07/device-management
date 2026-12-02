import { ModusWcButton, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react';
import { useNavigate } from 'react-router-dom';

import { PROJECT_RECORDS } from '../../../data/projects';
import { usePageTitle } from '../../../hooks/usePageTitle';

export function worksManagerDevicesPath(projectId: string): string {
  return `/worksmanager/projects/${projectId}/devices`;
}

export function WorksManagerProjectsPage() {
  const navigate = useNavigate();
  usePageTitle('Projects', 'WorksManager');

  return (
    <div className="worksmanager-projects">
      <ModusWcTypography hierarchy="h1" label="Projects" size="lg" weight="semibold">
        <span>Projects</span>
      </ModusWcTypography>
      <ul className="worksmanager-projects-list">
        {PROJECT_RECORDS.map((project) => (
          <li key={project.id}>
            <ModusWcButton
              color="tertiary"
              size="sm"
              variant="borderless"
              onButtonClick={() => navigate(worksManagerDevicesPath(project.id))}
            >
              <span>{project.name}</span>
            </ModusWcButton>
          </li>
        ))}
      </ul>
    </div>
  );
}
