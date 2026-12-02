import { ModusWcCard, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react';
import { useParams } from 'react-router-dom';

import { ProjectDevicesPage } from '../../project-devices';
import { connectSectionLabel, connectSettingsLabel } from '../nav';
import { ProjectDetailsPage } from './ProjectDetailsPage';

export function ConnectSectionPage() {
  const { projectId = '', section = '', setting = '' } = useParams();
  if (setting === 'project-details') {
    return <ProjectDetailsPage />;
  }

  if (section === 'devices') {
    return <ProjectDevicesPage product="connect" projectId={projectId} />;
  }

  const knownLabel = connectSettingsLabel(setting) ?? connectSectionLabel(section);
  const label = knownLabel ?? 'Project';
  const message = knownLabel
    ? `${label} will appear here.`
    : 'This page is not in the prototype.';

  return (
    <div className="connect-section">
      <ModusWcTypography hierarchy="h1" label={label} size="xl">
        <span>{label}</span>
      </ModusWcTypography>
      <ModusWcCard bordered padding="compact">
        <ModusWcTypography customClass="app-muted" hierarchy="p" label={message}>
          <span>{message}</span>
        </ModusWcTypography>
      </ModusWcCard>
    </div>
  );
}
