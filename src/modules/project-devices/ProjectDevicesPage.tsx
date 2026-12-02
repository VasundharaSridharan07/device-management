import type { IBreadcrumb, ITableColumn } from '@trimble-oss/moduswebcomponents';
import {
  ModusWcBreadcrumbs,
  ModusWcButton,
  ModusWcIcon,
  ModusWcTable,
  ModusWcTextInput,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import baseStationIcon from '../../assets/custom-icons/basestation-blue.svg';
import drillingIcon from '../../assets/custom-icons/drilling_blue.svg';
import earthworksIcon from '../../assets/custom-icons/ec520-blue.svg';
import excavatorIcon from '../../assets/custom-icons/excavator_blue.svg';
import graderIcon from '../../assets/custom-icons/grader-blue.svg';
import roverIcon from '../../assets/custom-icons/rover_blue.svg';
import tabletIcon from '../../assets/custom-icons/tablet_blue.svg';
import controllerIcon from '../../assets/custom-icons/tsc3-blue.svg';
import {
  devicesForProject,
  type DeviceCategory,
  type RemoteAccessStatus,
} from '../../data/devices';
import { PROJECT_RECORDS } from '../../data/projects';
import { usePageTitle } from '../../hooks/usePageTitle';
import { connectDataPath } from '../connect/nav';

const MODEL_ICONS: Record<string, string> = {
  Alloy: baseStationIcon,
  'BX992-X': roverIcon,
  CB430: graderIcon,
  CB450: graderIcon,
  CB460: graderIcon,
  CD700: graderIcon,
  EC520: earthworksIcon,
  'EC520-W': earthworksIcon,
  EM: tabletIcon,
  Mobile: tabletIcon,
  R12i: roverIcon,
  R750: baseStationIcon,
  'R750-2': baseStationIcon,
  R780: roverIcon,
  'R780-2': roverIcon,
  R980: roverIcon,
  Tablet: tabletIcon,
  TSC3: controllerIcon,
  TSC7: controllerIcon,
  VERSO: drillingIcon,
};

const CATEGORY_ICONS: Record<DeviceCategory, string> = {
  'Additional GNSS and surveying equipment': roverIcon,
  'Data collectors': tabletIcon,
  'GNSS receivers and smart antennas': roverIcon,
  Groundworks: drillingIcon,
  'Machine control': excavatorIcon,
};

type ProjectProduct = 'connect' | 'worksmanager';

type ProjectDeviceRow = {
  id: string;
  name: string;
  description: string;
  activeDesign: string;
  lastReported: string;
  lastReportedAt: number;
  model: string;
  category: DeviceCategory;
  remoteAccessStatus: RemoteAccessStatus;
};

const PRODUCT_LABEL: Record<ProjectProduct, string> = {
  connect: 'Trimble Connect',
  worksmanager: 'WorksManager',
};

const PROJECTS_PATH: Record<ProjectProduct, string> = {
  connect: '/connect/projects',
  worksmanager: '/worksmanager/projects',
};

function equipmentIcon(model: string, category: DeviceCategory): string {
  return MODEL_ICONS[model] ?? CATEGORY_ICONS[category];
}

function reportedAt(value: string): number {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function readInputValue(event: CustomEvent<InputEvent>): string {
  const target = event.detail?.target;
  if (target instanceof HTMLInputElement) {
    return target.value;
  }

  return '';
}

function isProjectDeviceRow(row: unknown): row is ProjectDeviceRow {
  return typeof row === 'object' && row != null && 'name' in row && 'model' in row;
}

function renderDeviceName(_value: unknown, row: unknown): HTMLElement {
  const wrap = document.createElement('span');
  wrap.className = 'project-devices-name';
  if (!isProjectDeviceRow(row)) {
    return wrap;
  }

  const icon = document.createElement('img');
  icon.alt = '';
  icon.src = equipmentIcon(row.model, row.category);
  icon.width = 24;
  icon.height = 24;

  const label = document.createElement('span');
  label.textContent = row.name;

  wrap.append(icon, label);
  return wrap;
}

function renderLastReported(_value: unknown, row: unknown): string {
  return isProjectDeviceRow(row) ? row.lastReported : '';
}

function renderRemote(_value: unknown, row: unknown): HTMLElement {
  const available = isProjectDeviceRow(row) && row.remoteAccessStatus === 'available';
  const wrap = document.createElement('span');
  wrap.className = available ? 'project-devices-remote-available' : 'project-devices-remote';
  wrap.setAttribute('role', 'img');
  wrap.setAttribute(
    'aria-label',
    available ? 'Remote access available' : 'Remote access unavailable',
  );

  const icon = document.createElement('modus-wc-icon');
  icon.setAttribute('decorative', '');
  icon.setAttribute('name', 'screen');
  icon.setAttribute('size', 'sm');
  wrap.append(icon);
  return wrap;
}

const COLUMNS: ITableColumn[] = [
  {
    id: 'name',
    accessor: 'name',
    header: 'Device name',
    cellRenderer: renderDeviceName,
  },
  {
    id: 'description',
    accessor: 'description',
    header: 'Description',
  },
  {
    id: 'activeDesign',
    accessor: 'activeDesign',
    header: 'Active design',
  },
  {
    id: 'lastReported',
    accessor: 'lastReportedAt',
    header: 'Last reported',
    sortable: true,
    cellRenderer: renderLastReported,
  },
  {
    id: 'remote',
    accessor: 'remoteAccessStatus',
    header: 'Remote',
    cellRenderer: renderRemote,
  },
];

type ProjectDevicesPageProps = {
  product: ProjectProduct;
  projectId: string;
};

export function ProjectDevicesPage({ product, projectId }: ProjectDevicesPageProps) {
  const navigate = useNavigate();
  const project = PROJECT_RECORDS.find((record) => record.id === projectId) ?? null;
  const [query, setQuery] = useState('');
  const appName = PRODUCT_LABEL[product];

  usePageTitle(project ? 'Devices' : 'Project not found', appName);

  const crumbs = useMemo<IBreadcrumb[]>(() => {
    const items: IBreadcrumb[] = [{ label: 'Projects', url: PROJECTS_PATH[product] }];
    if (!project) {
      return items;
    }

    items.push(
      product === 'connect'
        ? { label: project.name, url: connectDataPath(project.id) }
        : { label: project.name },
    );
    items.push({ label: 'Devices' });
    return items;
  }, [product, project]);

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return devicesForProject(projectId)
      .filter((device) => {
        if (!needle) {
          return true;
        }

        return (
          device.name.toLowerCase().includes(needle) ||
          device.description.toLowerCase().includes(needle)
        );
      })
      .map((device) => ({
        id: device.id,
        name: device.name,
        description: device.description,
        activeDesign: '—',
        lastReported: device.lastReported,
        lastReportedAt: reportedAt(device.lastReported),
        model: device.model,
        category: device.category,
        remoteAccessStatus: device.remoteAccessStatus,
      }))
      .sort((left, right) => right.lastReportedAt - left.lastReportedAt);
  }, [projectId, query]);

  if (!project) {
    return (
      <div className="project-devices">
        <ModusWcTypography hierarchy="h1" label="Project not found" size="xl">
          Project not found
        </ModusWcTypography>
        <ModusWcTypography
          customClass="app-muted"
          hierarchy="p"
          label="This project is not in the prototype."
        >
          This project is not in the prototype.
        </ModusWcTypography>
      </div>
    );
  }

  return (
    <div className="project-devices">
      <div
        className="contents"
        onClickCapture={(event) => {
          const link = (event.target as Element).closest('a[href]');
          if (
            !link ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          ) {
            return;
          }

          event.preventDefault();
          const href = link.getAttribute('href');
          if (href) {
            navigate(href);
          }
        }}
      >
        <ModusWcBreadcrumbs aria-label="Page path" items={crumbs} size="sm" />
      </div>
      <div className="project-devices-header">
        <div className="project-devices-title">
          <ModusWcTypography hierarchy="h1" label="Devices" size="lg" weight="semibold">
            <span>Devices</span>
          </ModusWcTypography>
          <div className="project-devices-search">
            <ModusWcTextInput
              aria-label="Search for a device"
              includeClear
              placeholder="Search for a device"
              size="sm"
              type="search"
              value={query}
              onClearClick={() => setQuery('')}
              onInputChange={(event) => setQuery(readInputValue(event))}
            />
          </div>
        </div>
        <div className="project-devices-toolbar">
          <ModusWcButton
            aria-label="Filter"
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="filter" size="xs" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="Columns"
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="columns" size="xs" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="Upload"
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="upload" size="xs" />
          </ModusWcButton>
          <ModusWcButton color="primary" size="sm" variant="filled">
            <ModusWcIcon decorative name="add" size="xs" />
            Add
          </ModusWcButton>
        </div>
      </div>
      <div className="project-devices-list">
        <ModusWcTable caption="Devices" columns={COLUMNS} data={rows} hover />
      </div>
    </div>
  );
}
