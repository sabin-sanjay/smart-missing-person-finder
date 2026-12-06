// Old address -> new Lumen address (keeps the page path, e.g. /case/123)
export default {
  fetch(request) {
    const url = new URL(request.url)
    return Response.redirect('https://lumen.sabin-sanjay.workers.dev' + url.pathname + url.search, 301)
  },
}
