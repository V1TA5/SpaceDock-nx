import { useGames } from '../features/games/api/games';
import { useModsList } from '../features/mods/api/modsList';
import { useParams, Link } from 'react-router';
import * as stylex from '@stylexjs/stylex';
import { colors, fonts, spacing } from '../styles/tokens.stylex';
import { ItemCard } from '../components/ItemCard';
import { ContentState } from '../components/states/ContentState';
import { useTranslation } from 'react-i18next';

interface Mod {
  id: number;
  name: string;
  game: string;
  game_id: number;
  short_description: string | null;
  downloads: number;
  followers: number;
  author: string;
  background: string | null;
  url: string;
  versions: Array<{
    friendly_version: string;
    game_version: string;
  }>;
}

interface Game {
  id: number;
  name: string;
  short: string;
  active: boolean;
  logo?: string;
}

const styles = stylex.create({
  container: { padding: 24 },
  heading: {
    fontFamily: fonts.heading,
    fontSize: 24,
    marginBottom: 16,
    color: colors.text,
  },
  tabs: {
    display: 'flex',
    gap: 16,
    marginBottom: 24,
  },
  tab: {
    color: colors.primary,
    textDecoration: 'none',
    fontSize: 14,
  },
  grid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
  loading: {
    color: colors.textSecondary,
    padding: 24,
  },
});

export function ModsList() {
  const { t } = useTranslation();
  const { gameshort, modcategory, sort } = useParams();
  const { data: games = [] } = useGames();
  const sortParam = sort || 'all';
  const { data: mods = [], isLoading, error } = useModsList(gameshort || '', modcategory || '', sortParam);
  const sortLabel = sort === 'new' ? t('modsList.sort.new') : sort === 'top' ? t('modsList.sort.top') : sort === 'featured' ? t('modsList.sort.featured') : t('modsList.sort.all');

  const state = isLoading ? 'loading' : error ? 'error' : mods.length === 0 ? 'empty' : 'loaded';

  if (state !== 'loaded') {
    return (
      <ContentState
        state={state}
        contentName="mods"
        loadingText={t('modsList.loading')}
        emptyText={t('modsList.empty')}
        errorText={error?.message || t('modsList.error')}
      />
    );
  }

  return (
    <div {...stylex.props(styles.container)}>
      <h1 {...stylex.props(styles.heading)}>{sortLabel}</h1>
      <div {...stylex.props(styles.tabs)}>
        <Link to={`/game/${gameshort}/${modcategory || 'general'}/browse/new`} {...stylex.props(styles.tab)}>{t('modsList.tabs.new')}</Link>
        <Link to={`/game/${gameshort}/${modcategory || 'general'}/browse/top`} {...stylex.props(styles.tab)}>{t('modsList.tabs.top')}</Link>
        <Link to={`/game/${gameshort}/${modcategory || 'general'}/browse/featured`} {...stylex.props(styles.tab)}>{t('modsList.tabs.featured')}</Link>
        <Link to={`/game/${gameshort}/${modcategory || 'general'}/browse/all`} {...stylex.props(styles.tab)}>{t('modsList.tabs.all')}</Link>
      </div>
      <div {...stylex.props(styles.grid)}>
        {mods.map((mod) => {
          const latestVersion = mod.versions && mod.versions.length > 0 ? mod.versions[0] : null;
          return (
            <ItemCard
              key={mod.id}
              to={mod.url}
              image={mod.background || undefined}
              title={mod.name}
              version={latestVersion?.friendly_version}
              gameVersion={latestVersion?.game_version}
              description={mod.short_description || undefined}
              downloads={mod.downloads}
            >
              <div {...stylex.props({ fontSize: 14, color: colors.textSecondary, marginBottom: 4 })}>{t('modsList.by', { author: mod.author })}</div>
              <div {...stylex.props({ fontSize: 12, color: colors.textSecondary })}>{t('modsList.downloads', { count: mod.downloads.toLocaleString() })}</div>
            </ItemCard>
          );
        })}
      </div>
    </div>
  );
}
