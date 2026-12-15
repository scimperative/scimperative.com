import React from 'react';
import { type Pillar, getEntitiesByPillar } from '../data/knowledgeGraph';
import { EntityChip } from '../components/EntityChip';
import {
  CollectionToolbar,
  Pagination,
  useCollectionControls,
} from '../components/CollectionControls';

interface PillarIndexPageProps {
  pillar: Pillar;
  onNavigate: (path: string) => void;
  onSelectTag: (tag: string) => void;
}

const PILLAR_META: Record<Pillar, { title: string; description: string; image: string }> = {
  sandbox: {
    title: 'Sandbox',
    description:
      'Model it. Interactive calculators for testing physical constraints and what-if assumptions.',
    image: '/images/pillar-sandbox.svg',
  },
  workshop: {
    title: 'Workshop',
    description:
      'Test it. Hands-on measurements that put real hardware against what the model expects.',
    image: '/images/pillar-workshop.svg',
  },
  library: {
    title: 'Library',
    description:
      'Explain it. Written analysis unpacking the physics, trade-offs, and practical takeaways behind a question.',
    image: '/images/pillar-library.svg',
  },
};

export const PillarIndexPage: React.FC<PillarIndexPageProps> = ({
  pillar,
  onNavigate,
  onSelectTag,
}) => {
  const meta = PILLAR_META[pillar];
  const entities = getEntitiesByPillar(pillar);
  const controls = useCollectionControls(entities, { hasDate: true });

  return (
    <div className="page-container">
      <header className="page-header page-header--has-media">
        <img
          src={meta.image}
          alt=""
          aria-hidden="true"
          className="page-header__media"
        />
        <div className="page-header__content">
          <div className="page-header__title-row">
            <h1 className="page-header__title">{meta.title}</h1>
            <span className="page-header__count">{entities.length} published</span>
          </div>
          <p className="page-header__description">{meta.description}</p>
        </div>
      </header>

      <CollectionToolbar
        sort={controls.sort}
        onSortChange={controls.setSort}
        selectedTag={controls.selectedTag}
        onTagChange={controls.setSelectedTag}
        availableTags={controls.availableTags}
        dateFrom={controls.dateFrom}
        dateTo={controls.dateTo}
        onDateFromChange={controls.setDateFrom}
        onDateToChange={controls.setDateTo}
        pageSize={controls.pageSize}
        onPageSizeChange={controls.setPageSize}
        page={controls.page}
        totalItems={controls.totalItems}
        hasDate={controls.hasDate}
      />

      <section className="cards-grid">
        {controls.paginatedItems.map((entity) => (
          <EntityChip
            key={entity.id}
            entity={entity}
            onNavigate={onNavigate}
            onSelectTag={onSelectTag}
          />
        ))}
      </section>

      <Pagination
        page={controls.page}
        totalPages={controls.totalPages}
        onPageChange={controls.setPage}
      />
    </div>
  );
};
