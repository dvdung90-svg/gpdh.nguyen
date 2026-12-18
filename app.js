// ====== CẤU HÌNH: đổi thành tài khoản/repo GitHub của bạn ======
const GITHUB_REPO = "dvdung90-svg/gpdh.nguyen"; // ví dụ: "nguyenvana/gia-pha-ho-nguyen"
// ================================================================

const SO_DOI = ["", "Nhất", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười"];
const W = 96, H = 56, COT = 106, HANG = 130, LE_TRAI = 130, LE_TREN = 30;

let data, byId = {}, con = {}, tyLe = innerWidth < 700 ? 0.6 : innerWidth < 1100 ? 0.8 : 1;
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

fetch("data/giapha.json?t=" + Date.now())
  .then((r) => r.json())
  .then((d) => { data = d; init(); })
  .catch((e) => { $("#cay").textContent = "Không tải được dữ liệu gia phả (data/giapha.json): " + e.message; });

function init() {
  document.title = "Gia phả dòng họ Nguyễn";
  $("#queQuan").textContent = data.queQuan;
  $("#capNhat").textContent = `${data.thanhVien.length} thành viên · ${Math.max(...data.thanhVien.map((p) => p.doi))} đời · ${data.capNhat || ""}`;
  data.thanhVien.forEach((p) => { byId[p.id] = p; if (p.chaId) (con[p.chaId] ||= []).push(p); });

  document.querySelectorAll(".tabs > button").forEach((b) => (b.onclick = () => moTab(b.dataset.tab)));
  $("#locChi").onchange = () => { const c = $("#locChi").value; $("#tieuDe").textContent = "GIA PHẢ DÒNG HỌ NGUYỄN" + (c ? " " + c.toUpperCase() : ""); vuaChu(); veCay(); veDanhSach(); doiTyLe(tyLe); document.querySelectorAll(".chon-chi button").forEach((b) => b.classList.toggle("on", b.dataset.chi === $("#locChi").value)); };
  document.querySelectorAll(".chon-chi button").forEach((b) => (b.onclick = () => { $("#locChi").value = b.dataset.chi; $("#locChi").onchange(); }));
  $("#phongTo").onclick = () => doiTyLe(tyLe * 1.2);
  $("#thuNho").onclick = () => doiTyLe(tyLe / 1.2);
  $("#vuaManHinh").onclick = () => doiTyLe($("#khung").clientWidth / ($("#cay").offsetWidth || 1));
  $("#themMoi").onclick = () => moIssue("Thêm thành viên: ", "them-moi", null);
  $("#nen").onclick = dongChiTiet;
  document.addEventListener("keydown", (e) => e.key === "Escape" && dongChiTiet());
  ganTimKiem();
  ganKeoTha();
  document.querySelectorAll(".kieu-xem button").forEach((b) => (b.onclick = () => chonKieuXem(b.dataset.xem)));
  vuaChu();
  chonKieuXem(innerWidth < 700 ? "danh-sach" : "so-do");
  veDanhSach();
  veCay(); $("#tyLe").textContent = Math.round(tyLe * 100) + "%";
  vePhaHe();
  veTuLieu();
  const h = location.hash.slice(1);
  if (byId[h]) timDen(h);
  else requestAnimationFrame(() => $("#khung").scrollLeft = ($("#cay").offsetWidth * tyLe - $("#khung").clientWidth) / 2);
}

function moTab(id) {
  document.querySelectorAll(".tabs > button").forEach((b) => b.classList.toggle("on", b.dataset.tab === id));
  document.querySelectorAll(".tab").forEach((s) => s.classList.toggle("on", s.id === id));
}

/* ---------------- PHẢ ĐỒ ---------------- */
// Danh sách vợ/chồng của một người (tách từ trường voChong)
function dsVoChong(p) {
  if (!p.voChong) return [];
  return p.voChong.split(/;\s*/).filter(Boolean).map((t) => {
    const m = t.match(/^(.*?)\s*(\((.*)\))?\s*(-\s*(.*))?$/);
    return { ten: (m[1] || t).trim(), ghi: [m[3], m[5]].filter(Boolean).join(", ") };
  });
}

function veCay() {
  const chi = $("#locChi").value;
  const hien = (p) => (chi ? p.chi === chi : true);
  const kids = (p) => (con[p.id] || []).filter(hien);
  const rongDV = (p) => 1 + dsVoChong(p).length * 0.85; // ô người + các ô vợ/chồng (đơn vị cột)
  const viTri = {}, next = {};
  const giuCho = (p) => { next[p.doi] = Math.max(next[p.doi] ?? 0, viTri[p.id] + rongDV(p)); };
  const dich = (p, d) => { viTri[p.id] += d; giuCho(p); kids(p).forEach((k) => dich(k, d)); };

  function dat(p) {
    const ks = kids(p);
    const tamVC = dsVoChong(p).length ? 0.5 : 0; // con nối từ giữa hai vợ chồng
    if (!ks.length) { viTri[p.id] = next[p.doi] ?? 0; return giuCho(p); }
    if (next[p.doi + 1]) next[p.doi + 1] += 0.3; // khoảng cách giữa các gia đình
    ks.forEach(dat);
    let x = (viTri[ks[0].id] + viTri[ks.at(-1).id]) / 2 - tamVC;
    const toiThieu = next[p.doi] ?? 0;
    if (x < toiThieu) { ks.forEach((k) => dich(k, toiThieu - x)); x = toiThieu; }
    viTri[p.id] = x;
    giuCho(p);
  }

  const to = data.thanhVien.find((p) => p.doi === 1);
  const doi2 = data.thanhVien.filter((p) => p.doi === 2);
  // Đời 3 (toàn họ) hoặc cụ đứng đầu chi: giữ đúng thứ tự trên phả đồ
  const goc = data.thanhVien.filter((p) => hien(p) && p.doi >= 3 && (!p.chaId || !hien(byId[p.chaId])));
  goc.forEach((p) => { if (next[p.doi]) next[p.doi] += 0.15; dat(p); });
  const rong = Math.max(1, ...Object.values(next));
  if (!chi) {
    // Đời 1–2 không rõ quan hệ: rải đều theo đúng thứ tự trên phả đồ, không vẽ đường nối
    const buoc = rong / doi2.length;
    doi2.forEach((k, i) => (viTri[k.id] = buoc * i + buoc / 2 - 0.5));
    viTri[to.id] = rong / 2 - 1;
  }
  const doiDau = chi ? Math.min(...goc.map((p) => p.doi)) : 1;

  const cay = $("#cay");
  cay.innerHTML = "";
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  cay.appendChild(svg);
  const xy = (p) => ({ x: LE_TRAI + viTri[p.id] * COT, y: LE_TREN + (p.doi - doiDau) * HANG });
  const soDoi = Math.max(...data.thanhVien.filter((p) => viTri[p.id] != null).map((p) => p.doi));
  for (let d = doiDau; d <= soDoi; d++) {
    const m = el("div", "doi-moc", d);
    m.dataset.ten = "Đời " + SO_DOI[d];
    m.style.top = LE_TREN + (d - doiDau) * HANG + H / 2 - 17 + "px";
    cay.appendChild(m);
  }
  // khung các chi (chỉ ở chế độ toàn họ)
  if (!chi) ["Chi I", "Chi II", "Chi III"].forEach((c) => {
    const ds = data.thanhVien.filter((p) => p.chi === c && viTri[p.id] != null);
    if (!ds.length) return;
    const x0 = Math.min(...ds.map((p) => xy(p).x)) - 10, x1 = Math.max(...ds.map((p) => xy(p).x + rongDV(p) * COT - (COT - W))) + 10;
    const y0 = Math.min(...ds.map((p) => xy(p).y)) - 12, y1 = Math.max(...ds.map((p) => xy(p).y)) + H + 14;
    const b = el("div", "hop-chi");
    Object.assign(b.style, { left: x0 + "px", top: y0 + "px", width: x1 - x0 + "px", height: y1 - y0 + "px" });
    b.appendChild(el("span", "", c.toUpperCase()));
    cay.appendChild(b);
  });
  // đường nối cha mẹ → con (không vẽ cho đời 1–2)
  let d = "";
  data.thanhVien.forEach((p) => {
    const ks = kids(p).filter((k) => viTri[k.id] != null);
    if (!ks.length || viTri[p.id] == null || p.doi < 3) return;
    const a = xy(p), coVC = dsVoChong(p).length > 0;
    const cx = a.x + W / 2 + (coVC ? COT * 0.42 : 0), y = a.y + (coVC ? H / 2 + 10 : H), mid = a.y + H + (HANG - H) / 2 - 4;
    const xs = ks.map((k) => xy(k).x + W / 2);
    let s = `M${cx},${y}V${mid}M${Math.min(cx, ...xs)},${mid}H${Math.max(cx, ...xs)}`;
    ks.forEach((k, i) => (s += `M${xs[i]},${mid}V${xy(k).y}`));
    d += s;
  });
  svg.innerHTML = `<path d="${d}"/>`;
  // các nút
  data.thanhVien.forEach((p) => {
    if (viTri[p.id] == null) return;
    const n = el("div", `nut ${p.gioiTinh} ${p.conSong ? "song" : ""} ${p.doi === 1 ? "to" : ""} ${p.doi <= 3 ? "doi" + p.doi : ""}`);
    n.dataset.id = p.id;
    const { x, y } = xy(p);
    n.style.left = x + "px"; n.style.top = y + "px";
    if (p.doi === 1) n.append(el("b", "", p.ten.toUpperCase()), el("small", "", p.tenHieu || ""));
    else {
      n.appendChild(el("b", "", p.ten));
      if (p.tenHieu && p.doi <= 3) n.appendChild(el("small", "", p.tenHieu));
      const nam = khoangNam(p);
      if (nam) n.appendChild(el("small", "", nam));
    }
    n.onclick = () => moChiTiet(p.id);
    cay.appendChild(n);
    // vợ/chồng đứng cạnh, nối bằng chữ Hỷ
    dsVoChong(p).forEach((vc, i) => {
      const vx = x + COT * (1 + i * 0.85) - (COT - W) + 4;
      const hy = el("img", "hy-noi");
      hy.src = "assets/hy.png"; hy.alt = "Kết hôn"; hy.title = `${p.ten} kết hôn với ${vc.ten}`;
      hy.style.left = vx - 16 + "px"; hy.style.top = y + H / 2 - 11 + "px";
      const v = el("div", `nut dau ${p.gioiTinh === "nu" ? "nam" : "nu"} ${p.conSong ? "song" : ""}`);
      v.style.left = vx + 6 + "px"; v.style.top = y + 6 + "px";
      v.appendChild(el("b", "", vc.ten));
      if (vc.ghi) v.appendChild(el("small", "", vc.ghi));
      v.title = vc.ten + (vc.ghi ? " (" + vc.ghi + ")" : "");
      v.onclick = () => moChiTiet(p.id);
      cay.append(v, hy);
    });
  });
  cay.style.width = LE_TRAI + (rong + 1) * COT + "px";
  cay.style.height = LE_TREN + (soDoi - doiDau + 1) * HANG + "px";
  cay.style.zoom = tyLe;
}


function doiTyLe(t) {
  const k = $("#khung");
  const cx = (k.scrollLeft + k.clientWidth / 2) / tyLe, cy = (k.scrollTop + k.clientHeight / 2) / tyLe;
  tyLe = Math.min(2.5, Math.max(0.15, t));
  $("#cay").style.zoom = tyLe;
  $("#tyLe").textContent = Math.round(tyLe * 100) + "%";
  k.scrollLeft = cx * tyLe - k.clientWidth / 2;
  k.scrollTop = cy * tyLe - k.clientHeight / 2;
}

function ganKeoTha() {
  const k = $("#khung");
  let bd = null;
  k.addEventListener("mousedown", (e) => { if (e.target.closest(".nut")) return; bd = { x: e.clientX, y: e.clientY, l: k.scrollLeft, t: k.scrollTop }; k.classList.add("keo"); });
  addEventListener("mousemove", (e) => { if (bd) { k.scrollLeft = bd.l - (e.clientX - bd.x); k.scrollTop = bd.t - (e.clientY - bd.y); } });
  addEventListener("mouseup", () => { bd = null; k.classList.remove("keo"); });
  // chụm 2 ngón để phóng to/thu nhỏ trên điện thoại, máy tính bảng
  let chum = null;
  const kc = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  k.addEventListener("touchstart", (e) => { if (e.touches.length === 2) chum = { d: kc(e.touches), t: tyLe }; }, { passive: true });
  k.addEventListener("touchmove", (e) => { if (chum && e.touches.length === 2) { e.preventDefault(); doiTyLe(chum.t * kc(e.touches) / chum.d); } }, { passive: false });
  k.addEventListener("touchend", (e) => { if (e.touches.length < 2) chum = null; });
  k.addEventListener("wheel", (e) => { if (e.ctrlKey) { e.preventDefault(); doiTyLe(tyLe * (e.deltaY < 0 ? 1.1 : 0.9)); } }, { passive: false });
}

function timDen(id) {
  const p = byId[id];
  if (!$("#danhSach").hidden) {
    if ($("#locChi").value && p.chi !== $("#locChi").value) { $("#locChi").value = ""; $("#locChi").onchange(); }
    moTab("pha-do");
    const r = $("#danhSach").querySelector(`[data-id="${id}"]`);
    if (r) { for (let x = r.parentElement; x; x = x.parentElement) if (x.tagName === "DETAILS") x.open = true;
      document.querySelectorAll(".dong-ng.chon").forEach((x) => x.classList.remove("chon")); r.classList.add("chon");
      r.scrollIntoView({ block: "center", behavior: "smooth" }); }
    return moChiTiet(id);
  }
  if ($("#locChi").value && p.chi !== $("#locChi").value) { $("#locChi").value = ""; veCay(); }
  moTab("pha-do");
  const n = $(`.nut[data-id="${id}"]`);
  if (n) {
    document.querySelectorAll(".nut.chon").forEach((x) => x.classList.remove("chon"));
    n.classList.add("chon");
    const k = $("#khung");
    k.scrollTo({ left: (n.offsetLeft + W / 2) * tyLe - k.clientWidth / 2, top: n.offsetTop * tyLe - k.clientHeight / 3, behavior: "smooth" });
  }
  moChiTiet(id);
}

/* ---------------- CHI TIẾT ---------------- */
function moChiTiet(id) {
  const p = byId[id], box = $("#chiTiet");
  history.replaceState(null, "", "#" + id);
  box.innerHTML = "";
  const dong = el("button", "dong", "✕"); dong.onclick = dongChiTiet; dong.title = "Đóng";
  box.append(dong, el("h2", "", p.ten));
  box.appendChild(el("p", "phu", [p.tenHieu, `Đời thứ ${SO_DOI[p.doi]}`, p.chi, p.conSong ? "" : "Đã mất"].filter(Boolean).join(" · ")));
  const dl = el("dl");
  const dong_ = (nhan, giaTri) => { if (!giaTri || (giaTri.length === 0)) return; dl.appendChild(el("dt", "", nhan)); const dd = el("dd"); dd.append(...[].concat(giaTri)); dl.appendChild(dd); };
  dong_("Giới tính", p.gioiTinh === "nu" ? "Nữ" : "Nam");
  dong_("Năm sinh", p.namSinh);
  dong_("Năm mất", p.namMat);
  dong_("Ngày giỗ", p.ngayGio);
  dong_("Cha", p.chaId && byId[p.chaId] ? lienKet(byId[p.chaId]) : "");
  dong_("Mẹ", p.me);
  dong_(p.gioiTinh === "nu" ? "Chồng" : "Vợ", p.voChong);
  const cs = con[p.id] || [];
  dong_("Con", cs.flatMap((c, i) => (i ? [", ", lienKet(c)] : [lienKet(c)])));
  dong_("Ghi chú", p.ghiChu);
  box.appendChild(dl);
  if (p.tieuSu?.length) {
    const ts = el("div", "ts");
    ts.appendChild(el("h3", "", "Phả ký"));
    p.tieuSu.forEach((t) => ts.appendChild(el("p", "", t)));
    box.appendChild(ts);
  }
  const nb = el("div", "nut-bam");
  const b1 = el("button", "chinh", "✏️ Gửi yêu cầu cập nhật thông tin");
  b1.onclick = () => moIssue(`Cập nhật thông tin: ${p.ten} (${p.id})`, "cap-nhat", p);
  const b2 = el("button", "", "➕ Đề nghị thêm con của người này");
  b2.onclick = () => moIssue(`Thêm thành viên: con của ${p.ten} (${p.id})`, "them-moi", p);
  nb.append(b1, b2);
  box.appendChild(nb);
  box.hidden = false; $("#nen").hidden = false;
  box.scrollTop = 0;
}
function dongChiTiet() { $("#chiTiet").hidden = true; $("#nen").hidden = true; }

function lienKet(p) {
  const a = el("a", "", p.ten);
  a.onclick = () => timDen(p.id);
  return a;
}
const khoangNam = (p) => (p.namSinh || p.namMat ? `${p.namSinh || "?"}${p.namMat ? " – " + p.namMat : ""}` : "");

/* ---------------- PHẢ HỆ THEO ĐỜI ---------------- */
function vePhaHe() {
  const s = $("#pha-he");
  s.appendChild(el("h2", "", "PHẢ HỆ"));
  const soDoi = Math.max(...data.thanhVien.map((p) => p.doi));
  const ml = el("div", "muc-luc");
  for (let d = 1; d <= soDoi; d++) { const a = el("a", "", "Đời " + SO_DOI[d]); a.onclick = () => $("#doi-" + d).scrollIntoView({ behavior: "smooth" }); ml.appendChild(a); }
  s.appendChild(ml);
  for (let d = 1; d <= soDoi; d++) {
    const h = el("h3", "", "ĐỜI THỨ " + SO_DOI[d].toUpperCase()); h.id = "doi-" + d; s.appendChild(h);
    const t = el("table");
    t.innerHTML = "<tr><th>STT</th><th>Họ tên</th><th>Năm sinh – mất</th><th>Thân sinh</th><th>Chi</th></tr>";
    data.thanhVien.filter((p) => p.doi === d).forEach((p, i) => {
      const tr = el("tr");
      const ten = el("td"); ten.appendChild(lienKet(p));
      const ts = el("td"); if (byId[p.chaId]) { ts.appendChild(lienKet(byId[p.chaId])); if (p.me) ts.append(" – " + p.me); }
      tr.append(el("td", "", i + 1), ten, el("td", "", khoangNam(p)), ts, el("td", "", p.chi || ""));
      t.appendChild(tr);
    });
    s.appendChild(t);
  }
}

// thu nhỏ chữ cho vừa cuốn thư
function vuaChu() {
  const k = $(".cuon-thu"), t = $("#tieuDe");
  let f = k.clientWidth * 0.075;
  t.style.fontSize = f + "px";
  while (t.scrollWidth > k.clientWidth * 0.9 && f > 6) t.style.fontSize = (f *= 0.95) + "px";
}
addEventListener("resize", () => vuaChu());

/* ---------------- DANH SÁCH (cho màn hình nhỏ) ---------------- */
function chonKieuXem(k) {
  document.querySelectorAll(".kieu-xem button").forEach((b) => b.classList.toggle("on", b.dataset.xem === k));
  $("#danhSach").hidden = k !== "danh-sach";
  $("#khung").hidden = k === "danh-sach";
  document.querySelector(".zoom").hidden = k === "danh-sach";
}

function dongNguoi(p) {
  const d = el("div", "dong-ng " + p.gioiTinh + (p.conSong ? " song" : ""));
  d.dataset.id = p.id;
  const ten = el("span", "ten");
  ten.appendChild(el("b", "", p.ten));
  if (p.tenHieu && p.doi <= 3 && !p.ten.includes(p.tenHieu.split(" ").pop())) ten.appendChild(el("small", "", " " + p.tenHieu));
  d.appendChild(ten);
  dsVoChong(p).forEach((vc) => { const v = el("span", "vc"); const hy = el("img"); hy.src = "assets/hy.png"; hy.alt = "kết hôn"; v.append(hy, vc.ten); d.appendChild(v); });
  const nam = khoangNam(p); if (nam) d.appendChild(el("small", "nam", nam));
  d.onclick = (e) => { e.stopPropagation(); moChiTiet(p.id); };
  return d;
}

function veNhanh(p, hien) {
  const ks = (con[p.id] || []).filter(hien);
  const li = el("li");
  if (!ks.length) { li.appendChild(dongNguoi(p)); return li; }
  const det = el("details"); if (p.doi <= 4) det.open = true;
  const sum = el("summary"); sum.appendChild(dongNguoi(p));
  const so = el("span", "so-con", ks.length + " con"); sum.appendChild(so);
  const ul = el("ul"); ks.forEach((k) => ul.appendChild(veNhanh(k, hien)));
  det.append(sum, ul); li.appendChild(det);
  return li;
}

function veDanhSach() {
  const chi = $("#locChi").value, hien = (p) => !chi || p.chi === chi;
  const s = $("#danhSach"); s.innerHTML = "";
  const nhom = (tieu, ds, cls = "") => { const g = el("section", "nhom-doi " + cls); g.appendChild(el("h3", "", tieu)); ds.forEach((x) => g.appendChild(x)); s.appendChild(g); return g; };
  if (!chi) {
    // Đời 1–3: chưa rõ quan hệ — giữ nguyên thứ tự trên phả đồ
    for (const d of [1, 2]) nhom("Đời " + SO_DOI[d], data.thanhVien.filter((p) => p.doi === d).map(dongNguoi), "phang doi" + d);
    nhom("Đời " + SO_DOI[3], [el("p", "ghi", "Chưa xác định được quan hệ giữa đời 1, 2 và 3 — giữ đúng thứ tự trên phả đồ.")]);
  }
  const goc = data.thanhVien.filter((p) => hien(p) && p.doi >= 3 && (!p.chaId || !hien(byId[p.chaId])));
  const ul = el("ul", "cay-ds");
  goc.forEach((p) => { const li = veNhanh(p, hien); if (p.chi) li.prepend(el("div", "nhan-chi", p.chi.toUpperCase())); ul.appendChild(li); });
  (s.lastChild && !chi ? s.lastChild : s).appendChild(ul);
}

/* ---------------- TƯ LIỆU ---------------- */
function veTuLieu() {
  const s = $("#tu-lieu");
  s.appendChild(el("h2", "", "TƯ LIỆU DÒNG HỌ"));
  const ml = el("div", "muc-luc");
  s.appendChild(ml);
  (data.tuLieu || []).forEach((m) => {
    const a = el("a", "", m.tieuDe); a.onclick = () => $("#tl-" + m.id).scrollIntoView({ behavior: "smooth" }); ml.appendChild(a);
    const h = el("h3", "", m.tieuDe.toUpperCase()); h.id = "tl-" + m.id; s.appendChild(h);
    m.doan.forEach((t) => s.appendChild(/^Khu /.test(t) ? el("h4", "", t) : el("p", "", t)));
  });
}

/* ---------------- TÌM KIẾM ---------------- */
const boDau = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
function ganTimKiem() {
  const o = $("#timKiem"), kq = $("#ketQua");
  o.addEventListener("input", () => {
    kq.innerHTML = "";
    const q = boDau(o.value.trim());
    if (!q) return;
    data.thanhVien.filter((p) => boDau(p.ten + " " + (p.tenHieu || "")).includes(q)).slice(0, 30).forEach((p) => {
      const li = el("li", "", p.ten + " ");
      li.appendChild(el("small", "", `Đời ${p.doi}${p.chaId && byId[p.chaId] ? " · con " + byId[p.chaId].ten : ""}`));
      li.onclick = () => { kq.innerHTML = ""; o.value = ""; timDen(p.id); };
      kq.appendChild(li);
    });
    if (!kq.children.length) kq.appendChild(el("li", "", "Không tìm thấy"));
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".search")) kq.innerHTML = ""; });
}

/* ---------------- GỬI YÊU CẦU (GitHub Issues) ---------------- */
function moIssue(title, template, p) {
  const params = new URLSearchParams({ template: template + ".yml", title });
  if (p) params.set("nguoi", `${p.ten} — mã ${p.id}, đời ${p.doi}`);
  window.open(`https://github.com/${GITHUB_REPO}/issues/new?${params}`, "_blank");
}
