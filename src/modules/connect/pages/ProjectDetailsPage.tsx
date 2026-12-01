import type { ISelectOption } from '@trimble-oss/moduswebcomponents';
import {
  ModusWcAlert,
  ModusWcButton,
  ModusWcButtonGroup,
  ModusWcCard,
  ModusWcIcon,
  ModusWcSelect,
  ModusWcTextInput,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';

import { serverLocationLabel } from '../../../data/devices';
import { PROJECT_RECORDS, type ProjectPerson } from '../../../data/projects';
import { ProjectAreaMap, type ProjectAreaMapHandle } from '../components/ProjectAreaMap';

const STORAGE_FOLDERS = '7';
const STORAGE_FILES = '29';
const USER_COUNT = '4';
const PROJECT_LICENSE = 'Trimble Connect Internal Trial | TBP-CONN-FREEMIUM';
const PUBLISHED_CRS = 'United States/NAD27 | Connecticut 0600 | EPSG: 26756';

const ACCOUNT_OPTIONS: ISelectOption[] = [
  { value: 'free', label: 'Trimble Connect for Free | TRMB' },
  { value: 'business', label: 'Trimble Connect Business | TRMB' },
];

type CrsFields = {
  datum: string;
  epsg: string;
  horizontal: string;
  unit: string;
  vertical: string;
  zone: string;
};

const INITIAL_CRS: CrsFields = {
  datum: 'NAD27',
  epsg: '26756',
  horizontal: 'United States/NAD27 - Connecticut 0600',
  unit: 'Foot',
  vertical: 'GEOID18 (Conus)',
  zone: 'Connecticut 0600',
};

const STAMP = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  hour: '2-digit',
  hour12: true,
  minute: '2-digit',
  month: 'short',
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
});

function readFieldValue(event: CustomEvent<InputEvent>): string {
  const target = event.detail?.target;
  if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) {
    return target.value;
  }

  return '';
}

