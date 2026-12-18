// Google Analytics (gtag only, no tag manager). Built into pages only with --analytics.
// One page_view per page load from config; clicks on go links send go_service.
(function () {
  var id = '__GA_ID__';
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', id);

  var goParams = function (event) {
    // The menu closes on an outside tap and cancels it; that tap is not a go click.
    if (event.defaultPrevented || !event.target.closest) return null;
    var link = event.target.closest('a[data-go]');
    if (!link) return null;
    var params = {
      service: link.getAttribute('data-go'),
      placement: link.getAttribute('data-place'),
      link_type: link.getAttribute('data-link'),
    };
    var rank = Number(link.getAttribute('data-rank'));
    if (rank) params.rank = rank;
    return { link: link, params: params };
  };

  // Middle click opens a new tab and fires auxclick, not click.
  document.addEventListener('auxclick', function (event) {
    var hit = event.button === 1 && goParams(event);
    if (hit) gtag('event', 'go_service', hit.params);
  });

  document.addEventListener('click', function (event) {
    var hit = goParams(event);
    if (!hit) return;
    var link = hit.link;
    var params = hit.params;

    // A new tab or window leaves this page open, so the hit goes out on its own.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') {
      gtag('event', 'go_service', params);
      return;
    }

    // Same tab: hold the move until the hit is sent, at most 0.8 seconds.
    event.preventDefault();
    var href = link.href;
    var moved = false;
    var move = function () {
      if (moved) return;
      moved = true;
      window.location.href = href;
    };
    params.event_callback = move;
    params.event_timeout = 800;
    gtag('event', 'go_service', params);
    window.setTimeout(move, 900);
  });
})();
