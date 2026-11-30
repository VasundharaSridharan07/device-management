export type ConnectFileKind = 'folder' | 'file';

export type ConnectFile = {
  id: string;
  name: string;
  kind: ConnectFileKind;
  modifiedBy: string;
  modifiedOn: string;
  size: string;
  tags: string;
};

/** Sample Connect project files. The same list is shown for every project. */
export const CONNECT_SAMPLE_FILES: readonly ConnectFile[] = [
  {
    id: '3d',
    name: '3D',
    kind: 'folder',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Feb 24, 2026 10:09 PM',
    size: '9.97 KB',
    tags: '',
  },
  {
    id: 'archived',
    name: 'Archived',
    kind: 'folder',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Mar 26, 2024 03:04 AM',
    size: '0 B',
    tags: '',
  },
  {
    id: 'designs',
    name: 'Designs',
    kind: 'folder',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Apr 28, 2025 03:48 AM',
    size: '5.15 MB',
    tags: '',
  },
  {
    id: 'sample',
    name: 'Sample',
    kind: 'folder',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Apr 28, 2025 03:44 AM',
    size: '97.74 MB',
    tags: '',
  },
  {
    id: 'road-model-ttm',
    name: 'RoadModel.ttm',
    kind: 'file',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Feb 01, 2026 11:05 PM',
    size: '1.03 MB',
    tags: '',
  },
  {
    id: 'road-model-xml',
    name: 'RoadModel.xml',
    kind: 'file',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Jan 29, 2026 01:36 AM',
    size: '1.03 MB',
    tags: '',
  },
];
