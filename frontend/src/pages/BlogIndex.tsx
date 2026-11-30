import { useBlog } from '../features/blog/api/blog';
import { format } from 'date-fns';
import { Link } from 'react-router';
import * as stylex from '@stylexjs/stylex';
import { colors, fonts } from '../styles/tokens.stylex';
import { ContentState } from '../components/states/ContentState';

const styles = stylex.create({
  container: { padding: 24 },
  heading: {
    fontFamily: fonts.heading,
    fontSize: 24,
    marginBottom: 16,
    color: colors.text,
  },
  loading: {
    padding: 16,
    color: colors.textSecondary,
  },
  grid: {
    display: 'grid',
    gap: 16,
  },
  card: {
    border: `1px solid ${colors.border}`,
    borderRadius: 0,
    padding: 16,
  },
  link: {
    color: colors.primary,
    textDecoration: 'none',
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 18,
    marginBottom: 8,
  },
  date: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});

interface BlogPost {
  id: number;
  title: string;
  date: string;
}

export function BlogIndex() {
  const { data: posts = [], isLoading, error } = useBlog();

  return (
    <div {...stylex.props(styles.container)}>
      <h1 {...stylex.props(styles.heading)}>Blog</h1>

      <ContentState
        state={isLoading ? 'loading' : error ? 'error' : posts.length === 0 ? 'empty' : 'loaded'}
        contentName="blog posts"
        errorText={error?.message}
        emptyText="No blog posts yet."
      />

      {!isLoading && posts.length > 0 && (
        <div {...stylex.props(styles.grid)}>
          {posts.map((post) => (
            <div key={post.id} {...stylex.props(styles.card)}>
              <Link to={`/blog/${post.id}`} {...stylex.props(styles.link)}>
                <h3 {...stylex.props(styles.title)}>{post.title}</h3>
              </Link>
              <div {...stylex.props(styles.date)}>
                {format(new Date(post.date), 'MMMM d, yyyy')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
