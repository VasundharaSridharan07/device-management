import type { LogoName } from '@trimble-oss/moduswebcomponents';
import {
  ModusWcButton,
  ModusWcIcon,
  ModusWcLogo,
  ModusWcMenu,
  ModusWcMenuItem,
  ModusWcNavbar,
  ModusWcPanel,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react';
import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';

import { NavIcon } from '../../../components/NavIcon';
import { PrototypeConfig } from '../../../components/layout/PrototypeConfig';
import { PROJECT_RECORDS } from '../../../data/projects';
import { personaById } from '../../../experiments/config';
import { useExperiment } from '../../../experiments/ExperimentContext';
import { usePageTitle } from '../../../hooks/usePageTitle';
import { PRODUCTS, type ProductId } from '../../../products';
import {
  CONNECT_PROJECT_RAIL,
  CONNECT_SETTINGS_ITEMS,
  connectDataPath,
  connectSectionPath,
  connectSettingsPath,
} from '../nav';

const PRODUCT_EMBLEM: Record<ProductId, LogoName> = {
  'admin-portal': 'trimble',
  connect: 'connect',
  'device-management': 'trimble',
  worksmanager: 'worksmanager',
};

function sectionFromPath(pathname: string, projectId: string): string {
  const prefix = `/connect/${projectId}/`;
  if (!pathname.startsWith(prefix)) {
    return '';
  }

  return pathname.slice(prefix.length).split('/')[0] ?? '';
}

function settingFromPath(pathname: string, projectId: string): string {
  const prefix = `/connect/${projectId}/settings/`;
  if (!pathname.startsWith(prefix)) {
    return '';
  }

  return pathname.slice(prefix.length).split('/')[0] ?? '';
}

export function ConnectProjectShell() {
  const { projectId = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { config } = useExperiment();
  const project = PROJECT_RECORDS.find((record) => record.id === projectId) ?? null;
  const section = sectionFromPath(location.pathname, projectId);
  const setting = settingFromPath(location.pathname, projectId);
  const settingsChildActive = CONNECT_SETTINGS_ITEMS.some((item) => item.value === setting);
  const railIds = new Set(config.products.connect.sideNav);
  const dataRail = CONNECT_PROJECT_RAIL.filter(
    (item) => item.group === 'data' && railIds.has(item.id),
  );
  const sectionRail = CONNECT_PROJECT_RAIL.filter(
    (item) => item.group === 'section' && railIds.has(item.id),
  );
  const settingsRail = CONNECT_PROJECT_RAIL.filter(
    (item) => item.group === 'settings' && railIds.has(item.id),
  );
  const userCard = personaById(config.persona).user;
  const [appsMenuOpen, setAppsMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(settingsChildActive);

  useEffect(() => {
    if (settingsChildActive) {
      setSettingsOpen(true);
    }
  }, [setting, settingsChildActive]);
  usePageTitle(project?.name ?? 'Project not found', 'Trimble Connect');

  if (!project) {
    return (
      <div className="connect-project-missing">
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
        <ModusWcButton
          color="primary"
          size="sm"
          variant="filled"
          onButtonClick={() => navigate('/connect/projects')}
        >
          All projects
        </ModusWcButton>
      </div>
    );
  }

  return (
    <div className="connect-project-shell">
      <ModusWcNavbar
        appsMenuOpen={appsMenuOpen}
        customClass="app-shell-navbar connect-project-navbar sticky top-0"
        logoName="connect"
        mainMenuOpen={false}
        userCard={userCard}
        visibility={{
          ai: false,
          apps: true,
          help: true,
          logo: true,
          mainMenu: true,
          notifications: false,
          search: true,
          searchInput: false,
          user: true,
        }}
        onAppsMenuOpenChange={(event) => {
          setAppsMenuOpen(Boolean(event.detail));
        }}
      >
        <div slot="start" className="connect-project-heading">
          <ModusWcTypography label={project.name} size="md">
            <span>{project.name}</span>
          </ModusWcTypography>
          <ModusWcIcon decorative name="expand_more" size="sm" />
        </div>
        <div slot="center" hidden />
        <div slot="apps">
          <ModusWcPanel aria-label="Products" floating height="auto" width="fit-content">
            <div slot="body" className="app-product-grid">
              {PRODUCTS.map((product) => (
                <ModusWcButton
                  key={product.id}
                  aria-current={product.id === 'connect' ? 'page' : undefined}
                  aria-label={product.label}
                  color="tertiary"
                  size="sm"
                  variant="borderless"
                  onButtonClick={() => {
                    navigate(product.homePath);
                    setAppsMenuOpen(false);
                  }}
                >
                  <span className="app-product-tile">
                    <ModusWcLogo alt="" emblem name={PRODUCT_EMBLEM[product.id]} />
                    <ModusWcTypography size="sm" label={product.label} />
                  </span>
                </ModusWcButton>
              ))}
            </div>
          </ModusWcPanel>
        </div>
        <div slot="end" className="flex items-center gap-1">
          <PrototypeConfig />
        </div>
      </ModusWcNavbar>
      <div className="connect-project-body">
        <aside className="connect-project-rail">
          <ModusWcMenu aria-label={project.name} size="md">
            <ModusWcMenuItem
              label="All Projects"
              size="md"
              value="projects"
              onItemSelect={(event) => {
                if (event.detail?.value === 'projects') {
                  navigate('/connect/projects');
                }
              }}
            >
              <NavIcon icon={{ type: 'modus', name: 'arrow_back' }} />
            </ModusWcMenuItem>
            <ModusWcMenuItem
              hasSubmenu
              hidden={dataRail.length === 0}
              label="Data"
              size="md"
              value="data"
            >
                <NavIcon icon={{ type: 'modus', name: 'folder_closed' }} />
                <ul className="modus-wc-menu-dropdown modus-wc-menu-dropdown-show">
                  {dataRail.map((item) => {
                    const explorer = item.id === 'explorer';
                    const selected = explorer ? section === 'data' : section === item.value;
                    return (
                      <ModusWcMenuItem
                        key={item.id}
                        customClass={selected ? 'connect-nav-current' : undefined}
                        label={item.label}
                        selected={selected}
                        size="md"
                        value={item.value}
                        onItemSelect={(event) => {
                          if (event.detail?.value !== item.value) {
                            return;
                          }
                          navigate(
                            explorer
                              ? connectDataPath(project.id)
                              : connectSectionPath(project.id, item.value),
                          );
                        }}
                      >
                        <NavIcon icon={{ type: 'modus', name: item.icon }} />
                      </ModusWcMenuItem>
                    );
                  })}
                </ul>
              </ModusWcMenuItem>
            {sectionRail.map((item) => (
              <ModusWcMenuItem
                key={item.id}
                customClass={section === item.value ? 'connect-nav-current' : undefined}
                label={item.label}
                selected={section === item.value}
                size="md"
                value={item.value}
                onItemSelect={(event) => {
                  if (event.detail?.value === item.value) {
                    navigate(connectSectionPath(project.id, item.value));
                  }
                }}
              >
                <NavIcon icon={{ type: 'modus', name: item.icon }} />
              </ModusWcMenuItem>
            ))}
            <ModusWcMenuItem
                hasSubmenu
                hidden={settingsRail.length === 0}
                label="Settings"
                size="md"
                value="settings"
                onItemSelect={(event) => {
                  if (event.target !== event.currentTarget) {
                    return;
                  }
                  if (event.detail?.value === 'settings') {
                    setSettingsOpen((open) => !open);
                  }
                }}
              >
                <NavIcon icon={{ type: 'modus', name: 'settings' }} />
                <ul
                  className={
                    settingsOpen
                      ? 'modus-wc-menu-dropdown modus-wc-menu-dropdown-show'
                      : 'modus-wc-menu-dropdown'
                  }
                >
                  {settingsRail.map((item) => (
                    <ModusWcMenuItem
                      key={item.id}
                      customClass={setting === item.value ? 'connect-nav-current' : undefined}
                      label={item.label}
                      selected={setting === item.value}
                      size="md"
                      value={item.value}
                      onItemSelect={(event) => {
                        if (event.detail?.value === item.value) {
                          setSettingsOpen(true);
                          navigate(connectSettingsPath(project.id, item.value));
                        }
                      }}
                    >
                      <NavIcon icon={{ type: 'modus', name: item.icon }} />
                    </ModusWcMenuItem>
                  ))}
                </ul>
              </ModusWcMenuItem>
          </ModusWcMenu>
        </aside>
        <main id="connect-project-main" tabIndex={-1} className="connect-project-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
