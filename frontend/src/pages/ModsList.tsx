import { API_BASE } from '../utils/api';
import { useEffect, useState } from 'react';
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
  const [mods, setMods] = useState<Mod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const sortLabel = sort === 'new' ? t('modsList.sort.new') : sort === 'top' ? t('modsList.sort.top') : sort === 'featured' ? t('modsList.sort.featured') : t('modsList.sort.all');

  const sortParam = sort || 'all';
  useEffect(() => {
    const fetchGame = async () => {
      try {
        const response = await fetch(`${API_BASE}/game/all`);
        if (!response.ok) {
          throw new Error('Failed to fetch games');
        }
        const games: Game[] = await response.json();
        const found = games.find(g => g.short === gameshort);
        setGame(found || games[0]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load game');
      }
    };

    fetchGame();
  }, [gameshort]);

  useEffect(() => {
    if (!game) return;

    const fetchMods = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE}/game/${game.id}/${modcategory || 'general'}/browse/${sortParam}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch mods: ${response.status}`);
        }
        const data = await response.json();
        setMods(data.result || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load mods');
      } finally {
        setLoading(false);
      }
    };

    fetchMods();
  }, [game, modcategory, sortParam]);

  const state = loading ? 'loading' : error ? 'error' : mods.length === 0 ? 'empty' : 'loaded';

  if (state !== 'loaded') {
    return (
      <ContentState
        state={state}
        contentName="mods"
        loadingText={t('modsList.loading')}
        emptyText={t('modsList.empty')}
        errorText={error || t('modsList.error')}
      />
    );
  }

  return (
    <div {...stylex.props(styles.container)}>
      <h1 {...stylex.props(styles.heading)}>{sortLabel}</h1>
      <div {...stylex.props(styles.tabs)}>
        <Link to={`/${gameshort}/${modcategory || 'general'}/browse/new`} {...stylex.props(styles.tab)}>{t('modsList.tabs.new')}</Link>
        <Link to={`/${gameshort}/${modcategory || 'general'}/browse/top`} {...stylex.props(styles.tab)}>{t('modsList.tabs.top')}</Link>
        <Link to={`/${gameshort}/${modcategory || 'general'}/browse/featured`} {...stylex.props(styles.tab)}>{t('modsList.tabs.featured')}</Link>
        <Link to={`/${gameshort}/${modcategory || 'general'}/browse/all`} {...stylex.props(styles.tab)}>{t('modsList.tabs.all')}</Link>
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
