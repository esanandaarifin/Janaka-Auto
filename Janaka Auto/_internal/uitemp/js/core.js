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
      return `<svg viewBox="0 0 24 24"><path d="M4 13l2-8h12l2 8v6H4z"/><path d="M4 13h5l1 2h4l1-2h5"/></svg>`;
    }
