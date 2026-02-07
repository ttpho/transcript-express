/**
 * YouTube Transcript API Endpoint
 * GET/POST /api/ytb-transcript
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import {
  getSubtitles,
  getAvailableLanguages,
  extractVideoId,
} from '../../youtube-fetcher';
import type { SubtitleResult, CaptionTrack } from '../../types';

interface SuccessResponse {
  success: true;
  data: {
    videoId: string;
    title: string;
    author: string;
    metadata: {
      title: string;
      author: string;
      subscriberCount: string;
      viewCount: string;
      publishDate: string;
    };
    transcript?: {
      lines: Array<{
        text: string;
        start: number;
        dur: number;
      }>;
      requestedLang: string;
      actualLang: string;
      totalLines: number;
      duration: number;
    };
    availableLanguages: CaptionTrack[];
    adChapters: Array<{
      title: string;
      startMs: number;
      endMs: number;
    }>;
    languages?: CaptionTrack[];
  };
  meta: {
    timestamp: string;
  };
}

interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    timestamp: string;
  };
}

type ApiResponse = SuccessResponse | ErrorResponse;

/**
 * Main API handler
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  // Handle OPTIONS for CORS preflight
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Only allow GET and POST
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({
      success: false,
      error: {
        code: 'METHOD_NOT_ALLOWED',
        message: 'Only GET and POST methods are allowed',
        timestamp: new Date().toISOString(),
      },
    });
    return;
  }

  try {
    // Parse request parameters
    const params = req.method === 'GET' ? req.query : req.body;
    const { videoId, url, lang = 'en', fallback = 'true', action } = params;

    // Extract video ID from URL or use provided videoId
    let targetVideoId: string | null = null;
    if (url && typeof url === 'string') {
      targetVideoId = extractVideoId(url);
      if (!targetVideoId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'BAD_REQUEST',
            message: 'Invalid YouTube URL format',
            timestamp: new Date().toISOString(),
          },
        });
        return;
      }
    } else if (videoId && typeof videoId === 'string') {
      targetVideoId = videoId;
    }

    // Validate video ID
    if (!targetVideoId) {
      res.status(400).json({
        success: false,
        error: {
          code: 'BAD_REQUEST',
          message: 'Missing required parameter: videoId or url',
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Handle "languages" action - return only available languages
    if (action === 'languages') {
      const languages = await getAvailableLanguages(targetVideoId);
      res.status(200).json({
        success: true,
        data: {
          videoId: targetVideoId,
          title: '',
          author: '',
          metadata: {
            title: '',
            author: '',
            subscriberCount: '',
            viewCount: '',
            publishDate: '',
          },
          languages: languages,
          availableLanguages: languages,
          adChapters: [],
        },
        meta: {
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    // Fetch transcript with metadata
    const enableFallback = fallback === 'true' || fallback === true;
    const targetLang = typeof lang === 'string' ? lang : 'en';

    const result: SubtitleResult = await getSubtitles({
      videoID: targetVideoId,
      lang: targetLang,
      enableFallback,
    });

    // Calculate total duration
    const totalDuration = result.lines.reduce((sum, line) => {
      const endTime = line.start + line.dur;
      return Math.max(sum, endTime);
    }, 0);

    // Build response
    res.status(200).json({
      success: true,
      data: {
        videoId: targetVideoId,
        title: result.metadata.title,
        author: result.metadata.author,
        metadata: result.metadata,
        transcript: {
          lines: result.lines,
          requestedLang: result.requestedLang,
          actualLang: result.actualLang,
          totalLines: result.lines.length,
          duration: totalDuration,
        },
        availableLanguages: result.availableLanguages,
        adChapters: result.adChapters,
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    const err = error as Error;

    // Determine appropriate status code based on error message
    let statusCode = 500;
    let errorCode = 'INTERNAL_ERROR';

    if (
      err.message.includes('No transcript available') ||
      err.message.includes('not available')
    ) {
      statusCode = 404;
      errorCode = 'NOT_FOUND';
    } else if (
      err.message.includes('Invalid') ||
      err.message.includes('Missing')
    ) {
      statusCode = 400;
      errorCode = 'BAD_REQUEST';
    } else if (err.message.includes('HTTP 403')) {
      statusCode = 403;
      errorCode = 'FORBIDDEN';
    } else if (err.message.includes('HTTP 404')) {
      statusCode = 404;
      errorCode = 'NOT_FOUND';
    }

    res.status(statusCode).json({
      success: false,
      error: {
        code: errorCode,
        message: err.message,
        timestamp: new Date().toISOString(),
      },
    });
  }
}
