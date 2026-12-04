(function () {
  var $ = function (id) { return document.getElementById(id); };
  var cfg = {}, all = [], selected = new Map(), viewIdx = -1;
  var thumb = function (id, w) { return "https://lh3.googleusercontent.com/d/" + id + "=w" + (w || 400); };
  var link = function (id) { return "https://drive.google.com/file/d/" + id + "/view"; };
  var bn = function (n) { return String(n).replace(/\d/g, function (d) { return "০১২৩৪৫৬৭৮৯"[d]; }); };

  function status(msg, bad) { var s = $("status"); s.hidden = !msg; s.textContent = msg || ""; s.className = "status" + (bad ? " bad" : ""); }

  function update() {
    $("count").textContent = bn(selected.size);
    $("openForm").disabled = selected.size === 0;
    document.querySelectorAll(".card").forEach(function (c) {
      var on = selected.has(c.dataset.id); c.classList.toggle("sel", on); c.querySelector(".chk").textContent = on ? "✓" : "";
    });
    if (viewIdx >= 0) $("viewToggle").textContent = selected.has(all[viewIdx].id) ? "✓ বাছাই করা হয়েছে" : "বাছাই করুন";
  }
  function toggle(img) {
    if (selected.has(img.id)) selected.delete(img.id);
    else {
      if (cfg.maxSelect > 0 && selected.size >= cfg.maxSelect) { alert("সর্বোচ্চ " + bn(cfg.maxSelect) + " টি ছবি বাছাই করা যাবে।"); return; }
      selected.set(img.id, img);
    }
    update();
  }

  function render(groups) {
    var wrap = $("groups"), tabs = $("tabs"); wrap.innerHTML = ""; tabs.innerHTML = ""; all = [];
    var named = groups.filter(function (g) { return g.name; }).length;
    groups.forEach(function (g, gi) {
      var sec = document.createElement("section"); sec.className = "group"; sec.id = "g" + gi;
      if (g.name) { var h = document.createElement("h3"); h.textContent = g.name; sec.appendChild(h); }
      var grid = document.createElement("div"); grid.className = "grid";
      g.images.forEach(function (img) {
        var idx = all.length; all.push(img);
        var c = document.createElement("div"); c.className = "card"; c.dataset.id = img.id;
        c.innerHTML = '<img loading="lazy" alt=""><div class="chk"></div><button class="zoom" title="বড় করে দেখুন"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2.5" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></button><div class="nm"></div>';
        c.querySelector("img").src = thumb(img.id, 400);
        c.querySelector(".nm").textContent = img.name.replace(/\.[a-z0-9]+$/i, "");
        c.addEventListener("click", function () { toggle(img); });
        c.querySelector(".zoom").addEventListener("click", function (e) { e.stopPropagation(); openView(idx); });
        grid.appendChild(c);
      });
      sec.appendChild(grid); wrap.appendChild(sec);
      if (named > 1 && g.name) {
        var b = document.createElement("button"); b.textContent = g.name;
        b.onclick = function () { sec.scrollIntoView({ behavior: "smooth", block: "start" }); tabs.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); };
        tabs.appendChild(b);
      }
    });
    tabs.hidden = tabs.children.length < 2;
    update();
  }

  function openView(i) { viewIdx = i; $("viewImg").src = thumb(all[i].id, 1200); $("viewer").hidden = false; update(); }
  $("viewClose").onclick = function () { $("viewer").hidden = true; viewIdx = -1; };
  $("viewPrev").onclick = function () { openView((viewIdx - 1 + all.length) % all.length); };
  $("viewNext").onclick = function () { openView((viewIdx + 1) % all.length); };
  $("viewToggle").onclick = function () { toggle(all[viewIdx]); };

  $("openForm").onclick = function () {
    var p = $("picked"); p.innerHTML = "";
    selected.forEach(function (img) { var i = document.createElement("img"); i.src = thumb(img.id, 120); i.title = img.name; p.appendChild(i); });
    $("err").hidden = true; $("sheet").hidden = false; setTimeout(function () { $("fName").focus(); }, 50);
  };
  $("closeForm").onclick = function () { $("sheet").hidden = true; };
  $("again").onclick = function () { $("done").hidden = true; selected.clear(); update(); window.scrollTo(0, 0); };

  $("orderForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("fName").value.trim();
    if (!name) { $("err").textContent = "অনুগ্রহ করে আপনার নাম লিখুন।"; $("err").hidden = false; return; }
    var list = Array.from(selected.values());
    var data = {
      "form-name": "picture-order",
      customer_name: name,
      phone: $("fPhone").value.trim(),
      picture_count: String(list.length),
      pictures: list.map(function (x, i) { return (i + 1) + ". " + x.name; }).join("\n"),
      picture_links: list.map(function (x, i) { return (i + 1) + ". " + x.name + " — " + link(x.id); }).join("\n"),
      note: $("fNote").value.trim(),
      "bot-field": ""
    };
    var btn = $("submitBtn"); btn.disabled = true; btn.textContent = "পাঠানো হচ্ছে…";
    fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(data).toString() })
      .then(function (r) { if (!r.ok) throw new Error(r.status); })
      .then(function () { $("sheet").hidden = true; $("done").hidden = false; $("orderForm").reset(); })
      .catch(function () { $("err").textContent = "পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"; $("err").hidden = false; })
      .then(function () { btn.disabled = false; btn.textContent = "Submit করুন"; });
  });

  fetch("site-config.json").then(function (r) { return r.json(); }).then(function (c) {
    cfg = c || {};
    if (cfg.shopName) $("shop").textContent = cfg.shopName; else $("shop").hidden = true;
    if (cfg.title) { $("title").textContent = cfg.title; document.title = cfg.title; }
    $("subtitle").textContent = cfg.subtitle || "";
    if (cfg.thankYou) $("thanks").textContent = cfg.thankYou;
    if (cfg.askPhone === false) $("phoneWrap").hidden = true;
  }).catch(function () {}).then(function () {
    return fetch("/.netlify/functions/images").then(function (r) { return r.json(); });
  }).then(function (d) {
    if (d.error === "NO_FOLDER") return status("site-config.json ফাইলে Google Drive ফোল্ডারের লিংক বসানো হয়নি।", true);
    if (d.error === "NOT_PUBLIC") return status("ফোল্ডারটি পাবলিক নয়। Drive-এ Share → 'Anyone with the link' করে দিন।", true);
    if (d.error) return status("ছবি লোড করা যায়নি। একটু পরে আবার চেষ্টা করুন।", true);
    var groups = (d.groups || []).filter(function (g) { return g.images && g.images.length; });
    if (!groups.length) return status("ফোল্ডারে এখনো কোনো ছবি নেই।", true);
    status(""); render(groups);
  }).catch(function () { status("ছবি লোড করা যায়নি। একটু পরে আবার চেষ্টা করুন।", true); });
})();
