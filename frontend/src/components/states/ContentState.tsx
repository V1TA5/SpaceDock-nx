import * as stylex from '@stylexjs/stylex';
import './ContentState.css';

const styles = stylex.create({
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    gap: '24px',
    padding: '24px',
  },
  iconContainer: {
    position: 'relative',
    width: 100,
    height: 100,
    marginBottom: '16px',
  },
  rocket: {
    width: 40,
    height: 40,
    backgroundColor: '#1A1A1A',
    borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    animation: 'csRocketBounce 1.5s ease-in-out infinite',
  },
  flame: {
    position: 'absolute',
    left: '50%',
    top: '100%',
    transform: 'translateX(-50%)',
    width: 0,
    height: 0,
    borderLeft: '8px solid transparent',
    borderRight: '8px solid transparent',
    borderTop: '16px solid #FF6B35',
    animation: 'csFlameFlicker 0.3s ease-in-out infinite alternate',
  },
  alien: {
    width: 60,
    height: 60,
    backgroundColor: '#FF6B35',
    borderRadius: '50%',
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
  },
  alienEye1: {
    width: 12,
    height: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: '50%',
    position: 'absolute',
    left: 18,
    top: 20,
  },
  alienEye2: {
    width: 12,
    height: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: '50%',
    position: 'absolute',
    left: 32,
    top: 20,
  },
  alienEyePupil1: {
    width: 6,
    height: 6,
    backgroundColor: '#000000',
    borderRadius: '50%',
    position: 'absolute',
    left: 22,
    top: 24,
  },
  alienEyePupil2: {
    width: 6,
    height: 6,
    backgroundColor: '#000000',
    borderRadius: '50%',
    position: 'absolute',
    left: 36,
    top: 24,
  },
  alienMouth: {
    width: 20,
    height: 10,
    borderTop: '3px solid #FFFFFF',
    borderRadius: '0 0 20px 20px',
    position: 'absolute',
    left: '50%',
    top: 38,
    transform: 'translateX(-50%)',
  },
  planet: {
    width: 60,
    height: 60,
    backgroundColor: '#4A90E2',
    borderRadius: '50%',
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
  },
  planetCrater1: {
    width: 12,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: '50%',
    position: 'absolute',
    left: 15,
    top: 20,
  },
  planetCrater2: {
    width: 8,
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: '50%',
    position: 'absolute',
    left: 35,
    top: 35,
  },
  planetFace: {
    width: 20,
    height: 10,
    borderTop: '3px solid #FFFFFF',
    borderRadius: '0 0 20px 20px',
    position: 'absolute',
    left: '50%',
    top: 38,
    transform: 'translateX(-50%)',
  },
  star1: {
    position: 'absolute',
    width: 4,
    height: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: '50%',
    top: 10,
    left: 10,
    animation: 'csStarTwinkle 1.5s ease-in-out infinite',
  },
  star2: {
    position: 'absolute',
    width: 4,
    height: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: '50%',
    top: 20,
    right: 15,
    animation: 'csStarTwinkle 1.5s ease-in-out infinite 0.5s',
  },
  star3: {
    position: 'absolute',
    width: 4,
    height: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: '50%',
    bottom: 15,
    left: 20,
    animation: 'csStarTwinkle 1.5s ease-in-out infinite 0.3s',
  },
  heading: {
    fontSize: 24,
    color: '#1A1A1A',
    marginBottom: '8px',
    textAlign: 'center',
  },
  text: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    maxWidth: 400,
  },
  errorText: {
    fontSize: 14,
    color: '#FF6B35',
    textAlign: 'center',
    fontFamily: 'monospace',
  },
  button: {
    padding: '10px 20px',
    backgroundColor: '#4A90E2',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 16,
  },
});

export type ContentStateType = 'loading' | 'empty' | 'error';

interface ContentStateProps {
  state: ContentStateType;
  contentName?: string;
  loadingText?: string;
  emptyText?: string;
  errorText?: string;
  errorDetail?: string;
  errorId?: string;
  onRetry?: () => void;
}

const DEFAULT_LOADING_TEXTS = [
  'Launching into space...',
  'Consulting the oracle...',
  'Beaming signal to Mars...',
  'Calibrating warp drive...',
  'Talking to the robot overlords...',
];

function getRandomText(texts: string[]) {
  return texts[Math.floor(Math.random() * texts.length)];
}

export function ContentState({
  state,
  contentName = 'content',
  loadingText,
  emptyText,
  errorText,
  errorDetail,
  errorId,
  onRetry,
}: ContentStateProps) {
  if (state === 'loading') {
    const text = loadingText || getRandomText(DEFAULT_LOADING_TEXTS);
    return (
      <div {...stylex.props(styles.container)}>
        <div {...stylex.props(styles.iconContainer)}>
          <div {...stylex.props(styles.star1)} />
          <div {...stylex.props(styles.star2)} />
          <div {...stylex.props(styles.star3)} />
          <div {...stylex.props(styles.rocket)}>
            <div {...stylex.props(styles.flame)} />
          </div>
        </div>
        <span {...stylex.props(styles.text)}>{text}</span>
      </div>
    );
  }

  if (state === 'empty') {
    return (
      <div {...stylex.props(styles.container)}>
        <div {...stylex.props(styles.iconContainer)}>
          <div {...stylex.props(styles.star1)} />
          <div {...stylex.props(styles.star2)} />
          <div {...stylex.props(styles.planet)}>
            <div {...stylex.props(styles.planetCrater1)} />
            <div {...stylex.props(styles.planetCrater2)} />
            </div>
          </div>
        {emptyText ? (
          <span {...stylex.props(styles.text)}>{emptyText}</span>
        ) : (
          <>
            <h3 {...stylex.props(styles.heading)}>No {contentName}</h3>
            <span {...stylex.props(styles.text)}>
              `Nothing here yet. The void awaits your first ${contentName}.`
            </span>
          </>
        )}
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div {...stylex.props(styles.container)}>
        <div {...stylex.props(styles.iconContainer)}>
          <div {...stylex.props(styles.star1)} />
          <div {...stylex.props(styles.star2)} />
          <div {...stylex.props(styles.alien)}>
            <div {...stylex.props(styles.alienEye1)}>
              <div {...stylex.props(styles.alienEyePupil1)} />
            </div>
            <div {...stylex.props(styles.alienEye2)}>
              <div {...stylex.props(styles.alienEyePupil2)} />
            </div>
            <div {...stylex.props(styles.alienMouth)} />
          </div>
        </div>
        <h3 {...stylex.props(styles.heading)}>Oops, a glitch in the matrix</h3>
        <span {...stylex.props(styles.text)}>
          {errorText || `Failed to load ${contentName}.`}
        </span>
        {errorDetail && (
          <span {...stylex.props(styles.errorText)}>{errorDetail}</span>
        )}
        {errorId && (
          <span {...stylex.props(styles.errorText)}>Error code: {errorId}</span>
        )}
        {onRetry && (
          <button
            {...stylex.props(styles.button)}
            onClick={onRetry}
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  return null;
}

let errorCounter = 1;
export function generateErrorId(prefix = 'SD') {
  const code = String(errorCounter).padStart(4, '0');
  errorCounter++;
  return `${prefix}-${code}`;
}