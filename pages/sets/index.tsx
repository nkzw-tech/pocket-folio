import { PageHeader } from '@nkzw/design/apollo';
import { Link, useRouter, useShared } from '@void/react';
import { useMemo } from 'react';
import { preferredPrinting } from '../../src/app/model';
import { useWorkspace, type Shared } from '../../src/app/workspace';
import { languageName } from '../../src/binder-catalog';
import { CatalogFilter } from '../../src/catalog-filter';
import { catalogEras, catalogLanguages, catalogSets as sets } from '../../src/catalog-navigation';
import { CatalogOwnershipToggle, useCatalogOwnership } from '../../src/catalog-ownership';
import { text } from '../../src/i18n/text';
import { SetCover } from '../../src/set-cover';
import { SetSearch, setDataSource } from '../../src/set-search';
import { useShareParam } from '../../src/share-url';

export const clientProps = () => ({});

function SetOwnershipCount({ set }: { set: (typeof sets)[number] }) {
  const { document } = useWorkspace();
  const owned = set.cards.filter(
    (card) => document.ownership[preferredPrinting(card, document.ownership)] === true,
  ).length;
  return (
    <>
      {owned} / {set.cards.length} {text('owned')}
    </>
  );
}

export default function SetsPage() {
  const router = useRouter();
  const { user } = useShared<Shared>();
  const { showOwnership } = useCatalogOwnership();
  const [language, setLanguage] = useShareParam('lang', '', (value) =>
    catalogLanguages.some((lang) => lang === value),
  );
  const [era, setEra] = useShareParam('era', '', (value) =>
    catalogEras.some((group) => group.era === value),
  );
  const [search, setSearch] = useShareParam('q');
  const eligible = useMemo(
    () =>
      sets.filter(
        (set) =>
          (!language || set.language === language) && (!era || (set.era ?? 'Classic') === era),
      ),
    [era, language],
  );
  const source = useMemo(() => setDataSource(eligible), [eligible]);
  const visible = search.trim() ? source.getQueryResults(search).map(({ data }) => data) : eligible;
  return (
    <main className="shell sets-overview catalog-overview">
      <div className="catalog-heading">
        <PageHeader count={visible.length} divider={false} title={text('Sets')} />
      </div>
      <div className="catalog-set-picker">
        <SetSearch
          emptyLabel={text('Find a set')}
          onSearch={setSearch}
          onSelect={(id) => {
            void router.visit(`/sets/${id}`);
          }}
          search={search}
          sets={eligible}
          value=""
        />
        <CatalogFilter
          aria-label={text('Card language')}
          onChange={setLanguage}
          resetLabel={text('All languages')}
          value={language}
        >
          {catalogLanguages.map((value) => (
            <option key={value} value={value}>
              {languageName(value)}
            </option>
          ))}
        </CatalogFilter>
        <CatalogFilter
          aria-label={text('Era')}
          onChange={setEra}
          resetLabel={text('All eras')}
          value={era}
        >
          {catalogEras.map(({ era, range }) => (
            <option key={era} value={era}>
              {era} · {range}
            </option>
          ))}
        </CatalogFilter>
      </div>
      {user && (
        <div className="catalog-secondary-toolbar">
          <CatalogOwnershipToggle />
        </div>
      )}
      <ul className="set-grid">
        {visible.map((set) => (
          <li key={set.id}>
            <Link className="set-tile" href={`/sets/${set.id}`}>
              <SetCover set={set} />
              <div className="set-tile-caption">
                <h2 lang={set.language}>{set.label}</h2>
                <p>
                  {languageName(set.language)} · {set.releaseYear}
                  <span>
                    {user && showOwnership ? (
                      <SetOwnershipCount set={set} />
                    ) : (
                      <>
                        {set.cards.length} {text('cards')}
                      </>
                    )}
                  </span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {!visible.length && <p className="empty">{text('No matching sets.')}</p>}
    </main>
  );
}
