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

  document.querySelectorAll(".tabs > button").forEach((b) => (b.onclick = () => (b.dataset.tab === "pha-do" ? veTrangChinh() : moTab(b.dataset.tab))));
  $(".cuon-thu").onclick = veTrangChinh;
  $("#locChi").onchange = () => { const c = $("#locChi").value; $("#tieuDe").textContent = "GIA PHẢ DÒNG HỌ NGUYỄN" + (c ? " " + c.toUpperCase() : ""); vuaChu(); veCay(); veDanhSach(); gocQuat = null; if (!$("#quat").hidden) veQuat(); doiTyLe(tyLe); document.querySelectorAll(".chon-chi button").forEach((b) => b.classList.toggle("on", b.dataset.chi === $("#locChi").value)); };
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
  chonKieuXem(innerWidth < 700 ? "quat" : "so-do");
  veDanhSach();
  veCay(); $("#tyLe").textContent = Math.round(tyLe * 100) + "%";
  vePhaHe();
  veTuLieu();
  veNgayGio();
  const h = location.hash.slice(1);
  if (byId[h]) timDen(h);
  else requestAnimationFrame(() => $("#khung").scrollLeft = ($("#cay").offsetWidth * tyLe - $("#khung").clientWidth) / 2);
}

// Về trang chính: phả đồ toàn họ, cuộn lên đầu
function veTrangChinh() {
  moTab("pha-do");
  dongChiTiet();
  chonKieuXem(innerWidth < 700 ? "quat" : "so-do");
  $("#timKiem").value = ""; $("#ketQua").innerHTML = "";
  gocQuat = null;
  $("#locChi").value = ""; $("#locChi").onchange();
  scrollTo({ top: 0, behavior: "smooth" });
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
  // Vợ chồng: [vợ cả] 囍 [chồng] 囍 [vợ hai] (囍 [vợ ba] nối vòng phía trên)
  const B = 1.12; // bước giữa hai ô vợ chồng (đơn vị cột)
  const soVC = (p) => dsVoChong(p).length;
  const lech = (p) => (soVC(p) >= 2 ? B : 0); // ô người trong họ lùi sang phải khi có vợ cả đứng bên trái
  const neo = (p) => lech(p) + (soVC(p) === 1 ? B / 2 : 0); // điểm thả đường xuống các con
  const rongDV = (p) => 1 + soVC(p) * B;
  const viTri = {}, next = {};
  const giuCho = (p) => { next[p.doi] = Math.max(next[p.doi] ?? 0, viTri[p.id] + rongDV(p)); };
  const dich = (p, d) => { viTri[p.id] += d; giuCho(p); kids(p).forEach((k) => dich(k, d)); };

  function dat(p) {
    const ks = kids(p);
    if (!ks.length) { viTri[p.id] = next[p.doi] ?? 0; return giuCho(p); }
    if (next[p.doi + 1]) next[p.doi + 1] += 0.3; // khoảng cách giữa các gia đình
    ks.forEach(dat);
    let x = (viTri[ks[0].id] + lech(ks[0]) + viTri[ks.at(-1).id] + lech(ks.at(-1))) / 2 - neo(p);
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
  const xy = (p) => ({ x: LE_TRAI + (viTri[p.id] + lech(p)) * COT, y: LE_TREN + (p.doi - doiDau) * HANG });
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
    const trai = (p) => xy(p).x - lech(p) * COT;
    const x0 = Math.min(...ds.map(trai)) - 10, x1 = Math.max(...ds.map((p) => trai(p) + (rongDV(p) - 1) * COT + W)) + 10;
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
    const a = xy(p), mot = soVC(p) === 1;
    const cx = a.x + W / 2 + (mot ? (B / 2) * COT : 0), y = a.y + (mot ? H / 2 + 11 : H), mid = a.y + H + (HANG - H) / 2 - 4;
    const xs = ks.map((k) => xy(k).x + W / 2);
    let s = `M${cx},${y}V${mid}M${Math.min(cx, ...xs)},${mid}H${Math.max(cx, ...xs)}`;
    ks.forEach((k, i) => (s += `M${xs[i]},${mid}V${xy(k).y}`));
    d += s;
  });
  let dVC = "";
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
    const n2 = soVC(p);
    dsVoChong(p).forEach((vc, i) => {
      // vị trí: 1 vợ → bên phải; nhiều vợ → vợ cả bên trái, vợ hai bên phải, vợ ba ngoài cùng bên phải
      const vx = n2 === 1 ? x + B * COT : i === 0 ? x - B * COT : x + i * B * COT;
      let hx, hyY = y + H / 2 - 11;
      if (i === 0 && n2 >= 2) hx = (vx + W + x) / 2;
      else if (i <= 1) hx = (x + W + vx) / 2;
      else { // vợ ba: vòng cung từ ô chồng vượt qua vợ hai
        const a0 = x + W / 2, a1 = vx + W / 2, m = (a0 + a1) / 2;
        dVC += `M${a0},${y}Q${m},${y - 36} ${a1},${y}`;
        hx = m; hyY = y - 18 - 11;
      }
      const hy = el("img", "hy-noi");
      hy.src = "assets/hy.png"; hy.alt = "Kết hôn"; hy.title = `${p.ten} kết hôn với ${vc.ten}`;
      hy.style.left = hx - 11 + "px"; hy.style.top = hyY + "px";
      const v = el("div", `nut dau ${p.gioiTinh === "nu" ? "nam" : "nu"} ${p.conSong ? "song" : ""}`);
      v.style.left = vx + "px"; v.style.top = y + "px";
      v.appendChild(el("b", "", vc.ten));
      if (vc.ghi) v.appendChild(el("small", "", vc.ghi));
      v.title = vc.ten + (vc.ghi ? " (" + vc.ghi + ")" : "");
      v.onclick = () => moChiTiet(p.id);
      cay.append(v, hy);
    });
  });
  svg.innerHTML = `<path d="${d}"/><path class="vc3" d="${dVC}"/>`;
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
/* Hai giao diện: nền giấy sáng và nền đỏ son */
const GIAO_DIEN = {
  sang: { cao: 300, duong: "M488,126 Q672,72 856,126", motto: 272, bam: [440, 55, 465, 135], rong: 300 },
  do: { cao: 360, duong: "M512,170 Q672,198 832,170", motto: 345, bam: [495, 100, 355, 145], rong: 320 },
};
function datGiaoDien(k) {
  if (!GIAO_DIEN[k]) k = "sang";
  const g = GIAO_DIEN[k];
  document.body.classList.toggle("gd-do", k === "do");
  $("#svgCuon").setAttribute("viewBox", `0 0 1344 ${g.cao}`);
  $("#duongChu").setAttribute("d", g.duong);
  $("#khauHieu").setAttribute("y", g.motto);
  const r = $("#vungBam"); ["x", "y", "width", "height"].forEach((a, i) => r.setAttribute(a, g.bam[i]));
  try { localStorage.setItem("giaoDien", k); } catch (e) {}
  vuaChu();
}
function vuaChu() {
  // giao diện đỏ: cuốn thư rộng, viết thành nhiều dòng căn giữa
  const dong = $("#tieuDeDong"), cong = $("#tieuDe").parentNode, laDo = document.body.classList.contains("gd-do");
  dong.style.display = laDo ? "" : "none"; cong.style.display = laDo ? "none" : "";
  if (laDo) {
    const m = $("#tieuDe").textContent.match(/^(GIA PHẢ)\s+(DÒNG HỌ NGUYỄN)\s*(.*)$/);
    const ds = m ? [m[1], m[2], m[3]].filter(Boolean) : [$("#tieuDe").textContent];
    let co = ds.length > 2 ? 26 : 30; const giua = ds.length > 2 ? 164 : 170;
    dong.innerHTML = "";
    const ve = () => { dong.innerHTML = ""; const cach = co * 1.2;
      const NS = "http://www.w3.org/2000/svg", defs = $("#svgCuon defs");
      defs.querySelectorAll(".duong-dong").forEach((p) => p.remove());
      ds.forEach((t, i) => {
        // mỗi dòng đi theo một đường cong võng nhẹ, giống mép dưới cuốn thư
        const y = giua + (i - (ds.length - 1) / 2) * cach, vong = 22, nua = 175;
        const p = document.createElementNS(NS, "path");
        p.setAttribute("id", "duongDong" + i); p.setAttribute("class", "duong-dong");
        p.setAttribute("d", `M${672 - nua},${(y - vong / 2).toFixed(1)} Q672,${(y + vong * 1.5).toFixed(1)} ${672 + nua},${(y - vong / 2).toFixed(1)}`);
        defs.appendChild(p);
        const s = document.createElementNS(NS, "textPath");
        s.setAttribute("href", "#duongDong" + i); s.setAttribute("startOffset", "50%"); s.textContent = t; dong.appendChild(s);
      });
      dong.style.fontSize = co + "px"; };
    ve();
    // thu nhỏ đến khi dòng dài nhất nằm gọn trong mặt giấy (rộng ~260)
    while (co > 14 && Math.max(...[...dong.children].map((s) => s.getComputedTextLength())) > 260) { co--; ve(); }
    return;
  }
  // chữ cong theo cuốn thư: thu nhỏ nếu dài hơn đường cong
  const t = $("#tieuDe"), txt = t.parentNode, max = (document.body.classList.contains("gd-do") ? GIAO_DIEN.do : GIAO_DIEN.sang).rong;
  let f = document.body.classList.contains("gd-do") ? 46 : 38; txt.style.fontSize = f + "px";
  while (txt.getComputedTextLength() > max && f > 20) txt.style.fontSize = (f -= 1) + "px";
}
addEventListener("resize", () => vuaChu());
$("#doiGiaoDien").onclick = (e) => { e.stopPropagation(); datGiaoDien(document.body.classList.contains("gd-do") ? "sang" : "do"); };
datGiaoDien((() => { try { return localStorage.getItem("giaoDien"); } catch (e) { return null; } })() || "sang");



