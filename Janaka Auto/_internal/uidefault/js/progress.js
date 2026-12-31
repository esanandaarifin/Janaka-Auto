  let _cur = 0, _target = 0, _timer = null;
  function _render(v) {
    document.getElementById("pct").textContent = v + "%";
    document.getElementById("bar").style.width = v + "%";
  }
  window.setProgress = (p, dur = 450) => {
    const next = Math.max(_target, Math.min(100, Math.round(p)));
    _target = next;
    if (_timer) { clearInterval(_timer); _timer = null; }
    const diff = _target - _cur;
    if (diff <= 0) return;
    const stepMs = Math.max(20, Math.round(dur / diff));
    _timer = setInterval(() => {
      if (_cur < _target) {
        _cur += 1;
        _render(_cur);
      } else {
        clearInterval(_timer);
        _timer = null;
      }
    }, stepMs);
  };
