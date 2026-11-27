import * as stylex from '@stylexjs/stylex';
import { fonts, colors, spacing } from '../styles/tokens.stylex';
import { useGames } from '../features/games/api/games';
import { ItemCard } from '../components/ItemCard';
import { ContentState } from '../components/states/ContentState';
import { useState } from 'react';

const styles = stylex.create({
  container: {
    maxWidth: '100%',
    alignContent: 'center',
    margin: 'auto',
    padding: 15,
  },
  gamesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: 16,
  },
});

export function Home() {
  const { data: games, isLoading: gamesLoading, error: gamesError } = useGames();
  console.log('Home: games data:', games, 'loading:', gamesLoading, 'error:', gamesError);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  if (gamesLoading || gamesError || games?.length === 0) {
    return (
      <div {...stylex.props(styles.container)}>
        <ContentState
          state={gamesLoading ? 'loading' : gamesError ? 'error' : 'empty'}
          contentName="games"
          loadingText="Loading games..."
          errorText={gamesError?.message}
        />
      </div>
    );
  }

  return (
    <div {...stylex.props(styles.container)}>
      <div {...stylex.props(styles.gamesGrid)}>
        {games?.map((game) => (
          <ItemCard
            key={game.id}
            to={`/${game.short}`}
            image={game.thumbnail ? '/static/' + game.thumbnail : undefined}
            title={game.name}
            version={game.version}
          />
        ))}
      </div>
    </div>
  );
}

