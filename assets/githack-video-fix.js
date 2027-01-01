(function () {
  var host = location.hostname || '';
  if (host.slice(-11) !== 'githack.com' && host.indexOf('.githack.com') === -1) return;
  if (!/(^|\.)githack\.com$/.test(host)) return;

  var segs = location.pathname.split('/').filter(Boolean);
  if (segs.length < 3) return;
  var owner = segs[0];
  var repo = segs[1];
  var rest = segs.slice(2);
  if (rest.length && /\.[a-z0-9]+$/i.test(rest[rest.length - 1])) rest = rest.slice(0, -1);
  var ref = rest.join('/');
  if (!owner || !repo || !ref) return;

  var prefix = '/' + owner + '/' + repo + '/' + ref + '/';
  var rewriting = false;

  function isVideoUrl(value) {
    if (!value) return false;
    var path = String(value).split('#')[0].split('?')[0];
    return /\.(mp4|webm|mov)$/i.test(path);
  }

  function fix(url) {
    if (url == null || url === '') return url;
    try {
      var resolved = new URL(String(url), location.href);
      var resolvedHost = resolved.hostname || '';
      if (isVideoUrl(resolved.pathname) && /(^|\.)githack\.com$/.test(resolvedHost)) {
        var path = resolved.pathname;
        var rel = path.indexOf(prefix) === 0 ? path.slice(prefix.length) : path.replace(/^\//, '');
        return 'https://cdn.jsdelivr.net/gh/Capone06913/smm@' + ref + '/' + rel;
      }
    } catch (e) {}
    return url;
  }

  function patchSrc(proto) {
    var desc = Object.getOwnPropertyDescriptor(proto, 'src');
    if (!desc || !desc.set || !desc.get) return;
    Object.defineProperty(proto, 'src', {
      configurable: true,
      enumerable: desc.enumerable,
      get: function () { return desc.get.call(this); },
      set: function (value) { desc.set.call(this, fix(value)); }
    });
  }

  patchSrc(HTMLMediaElement.prototype);
  patchSrc(HTMLSourceElement.prototype);

  var rawSetAttribute = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    var tag = this.tagName;
    if (String(name).toLowerCase() === 'src' && (tag === 'VIDEO' || tag === 'SOURCE')) {
      value = fix(value);
    }
    return rawSetAttribute.call(this, name, value);
  };

  function isMedia(el) {
    return el && (el.tagName === 'VIDEO' || el.tagName === 'SOURCE');
  }

  function startedLoading(video) {
    return video.networkState !== 0 || video.readyState > 0 || !!video.currentSrc;
  }

  function resume(video) {
    if (!video) return;
    if (video.autoplay || !video.paused) {
      var play = video.play();
      if (play && play.catch) play.catch(function () {});
    }
  }

  function rewrite(el) {
    if (!isMedia(el) || rewriting) return;
    rewriting = true;
    try {
      var srcChanged = false;
      var wasPlaying = el.tagName === 'VIDEO' ? !el.paused : false;
      var hadStarted = el.tagName === 'VIDEO' ? startedLoading(el) : false;

      if (el.hasAttribute('src')) {
        var current = el.getAttribute('src');
        var next = fix(current);
        if (next !== current) {
          rawSetAttribute.call(el, 'src', next);
          srcChanged = true;
        }
      }

      var attrs = el.attributes;
      for (var i = 0; i < attrs.length; i++) {
        var attr = attrs[i];
        if (attr.name.indexOf('data-') === 0 && isVideoUrl(attr.value)) {
          var fixed = fix(attr.value);
          if (fixed !== attr.value) rawSetAttribute.call(el, attr.name, fixed);
        }
      }

      if (el.tagName === 'VIDEO' && !el.getAttribute('src')) {
        var mobile = window.matchMedia('(max-width: 768px)').matches;
        var candidate = mobile
          ? (el.getAttribute('data-mob-src') || el.getAttribute('data-desk-src'))
          : (el.getAttribute('data-desk-src') || el.getAttribute('data-mob-src'));
        if (candidate && isVideoUrl(candidate)) {
          rawSetAttribute.call(el, 'src', fix(candidate));
          el.load();
          if (el.autoplay || wasPlaying) resume(el);
        }
      }

      if (el.tagName === 'VIDEO' && srcChanged && hadStarted) {
        el.load();
        if (el.autoplay || wasPlaying) resume(el);
      } else if (el.tagName === 'SOURCE' && srcChanged) {
        var parent = el.parentElement;
        if (parent && parent.tagName === 'VIDEO' && startedLoading(parent)) {
          var parentPlaying = !parent.paused;
          parent.load();
          if (parent.autoplay || parentPlaying) resume(parent);
        }
      }
    } finally {
      rewriting = false;
    }
  }

  function walk(root) {
    if (!root) return;
    if (isMedia(root)) rewrite(root);
    if (!root.querySelectorAll) return;
    var nodes = root.querySelectorAll('video, source');
    for (var i = 0; i < nodes.length; i++) rewrite(nodes[i]);
  }

  function startObserver() {
    var observer = new MutationObserver(function (mutations) {
      if (rewriting) return;
      for (var i = 0; i < mutations.length; i++) {
        var mutation = mutations[i];
        if (mutation.type === 'attributes') {
          var name = mutation.attributeName || '';
          if (name === 'src' || name.indexOf('data-') === 0) rewrite(mutation.target);
        } else if (mutation.addedNodes) {
          for (var j = 0; j < mutation.addedNodes.length; j++) {
            var node = mutation.addedNodes[j];
            if (node.nodeType === 1) walk(node);
          }
        }
      }
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true
    });
  }

  startObserver();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { walk(document); });
  } else {
    walk(document);
  }
  window.addEventListener('load', function () { walk(document); });
})();
