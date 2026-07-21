'use strict';

function success(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    meta: {
      request_id: res.locals.requestId,
      processed_at: new Date().toISOString(),
      duration_ms: Date.now() - res.locals.startedAt
    }
  });
}

module.exports = { success };