/* ---------------- DANH SÁCH (cho màn hình nhỏ) ---------------- */
function chonKieuXem(k) {
  document.querySelectorAll(".kieu-xem button").forEach((b) => b.classList.toggle("on", b.dataset.xem === k));
  $("#danhSach").hidden = k !== "danh-sach";
  $("#quat").hidden = k !== "quat";
  $("#khung").hidden = k !== "so-do";
  document.querySelector(".zoom").hidden = k !== "so-do";
  if (k === "quat") veQuat();
}

/* ---------------- TỔNG QUAN: PHẢ ĐỒ HÌNH QUẠT ---------------- */
const MAU_DOI = { 1: "#f5f5f5", 2: "#dae8fc", 3: "#d5e8d4", 4: "#ffe6cc", 5: "#fff2cc", 6: "#f8cecc", 7: "#e1d5e7", 8: "#7fbfff" };
let gocQuat = null; // id người đang đặt ở giữa; null = toàn họ

function tenNgan(p) {
  let t = p.ten.replace(/\s*\(.*?\)/g, "").replace(/\.{2,}/g, "…").trim();
  if (/^(Hiệu|Tự)\s/.test(t)) return t.replace(/^(Hiệu|Tự)\s+/, "");
  if (/^Nguyễn\s/.test(t)) return t.split(" ").pop();
  return t.split(" ").slice(0, 2).join(" ");
}

