import { API_BASE } from '../utils/api';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { format } from 'date-fns';
import * as stylex from '@stylexjs/stylex';
import { colors, fonts } from '../styles/tokens.stylex';
import { ContentState } from '../components/states/ContentState';

const styles = stylex.create({
  container: {
    padding: 24,
    maxWidth: 800,
    margin: 'auto',
  },
  heading: {
    fontFamily: fonts.heading,
    fontSize: 28,
    marginBottom: 16,
    color: colors.text,
  },
  meta: {
    display: 'flex',
    gap: 16,
    marginBottom: 24,
    fontSize: 14,
    color: colors.textSecondary,
  },
  content: {
    fontSize: 16,
    lineHeight: 1.6,
    color: colors.text,
  },
  tags: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 24,
  },
  link: {
    color: colors.primary,
    textDecoration: 'none',
  },
});

interface BlogPost {
  title: string;
  author: string;
  date: string;
  content: string;
  tags: string[];
}

export function BlogPost() {
  const { id } = useParams();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE}/blog/${id}`);
        if (!response.ok) {
          throw new Error(`Failed to fetch post: ${response.status}`);
        }
        const data = await response.json();
        setPost({
          title: data.title,
          author: data.author,
          date: data.date,
          content: data.content,
          tags: data.tags || [],
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load post');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPost();
    }
  }, [id]);

  if (loading) {
    return (
      <ContentState
        state="loading"
        contentName="blog post"
        loadingText="Loading blog post..."
      />
    );
  }

  if (error || !post) {
    return (
      <ContentState
        state="error"
        contentName="blog post"
        errorText={error || 'Blog post not found'}
      />
    );
  }

  return (
    <div {...stylex.props(styles.container)}>
      <h1 {...stylex.props(styles.heading)}>{post.title}</h1>
      <div {...stylex.props(styles.meta)}>
        <span>By {post.author}</span>
        <span>{format(new Date(post.date), 'MMMM d, yyyy')}</span>
      </div>
      <div {...stylex.props(styles.content)}>{post.content}</div>
      <div {...stylex.props(styles.tags)}>Tags: {post.tags.join(', ')}</div>
      <Link to="/blog" {...stylex.props(styles.link)}>
        Back to blog
      </Link>
    </div>
  );
}