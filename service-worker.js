self.addEventListener("fetch", event => {
  if (
    event.request.url.endsWith(".css") ||
    event.request.url.endsWith(".js")
  ) {
    return;
  }
});