function veQuat() {
  const chi = $("#locChi").value, hien = (p) => !chi || p.chi === chi;
  if (gocQuat && !hien(byId[gocQuat])) gocQuat = null;
  const kids = (p) => (con[p.id] || []).filter(hien);
  const la = {}; const demLa = (p) => (la[p.id] ??= kids(p).length ? kids(p).reduce((t, k) => t + demLa(k), 0) : 1);
  const svg = $("#quatSvg"), R = !gocQuat && !chi ? 180 : 196, NS = "http://www.w3.org/2000/svg";
  svg.innerHTML = "";
  const mk = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
  const P = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
  const quat = (r0, r1, a0, a1) => {
    if (a1 - a0 >= Math.PI * 2 - 1e-6) a1 = a0 + Math.PI * 2 - 1e-4;
    const l = a1 - a0 > Math.PI ? 1 : 0, [x0, y0] = P(r1, a0), [x1, y1] = P(r1, a1), [x2, y2] = P(r0, a1), [x3, y3] = P(r0, a0);
    return `M${x0},${y0}A${r1},${r1} 0 ${l} 1 ${x1},${y1}L${x2},${y2}A${r0},${r0} 0 ${l} 0 ${x3},${y3}Z`;
  };
  // các vòng: danh sách {p, a0, a1, muc}
  const o = [];
  let tam, mucMax;
  if (!gocQuat && !chi) {
    tam = data.thanhVien.find((p) => p.doi === 1);
    const d2 = data.thanhVien.filter((p) => p.doi === 2), b = (Math.PI * 2) / d2.length;
    d2.forEach((p, i) => o.push({ p, a0: i * b, a1: (i + 1) * b, muc: 1 }));
    const goc = data.thanhVien.filter((p) => p.doi === 3), tong = goc.reduce((t, p) => t + demLa(p), 0);
    let a = 0; goc.forEach((p) => { const a1 = a + (demLa(p) / tong) * Math.PI * 2; chia(p, a, a1, 2); a = a1; });
  } else {
    tam = gocQuat ? byId[gocQuat] : data.thanhVien.find((p) => p.doi === 3 && p.chi === chi);
    chiaCon(tam, 0, Math.PI * 2, 1);
  }
  function chia(p, a0, a1, muc) { o.push({ p, a0, a1, muc }); chiaCon(p, a0, a1, muc + 1); }
  function chiaCon(p, a0, a1, muc) { const ks = kids(p), t = demLa(p); let a = a0; ks.forEach((k) => { const b = a + ((a1 - a0) * demLa(k)) / t; chia(k, a, b, muc); a = b; }); }
  mucMax = Math.max(1, ...o.map((x) => x.muc));
  const r0 = mucMax > 5 ? 34 : 44;
  // Mỗi vòng (một đời) dùng MỘT hướng chữ và MỘT cỡ chữ cho đồng bộ:
  //  - theo vòng (ngang) nếu mọi ô trong vòng đủ rộng; ngược lại theo bán kính (dọc).
  // Độ dày mỗi vòng chia theo nhu cầu: vòng chữ dọc cần dày để đủ tên.
  const vong = {}; for (const x of o) (vong[x.muc] ??= []).push(x);
  const FS = 9.5, CW = 0.6; // cỡ chữ chuẩn, tỉ lệ bề rộng ký tự
  let day = {}; for (let m = 1; m <= mucMax; m++) day[m] = (R - r0) / mucMax;
  const banKinh = (m) => { let r = r0; for (let i = 1; i < m; i++) r += day[i]; return r; };
  let huong = {};
  for (let lap = 0; lap < 3; lap++) {
    const can = {};
    for (let m = 1; m <= mucMax; m++) {
      const rm = banKinh(m) + day[m] / 2, xs = vong[m] || [];
      const vua = xs.filter((x) => rm * (x.a1 - x.a0) >= tenNgan(x.p).length * FS * CW + 6).length;
      const ngang = xs.length > 0 && vua >= xs.length * 0.7;
      huong[m] = ngang ? "ngang" : "doc";
      const dai = Math.max(3, ...xs.map((x) => tenNgan(x.p).length));
      can[m] = ngang ? FS * 2.1 : Math.min(dai, 8) * FS * CW + 8;
    }
    const tong = Object.values(can).reduce((a, b) => a + b, 0);
    for (let m = 1; m <= mucMax; m++) day[m] = (can[m] * (R - r0)) / tong;
  }
  // cỡ chữ chung cho từng vòng
  const coChu = {};
  for (let m = 1; m <= mucMax; m++) {
    const xs = vong[m] || [], rm = banKinh(m) + day[m] / 2;
    if (huong[m] === "ngang") { const vua = xs.map((x) => (rm * (x.a1 - x.a0) - 6) / (tenNgan(x.p).length * CW)).sort((a, b) => a - b); coChu[m] = Math.max(7, Math.min(11, day[m] * 0.45, vua[Math.floor(vua.length * 0.5)])); }
    else {
      const dai = Math.max(3, ...xs.map((x) => tenNgan(x.p).length));
      const hep = xs.map((x) => rm * (x.a1 - x.a0)).sort((a, b) => a - b)[Math.floor(xs.length * 0.5)] || 10; // ô quá hẹp thì bỏ chữ
      coChu[m] = Math.max(6, Math.min(10.5, (day[m] - 6) / (dai * CW), hep * 0.85));
    }
  }
  const g = mk("g", {}); svg.appendChild(g);
  // tâm
  const c = mk("circle", { r: r0 - 1, class: "q-tam" });
  c.onclick = () => { if (!gocQuat) return moChiTiet(tam.id); const cha = byId[gocQuat].chaId; gocQuat = cha && byId[cha].doi >= 3 && hien(byId[cha]) && !(chi && byId[cha].chi !== chi) ? cha : null; veQuat(); };
  g.appendChild(c);
  const tt = mk("text", { class: "q-ten-tam", y: gocQuat ? -4 : -2 });
  tt.textContent = tam.doi === 1 ? "Cụ tổ" : tenNgan(tam); g.appendChild(tt);
  const t2 = mk("text", { class: "q-phu", y: 10 }); t2.textContent = gocQuat ? "↑ quay lại" : tam.doi === 1 ? "Phúc Kiều" : "Đời " + tam.doi; g.appendChild(t2);
  for (const x of o) {
    const ri = banKinh(x.muc), ro = ri + day[x.muc], p = x.p;
    const path = mk("path", { d: quat(ri, ro, x.a0, x.a1), fill: MAU_DOI[p.doi] || "#eee", class: "q-o" + (p.conSong ? " song" : "") });
    const tl = mk("title", {}); tl.textContent = p.ten + (khoangNam(p) ? " (" + khoangNam(p) + ")" : ""); path.appendChild(tl);
    path.onclick = () => { if (p.doi >= 3 && kids(p).length) { gocQuat = p.id; veQuat(); } else moChiTiet(p.id); };
    g.appendChild(path);
    // chữ
    const am = (x.a0 + x.a1) / 2, rm = (ri + ro) / 2, cung = rm * (x.a1 - x.a0), deg = (am * 180) / Math.PI, fs = coChu[x.muc];
    let ten = tenNgan(p);
    const [tx, ty] = P(rm, am);
    let quay, dong = [ten], co = fs;
    const tu = ten.split(" "), tuDai = Math.max(...tu.map((x) => x.length));
    if (huong[x.muc] === "ngang") {
      const lat = am > Math.PI / 2 && am < (Math.PI * 3) / 2; quay = lat ? deg + 180 : deg;
      if (cung < ten.length * fs * CW + 4) {
        // không đủ một dòng: thử xuống 2 dòng
        const c2 = Math.min(fs, (cung - 4) / (tuDai * CW), (ro - ri) / 2.3);
        if (tu.length < 2 || c2 < 5.5) continue;
        dong = [tu.slice(0, Math.ceil(tu.length / 2)).join(" "), tu.slice(Math.ceil(tu.length / 2)).join(" ")]; co = c2;
      }
    } else {
      quay = am > Math.PI ? deg + 90 : deg - 90;
      const dai = ro - ri - 4;
      if (ten.length * fs * CW > dai && tu.length >= 2) {
        // tên dài: xuống 2 dòng (mỗi dòng một phần tên) nếu ô đủ rộng
        const c2 = Math.min(10, dai / (tuDai * CW), cung / 2.4);
        if (c2 >= Math.max(5.5, fs * 0.8)) { dong = [tu.slice(0, Math.ceil(tu.length / 2)).join(" "), tu.slice(Math.ceil(tu.length / 2)).join(" ")]; co = c2; }
      }
      if (cung < co * 0.9 || co < 5.5) continue; // ô quá hẹp: chạm để phóng to
      dong = dong.map((d) => { const toiDa = Math.floor(dai / (co * CW)); return d.length > toiDa ? d.slice(0, Math.max(1, toiDa - 1)) + "…" : d; });
    }
    const t = mk("text", { x: tx, y: ty, transform: `rotate(${quay} ${tx} ${ty})`, class: "q-chu" + (p.doi === 8 ? " trang" : ""), "font-size": co.toFixed(1), "data-muc": x.muc });
    dong.forEach((d, i) => { const sp = mk("tspan", { x: tx, dy: i === 0 ? `${-(dong.length - 1) * 0.55}em` : "1.1em" }); sp.textContent = d; t.appendChild(sp); });
    g.appendChild(t);
  }
  // mỗi vòng một cỡ chữ duy nhất (lấy cỡ nhỏ nhất đọc được của vòng đó)
  const theoMuc = {};
  g.querySelectorAll("text.q-chu[data-muc]").forEach((t) => (theoMuc[t.dataset.muc] ||= []).push(t));
  Object.values(theoMuc).forEach((ds) => {
    const co = ds.map((t) => +t.getAttribute("font-size")).sort((a, b) => a - b);
    const chung = Math.max(co[0], co[Math.floor(co.length * 0.1)] * 0.999, 6);
    ds.forEach((t) => (+t.getAttribute("font-size") < chung - 0.01 ? t.remove() : t.setAttribute("font-size", chung.toFixed(1))));
  });
  // vạch ngăn đời 2 | đời 3 (không có quan hệ)
  if (!gocQuat && !chi) {
    g.appendChild(mk("circle", { r: banKinh(2), class: "q-ngan" }));
    // tên các chi ở vòng ngoài cùng
    o.filter((x) => x.muc === 2 && x.p.chi).forEach((x) => {
      const am = (x.a0 + x.a1) / 2, deg = (am * 180) / Math.PI, [tx, ty] = P(R + 10, am), lat = am > Math.PI / 2 && am < (Math.PI * 3) / 2;
      g.appendChild(mk("path", { d: `M${P(R + 3, x.a0)}A${R + 3},${R + 3} 0 0 1 ${P(R + 3, x.a1)}`, class: "q-cung-chi" }));
      const t = mk("text", { x: tx, y: ty, transform: `rotate(${lat ? deg + 180 : deg} ${tx} ${ty})`, class: "q-ten-chi" });
      t.textContent = x.p.chi.toUpperCase(); g.appendChild(t);
    });
  }
  // đường dẫn
  const dd = $("#duongDan"); dd.innerHTML = "";
  const chuoi = []; for (let x = gocQuat && byId[gocQuat]; x && x.doi >= 3; x = byId[x.chaId]) { chuoi.unshift(x); if (chi && x.chi === chi && !hien(byId[x.chaId] || {})) break; }
  const nut = (txt, f) => { const b = el("button", "", txt); b.onclick = f; dd.appendChild(b); };
  nut(chi ? chi : "Toàn họ", () => { gocQuat = null; veQuat(); });
  chuoi.forEach((x) => { dd.append(" › "); nut(tenNgan(x), () => { gocQuat = x.id; veQuat(); }); });
  if (gocQuat) { const b = el("button", "chi-tiet-nut", "ⓘ " + byId[gocQuat].ten); b.onclick = () => moChiTiet(gocQuat); dd.appendChild(b); }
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

/* ---------------- NGÀY GIỖ (âm lịch) ---------------- */
const THANG_AM = { "giêng": 1, "chạp": 12 };
function docNgayGio(t) {
  const m = (t || "").match(/(\d+)\s*(?:\/|tháng)\s*(\d+|giêng|chạp)/i);
  if (!m) return null;
  return { ngay: +m[1], thang: THANG_AM[m[2].toLowerCase()] || +m[2] };
}
const tenThangAm = (t) => (t === 1 ? "Giêng" : t === 12 ? "Chạp" : t);
const THU = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

/* Lịch điện thoại: âm lịch không lặp được trong file lịch, nên tính sẵn ngày dương cho ${SO_NAM_LICH} năm tới */
const SO_NAM_LICH = 10;
function taoLichGio(ds) {
  const pad = (n) => String(n).padStart(2, "0"), ngay = (d) => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  const bo = (t) => String(t).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const gap = (t) => t.match(/.{1,70}/gu).join("\r\n ");
  const namAm = AmLich.duongSangAm(new Date().getDate(), new Date().getMonth() + 1, new Date().getFullYear()).nam;
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Gia pha dong ho Nguyen//Ngay gio//VI", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Ngày giỗ họ Nguyễn", "X-WR-TIMEZONE:Asia/Ho_Chi_Minh"];
  const dau = ngay(new Date()) + "T000000Z";
  ds.forEach(({ p, g }) => {
    for (let n = namAm; n < namAm + SO_NAM_LICH; n++) {
      const d = AmLich.amSangDuong(g.ngay, g.thang, n); if (!d || d < new Date(new Date().toDateString())) continue;
      const sau = new Date(d); sau.setDate(sau.getDate() + 1);
      const tieuDe = (p.doi === 1 ? "Giỗ tổ: " : "Giỗ ") + p.ten;
      const moTa = `Ngày ${g.ngay} tháng ${tenThangAm(g.thang)} âm lịch năm ${AmLich.tenNam(n)}` + (p.doi ? ` — Đời ${SO_DOI[p.doi]}` : "") + (p.chi ? " · " + p.chi : "");
      L.push("BEGIN:VEVENT", `UID:gio-${p.id}-${n}@gpdh.nguyen`, "DTSTAMP:" + dau, "DTSTART;VALUE=DATE:" + ngay(d), "DTEND;VALUE=DATE:" + ngay(sau),
        gap("SUMMARY:" + bo(tieuDe)), gap("DESCRIPTION:" + bo(moTa)), "TRANSP:TRANSPARENT",
        "BEGIN:VALARM", "ACTION:DISPLAY", gap("DESCRIPTION:Ngày mai " + bo(tieuDe)), "TRIGGER:-PT15H", "END:VALARM",
        "END:VEVENT");
    }
  });
  L.push("END:VCALENDAR");
  return L.join("\r\n");
}
function taiLich(ds, ten) {
  const blob = new Blob([taoLichGio(ds)], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = ten + ".ics";
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

function veNgayGio() {
  const s = $("#ngay-gio"); s.innerHTML = "";
  const nay = new Date(); nay.setHours(0, 0, 0, 0);
  const am = AmLich.duongSangAm(nay.getDate(), nay.getMonth() + 1, nay.getFullYear());
  s.appendChild(el("h2", "", "NGÀY GIỖ SẮP TỚI"));
  s.appendChild(el("p", "hom-nay", `Hôm nay: ${THU[nay.getDay()]}, ${nay.toLocaleDateString("vi-VN")} — tức ngày ${am.ngay} tháng ${tenThangAm(am.thang)}${am.nhuan ? " (nhuận)" : ""} năm ${AmLich.tenNam(am.nam)}`));
  const ds = [];
  data.thanhVien.forEach((p) => {
    const g = docNgayGio(p.ngayGio); if (!g) return;
    let d = AmLich.amSangDuong(g.ngay, g.thang, am.nam);
    if (!d || d < nay) d = AmLich.amSangDuong(g.ngay, g.thang, am.nam + 1);
    ds.push({ p, g, d, con: Math.round((d - nay) / 864e5) });
  });
  ds.sort((a, b) => a.d - b.d);
  const hop = el("div", "them-lich");
  const nut = el("button", "nut-lich", "📅 Thêm tất cả ngày giỗ vào lịch điện thoại");
  nut.onclick = () => taiLich(ds, "ngay-gio-ho-nguyen");
  hop.append(nut, el("p", "", `Tải file lịch gồm ${ds.length} ngày giỗ trong ${SO_NAM_LICH} năm tới (đã đổi từ âm lịch sang dương lịch), mỗi ngày có nhắc trước 1 ngày lúc 9 giờ sáng. Mở file vừa tải để thêm vào Lịch trên iPhone, hoặc Google Lịch trên Android.`));
  s.appendChild(hop);
  const ul = el("ul", "ds-gio");
  ds.forEach(({ p, g, d, con }) => {
    const li = el("li", con <= 7 ? "gan" : con <= 30 ? "sap" : "");
    const lich = el("div", "to-lich");
    lich.append(el("small", "", "Tháng " + tenThangAm(g.thang)), el("b", "", g.ngay), el("small", "", "âm lịch"));
    const nd = el("div", "nd");
    const ten = lienKet(p); ten.classList.add("ten-gio"); ten.onclick = () => moChiTiet(p.id);
    nd.appendChild(ten);
    const phu = [p.doi === 1 ? "Cụ tổ — Giỗ tổ dòng họ" : "Đời " + SO_DOI[p.doi], p.chi, khoangNam(p)].filter(Boolean).join(" · ");
    nd.appendChild(el("div", "phu", phu));
    nd.appendChild(el("div", "duong", `${THU[d.getDay()]}, ${d.toLocaleDateString("vi-VN")} (dương lịch)`));
    const dem = el("div", "dem", con === 0 ? "Hôm nay" : con === 1 ? "Ngày mai" : "Còn " + con + " ngày");
    const mot = el("button", "nut-lich nho", "📅"); mot.title = "Thêm ngày giỗ này vào lịch"; mot.onclick = () => taiLich([{ p, g }], "gio-" + p.id);
    dem.appendChild(mot);
    li.append(lich, nd, dem);
    ul.appendChild(li);
  });
  s.appendChild(ul);
  const thieu = data.thanhVien.filter((p) => !p.conSong && !docNgayGio(p.ngayGio));
  if (thieu.length) {
    s.appendChild(el("h3", "", `Chưa có ngày giỗ (${thieu.length} người)`));
    s.appendChild(el("p", "ghi-gio", "Ai biết ngày giỗ, xin bấm vào tên rồi chọn “Gửi yêu cầu cập nhật” để bổ sung."));
    const w = el("div", "thieu-gio");
    thieu.forEach((p) => { const a = lienKet(p); a.onclick = () => moChiTiet(p.id); w.appendChild(a); });
    s.appendChild(w);
  }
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