function formatStamp(iso: string): string {
  const parts = STAMP.formatToParts(new Date(iso));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${part('month')} ${part('day')}, ${part('year')} ${part('hour')}:${part('minute')} ${part('dayPeriod').toUpperCase()}`;
}

function personName(person: ProjectPerson): string {
  return `${person.firstName} ${person.lastName}`;
}

function formatSize(bytes: number): string {
  return `${Math.round(bytes / (1024 * 1024)).toLocaleString('en-US')} MB`;
}

function boundaryPositions(geometry: string): [number, number][] {
  try {
    const parsed: unknown = JSON.parse(geometry);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (point): point is [number, number] =>
        Array.isArray(point) &&
        point.length >= 2 &&
        typeof point[0] === 'number' &&
        typeof point[1] === 'number',
    );
  } catch {
    return [];
  }
}

function MetaField({ label, value }: { label: string; value: string }) {
  return (
    <div className="project-details-field">
      <ModusWcTypography customClass="app-muted" hierarchy="p" label={label} size="sm">
        <span>{label}</span>
      </ModusWcTypography>
      <ModusWcTypography hierarchy="p" label={value} size="sm">
        <span>{value}</span>
      </ModusWcTypography>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="project-details-stat">
      <div className="project-details-stat-label">
        <ModusWcIcon decorative name={icon} size="sm" />
        <ModusWcTypography customClass="app-muted" hierarchy="p" label={label} size="sm">
          <span>{label}</span>
        </ModusWcTypography>
      </div>
      <ModusWcTypography hierarchy="p" label={value} size="md" weight="semibold">
        <span>{value}</span>
      </ModusWcTypography>
    </div>
  );
}

function CrsValue({
  editing,
  label,
  value,
  onChange,
}: {
  editing: boolean;
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <>
      <ModusWcTypography customClass="app-muted" hierarchy="p" label={label} size="sm" weight="semibold">
        <span>{label}</span>
      </ModusWcTypography>
      {editing ? (
        <ModusWcTextInput
          aria-label={label}
          size="sm"
          value={value}
          onInputChange={(event) => onChange(readFieldValue(event))}
        />
      ) : (
        <ModusWcTypography hierarchy="p" label={value} size="sm">
          <span>{value}</span>
        </ModusWcTypography>
      )}
    </>
  );
}

export function ProjectDetailsPage() {
  const { projectId = '' } = useParams();
  const project = PROJECT_RECORDS.find((record) => record.id === projectId) ?? null;
  const positions = useMemo(
    () => (project ? boundaryPositions(project.address.geometry) : []),
    [project],
  );
  const mapRef = useRef<ProjectAreaMapHandle>(null);
  const saveTimer = useRef<number | null>(null);
  const [name, setName] = useState(project?.name ?? '');
  const [account, setAccount] = useState(ACCOUNT_OPTIONS[0].value);
  const [locationQuery, setLocationQuery] = useState('');
  const [areaEditing, setAreaEditing] = useState(false);
  const [crsEditing, setCrsEditing] = useState(false);
  const [crsView, setCrsView] = useState<'summary' | 'detailed'>('summary');
  const [crs, setCrs] = useState<CrsFields>(INITIAL_CRS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(project?.name ?? '');
    setAccount(ACCOUNT_OPTIONS[0].value);
    setLocationQuery('');
    setAreaEditing(false);
    setCrsEditing(false);
    setCrsView('summary');
    setCrs(INITIAL_CRS);
    setSaved(false);
  }, [project]);

  useEffect(
    () => () => {
      if (saveTimer.current !== null) {
        window.clearTimeout(saveTimer.current);
      }
    },
    [],
  );

  function save() {
    setSaved(true);
    if (saveTimer.current !== null) {
      window.clearTimeout(saveTimer.current);
    }
    saveTimer.current = window.setTimeout(() => setSaved(false), 4000);
  }

  function updateCrs(key: keyof CrsFields, value: string) {
    setCrs((current) => ({ ...current, [key]: value }));
  }

  if (!project) {
    return (
      <ModusWcTypography hierarchy="h1" label="Project not found" size="xl">
        Project not found
      </ModusWcTypography>
    );
  }

  const created = `${formatStamp(project.createdOn)} By ${personName(project.createdBy)}`;
  const modified = `${formatStamp(project.updatedOn)} By ${personName(project.updatedBy)}`;
  const detailed = crsView === 'detailed';

  return (
    <div className="project-details">
      <div className="project-details-header">
        <ModusWcTypography hierarchy="h1" label="Project Details" size="xl">
          Project Details
        </ModusWcTypography>
        <ModusWcButton color="primary" size="sm" variant="filled" onButtonClick={save}>
          Save changes
        </ModusWcButton>
      </div>
      {saved ? (
        <ModusWcAlert alertTitle="Saved project details." role="status" variant="success" />
      ) : null}
      <div className="project-details-columns">
        <div className="project-details-column">
          <ModusWcCard bordered customClass="project-details-card" padding="compact">
            <ModusWcTypography
              customClass="project-details-heading"
              hierarchy="h2"
              label="Overview"
              size="md"
              weight="semibold"
            >
              Overview
            </ModusWcTypography>
            <ModusWcTextInput
              label="Name"
              value={name}
              onInputChange={(event) => setName(readFieldValue(event))}
            />
            <div className="project-details-meta">
              <div className="project-details-field">
                <ModusWcTypography
                  customClass="app-muted"
                  hierarchy="p"
                  label="Project thumbnail"
                  size="sm"
                >
                  Project thumbnail
                </ModusWcTypography>
                <div className="project-details-thumb">
                  <span className="project-details-thumb-mark">
                    <ModusWcIcon decorative name="hard_hat" size="md" />
                  </span>
                  <ModusWcTypography
                    customClass="project-details-upload"
                    hierarchy="p"
                    label="Upload new"
                    size="sm"
                  >
                    Upload new
                  </ModusWcTypography>
                </div>
              </div>
              <MetaField label="Project server location" value={serverLocationLabel(project.location)} />
              <MetaField label="Created" value={created} />
              <MetaField label="Last modified" value={modified} />
            </div>
          </ModusWcCard>
          <div className="project-details-split">
            <ModusWcCard bordered customClass="project-details-card" padding="compact">
              <ModusWcTypography
                customClass="project-details-heading"
                hierarchy="h2"
                label="Storage"
                size="md"
                weight="semibold"
              >
                Storage
              </ModusWcTypography>
              <div className="project-details-stats">
                <Stat icon="package" label="Size" value={formatSize(project.size)} />
                <Stat icon="folder_open" label="Folders" value={STORAGE_FOLDERS} />
                <Stat icon="file" label="Files" value={STORAGE_FILES} />
              </div>
            </ModusWcCard>
            <ModusWcCard bordered customClass="project-details-card" padding="compact">
              <div className="project-details-users-title">
                <ModusWcIcon decorative name="person" size="sm" />
                <ModusWcTypography
                  customClass="project-details-heading"
                  hierarchy="h2"
                  label="Users"
                  size="md"
                  weight="semibold"
                >
                  Users
                </ModusWcTypography>
              </div>
              <ModusWcTypography hierarchy="p" label={USER_COUNT} size="2xl" weight="semibold">
                <span>{USER_COUNT}</span>
              </ModusWcTypography>
            </ModusWcCard>
          </div>
          <ModusWcCard bordered customClass="project-details-card" padding="compact">
            <ModusWcTypography
              customClass="project-details-heading"
              hierarchy="h2"
              label="Project ownership"
              size="md"
              weight="semibold"
            >
              Project ownership
            </ModusWcTypography>
            <ModusWcSelect
              label="Account"
              options={ACCOUNT_OPTIONS}
              value={account}
              onInputChange={(event) => {
                const next = readFieldValue(event);
                if (ACCOUNT_OPTIONS.some((option) => option.value === next)) {
                  setAccount(next);
                }
              }}
            />
            <MetaField label="Project license" value={PROJECT_LICENSE} />
            <div slot="actions" className="project-details-card-save">
              <ModusWcButton color="primary" size="sm" variant="filled" onButtonClick={save}>
                Save changes
              </ModusWcButton>
            </div>
          </ModusWcCard>
        </div>
        <div className="project-details-column">
          <ModusWcCard bordered customClass="project-details-card" padding="compact">
            <ModusWcTypography
              customClass="project-details-heading"
              hierarchy="h2"
              label="Project Location"
              size="md"
              weight="semibold"
            >
              Project Location
            </ModusWcTypography>
            <div className="project-details-search">
              <ModusWcTextInput
                aria-label="Search location"
                includeSearch
                placeholder="Search location..."
                value={locationQuery}
                onInputChange={(event) => setLocationQuery(readFieldValue(event))}
              />
              <ModusWcButton
                aria-label="Show project area"
                color="tertiary"
                shape="square"
                size="sm"
                variant="outlined"
                onButtonClick={() => mapRef.current?.fit()}
              >
                <ModusWcIcon decorative name="pin" size="sm" />
              </ModusWcButton>
            </div>
            <ModusWcTypography
              customClass="project-details-heading"
              hierarchy="h3"
              label="Project Area"
              size="sm"
              weight="semibold"
            >
              Project Area
            </ModusWcTypography>
            <div className="project-area-frame">
              <ProjectAreaMap ref={mapRef} editing={areaEditing} positions={positions} />
              <div className="project-area-controls">
                {/* These sit on the map, not in the card footer. */}
                <ModusWcButton
                  data-card-inline-action
                  aria-label="Edit project area"
                  color="tertiary"
                  pressed={areaEditing}
                  shape="square"
                  size="sm"
                  variant="outlined"
                  onButtonClick={() => setAreaEditing((current) => !current)}
                >
                  <ModusWcIcon decorative name="pencil" size="sm" />
                </ModusWcButton>
                <div className="project-area-zoom">
                  <ModusWcButton
                    data-card-inline-action
                    aria-label="Zoom in"
                    color="tertiary"
                    shape="square"
                    size="sm"
                    variant="outlined"
                    onButtonClick={() => mapRef.current?.zoomIn()}
                  >
                    <ModusWcIcon decorative name="add" size="sm" />
                  </ModusWcButton>
                  <ModusWcButton
                    data-card-inline-action
                    aria-label="Zoom out"
                    color="tertiary"
                    shape="square"
                    size="sm"
                    variant="outlined"
                    onButtonClick={() => mapRef.current?.zoomOut()}
                  >
                    <ModusWcIcon decorative name="remove" size="sm" />
                  </ModusWcButton>
                </div>
              </div>
              <ModusWcTypography
                customClass="project-area-brand"
                hierarchy="p"
                label="Trimble MAPS"
                size="xs"
              >
                Trimble MAPS
              </ModusWcTypography>
            </div>
          </ModusWcCard>
          <ModusWcCard bordered customClass="project-details-card" padding="compact">
            <div className="project-details-title-row">
              <ModusWcTypography
                customClass="project-details-heading"
                hierarchy="h2"
                label="Coordinate Reference System"
                size="md"
                weight="semibold"
              >
                Coordinate Reference System
              </ModusWcTypography>
              {/* Pencil stays beside the heading, matching the reference. */}
              <ModusWcButton
                data-card-inline-action
                aria-label="Edit coordinate system"
                color="tertiary"
                pressed={crsEditing}
                shape="square"
                size="sm"
                variant="borderless"
                onButtonClick={() => setCrsEditing((current) => !current)}
              >
                <ModusWcIcon decorative name="pencil" size="sm" />
              </ModusWcButton>
            </div>
            <div className="project-details-field">
              <ModusWcTypography
                customClass="app-muted"
                hierarchy="p"
                label="Published coordinate reference system"
                size="sm"
              >
                Published coordinate reference system
              </ModusWcTypography>
              <ModusWcTypography hierarchy="p" label={PUBLISHED_CRS} size="sm" weight="semibold">
                <span>{PUBLISHED_CRS}</span>
              </ModusWcTypography>
            </div>
            <ModusWcButtonGroup
              aria-label="Coordinate system detail"
              color="tertiary"
              selectionType="single"
              variant="outlined"
              onButtonGroupClick={(event) => {
                const label = event.detail.button.textContent?.trim();
                if (label === 'Summary' || label === 'Detailed') {
                  setCrsView(label === 'Summary' ? 'summary' : 'detailed');
                }
              }}
            >
              {/* Summary and Detailed switch the readout. They are not card actions. */}
              <ModusWcButton data-card-inline-action pressed={crsView === 'summary'} size="sm">
                Summary
              </ModusWcButton>
              <ModusWcButton data-card-inline-action pressed={crsView === 'detailed'} size="sm">
                Detailed
              </ModusWcButton>
            </ModusWcButtonGroup>
            <div className="project-details-crs">
              <CrsValue
                editing={crsEditing}
                label="Horizontal"
                value={crs.horizontal}
                onChange={(value) => updateCrs('horizontal', value)}
              />
              <CrsValue
                editing={crsEditing}
                label="Vertical"
                value={crs.vertical}
                onChange={(value) => updateCrs('vertical', value)}
              />
              <CrsValue
                editing={crsEditing}
                label="Unit"
                value={crs.unit}
                onChange={(value) => updateCrs('unit', value)}
              />
              {detailed ? (
                <>
                  <CrsValue
                    editing={crsEditing}
                    label="EPSG"
                    value={crs.epsg}
                    onChange={(value) => updateCrs('epsg', value)}
                  />
                  <CrsValue
                    editing={crsEditing}
                    label="Datum"
                    value={crs.datum}
                    onChange={(value) => updateCrs('datum', value)}
                  />
                  <CrsValue
                    editing={crsEditing}
                    label="Zone"
                    value={crs.zone}
                    onChange={(value) => updateCrs('zone', value)}
                  />
                </>
              ) : null}
            </div>
          </ModusWcCard>
        </div>
      </div>
    </div>
  );
}
