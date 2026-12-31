    const $ = s => document.querySelector(s);
    let STATE = { queue: [], templates: [], activities: [], settings: {} };
    let SELECTED_TPL_ID = null;
    let SELECTED_DATES = new Set();
    let EDIT_TPL_ID = null;
    let CHECKED_ACTS = new Set();

    const DAYS_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
    function labelTanggal(iso) {
      const d = new Date(iso + "T00:00:00");
      return isNaN(d) ? iso : `${DAYS_SHORT[d.getDay()]}, ${iso}`;
    }

    function toast(msg) {
      const el = $("#toast");
      el.textContent = msg;
      el.style.display = "block";
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => { el.style.display = "none"; }, 4500);
    }

    /* Navigasi Tab */
    const btns = [...document.querySelectorAll("#nav button")];
    const tabs = [...document.querySelectorAll(".tab")];
    const move = i => $("#pill").style.transform = `translateY(${i * 46}px)`;
    btns.forEach((b, i) => b.onclick = async () => {
      btns.forEach(x => x.classList.remove("on"));
      tabs.forEach(t => t.classList.remove("on"));
      b.classList.add("on");
      document.getElementById(b.dataset.tab).classList.add("on");
      move(i);
      if (b.dataset.tab === "tab-dash" && window.pywebview) {
        STATE.queue = await pywebview.api.get_pending_logs();
        renderDash();
      }
    });
    move(0);

    function emptyIcon() {
      if (!document.body.classList.contains("xmas"))
        return `<svg viewBox="0 0 24 24"><path d="M4 13l2-8h12l2 8v6H4z"/><path d="M4 13h5l1 2h4l1-2h5"/><path d="M12 3v6M9.5 6.5L12 9l2.5-2.5"/></svg>`;
      return `<span class="ico"><svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><rect x="4.5" y="12" width="15" height="9" rx="1"/><path d="M12 8v13"/><path d="M12 8C9 8 7.5 6.5 7.5 5.2 7.5 3.8 9.5 3.6 10.7 4.8 11.6 5.7 12 8 12 8z"/><path d="M12 8c3 0 4.5-1.5 4.5-2.8 0-1.4-2-1.6-3.2-.4C12.4 5.7 12 8 12 8z"/></svg>
    <i class="sp" style="left:-14px;top:6px;--d:2s">✦</i><i class="sp" style="right:-16px;top:14px;--d:2.7s">✧</i><i class="sp" style="left:8px;top:-12px;--d:3.2s;font-size:11px">✦</i><i class="sp" style="right:2px;bottom:-4px;--d:2.3s;font-size:12px">✧</i></span>`;
    }
