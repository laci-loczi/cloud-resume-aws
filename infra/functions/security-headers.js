// CloudFront Function (viewer response): security headers on every response.
// Used instead of a response headers policy, which the CloudFront Free plan does not allow.
var CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

function handler(event) {
  var response = event.response;
  var headers = response.headers;

  headers["strict-transport-security"] = { value: "max-age=31536000" };
  headers["content-security-policy"] = { value: CSP };
  headers["x-content-type-options"] = { value: "nosniff" };
  headers["x-frame-options"] = { value: "DENY" };
  headers["referrer-policy"] = { value: "strict-origin-when-cross-origin" };
  headers["permissions-policy"] = { value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" };

  return response;
}
