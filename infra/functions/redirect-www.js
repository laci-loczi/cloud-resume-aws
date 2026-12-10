// CloudFront Function (viewer request): permanently redirect www.* to the apex domain.
function handler(event) {
  var request = event.request;
  var host = request.headers.host ? request.headers.host.value : "";

  if (host.indexOf("www.") !== 0) {
    return request;
  }

  var qs = [];
  for (var key in request.querystring) {
    var param = request.querystring[key];
    if (param.multiValue) {
      for (var i = 0; i < param.multiValue.length; i++) {
        qs.push(key + "=" + param.multiValue[i].value);
      }
    } else {
      qs.push(param.value === "" ? key : key + "=" + param.value);
    }
  }

  return {
    statusCode: 301,
    statusDescription: "Moved Permanently",
    headers: {
      location: { value: "https://" + host.substring(4) + request.uri + (qs.length ? "?" + qs.join("&") : "") },
      "cache-control": { value: "max-age=86400" },
    },
  };
}
