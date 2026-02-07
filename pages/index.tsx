const DEFAULT_VIDEO_ID = '_gqYKyfYCCM';
const DEFAULT_URL = `https://youtu.be/${DEFAULT_VIDEO_ID}`;

export default function Home() {
  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
      <h1>YouTube Transcript API</h1>
      <p>Server is running. Use the REST API endpoints below.</p>
      <ul>
        <li>
          <a href={`/api/ytb-transcript?videoId=${DEFAULT_VIDEO_ID}`}>
            /api/ytb-transcript?videoId={DEFAULT_VIDEO_ID}
          </a>
        </li>
        <li>
          <a href={`/api/ytb-transcript?url=${encodeURIComponent(DEFAULT_URL)}`}>
            /api/ytb-transcript?url={DEFAULT_URL}
          </a>
        </li>
        <li>
          <a
            href={`/api/ytb-transcript?action=languages&videoId=${DEFAULT_VIDEO_ID}`}
          >
            /api/ytb-transcript?action=languages&amp;videoId={DEFAULT_VIDEO_ID}
          </a>
        </li>
      </ul>
    </main>
  );
}
