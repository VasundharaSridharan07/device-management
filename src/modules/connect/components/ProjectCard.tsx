import { ModusWcButton, ModusWcIcon, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react';
import { Link } from 'react-router-dom';

import type { ProjectRecord } from '../../../data/projects';
import { connectDataPath } from '../nav';

/** Shared Connect placeholder. It is not a project photo, so the card shows the helmet. */
const PLACEHOLDER_THUMBNAIL = 'https://resources.connect.trimble.com/thumb/project.png';

function thumbnailSrc(thumbnail: string): string | null {
  const value = thumbnail.trim();
  if (value === '' || value === PLACEHOLDER_THUMBNAIL) {
    return null;
  }

  return value;
}

type ProjectCardProps = {
  project: ProjectRecord;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const image = thumbnailSrc(project.thumbnail);

  return (
    <article className="connect-project-card">
      <Link className="connect-project-card-link" to={connectDataPath(project.id)}>
        <span className="connect-project-card-media">
          {image ? (
            <img alt="" className="connect-project-card-image" src={image} />
          ) : (
            <span aria-hidden="true" className="connect-project-card-helmet" />
          )}
        </span>
        <span className="connect-project-card-name">
          <ModusWcTypography label={project.name} size="sm">
            <span>{project.name}</span>
          </ModusWcTypography>
        </span>
      </Link>
      <ModusWcButton
        aria-label={`Actions for ${project.name}`}
        color="tertiary"
        customClass="connect-project-card-menu"
        shape="square"
        size="sm"
        variant="borderless"
      >
        <ModusWcIcon decorative name="more_vertical" size="sm" />
      </ModusWcButton>
    </article>
  );
}
