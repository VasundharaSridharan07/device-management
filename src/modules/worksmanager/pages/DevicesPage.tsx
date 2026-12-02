import { useParams } from 'react-router-dom';

import { ProjectDevicesPage } from '../../project-devices';

export function WorksManagerDevicesPage() {
  const { projectId = '' } = useParams();
  return <ProjectDevicesPage product="worksmanager" projectId={projectId} />;
}
