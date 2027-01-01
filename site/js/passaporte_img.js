/* WorkTech | imagem do passaporte (1080 x 1350) para baixar e compartilhar
   Usada no início e na página Participe.
   PassaporteImg.gerar(visitados, nome) devolve a imagem PNG (data URL).
   PassaporteImg.baixar(visitados, nome) baixa o arquivo passaporte_worktech.png. */
(function () {
  "use strict";
  const logo = new Image();
  const pronto = new Promise((ok) => { logo.onload = ok; logo.onerror = ok; });
  logo.src = window.WT_LOGO || "img/logo-plano.png";
  // o nome entra na imagem só se passar no filtro de palavras
  const nomeSeguro = (n) => { n = String(n || "").replace(/\s+/g, " ").trim().slice(0, 24); return n && window.Moderacao && !Moderacao.nomePermitido(n) ? "" : n; };

  function quebrarLinhas(g, texto, largura) {
    const palavras = texto.split(" "), linhas = [];
    let atual = "";
    palavras.forEach((p) => { const t = atual ? atual + " " + p : p; if (g.measureText(t).width > largura && atual) { linhas.push(atual); atual = p; } else atual = t; });
    if (atual) linhas.push(atual);
    return linhas;
  }
  // quadrado de cantos levemente arredondados, centrado em (0, 0): o mesmo padrão dos botões do site
  function quadrado(g, R, r) {
    g.beginPath();
    g.moveTo(-R + r, -R); g.lineTo(R - r, -R); g.quadraticCurveTo(R, -R, R, -R + r);
    g.lineTo(R, R - r); g.quadraticCurveTo(R, R, R - r, R);
    g.lineTo(-R + r, R); g.quadraticCurveTo(-R, R, -R, R - r);
    g.lineTo(-R, -R + r); g.quadraticCurveTo(-R, -R, -R + r, -R);
    g.closePath();
  }
  function imagemPassaporte(visitados, nomeDigitado) {
    const W = 1080, H = 1350, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    const fundo = g.createLinearGradient(0, 0, W, H);
    fundo.addColorStop(0, "#081a45"); fundo.addColorStop(1, "#050608");
    g.fillStyle = fundo; g.fillRect(0, 0, W, H);
    // moldura pontilhada, como a página de um passaporte
    g.strokeStyle = "rgba(157,184,255,.35)"; g.lineWidth = 3; g.setLineDash([14, 12]);
    g.beginPath(); g.roundRect ? g.roundRect(40, 40, W - 80, H - 80, 0) : g.rect(40, 40, W - 80, H - 80); g.stroke(); g.setLineDash([]);
    if (logo.complete && logo.naturalWidth) { const lw = 260; g.drawImage(logo, 90, 90, lw, lw * logo.naturalHeight / logo.naturalWidth); }
    g.textAlign = "right"; g.fillStyle = "#9db8ff"; g.font = "700 30px Archivo, 'Segoe UI', sans-serif";
    g.fillText("PASSAPORTE", W - 90, 130);
    g.font = "800 64px Archivo, 'Segoe UI', sans-serif";
    const w2 = g.measureText("Tech").width;
    g.fillStyle = "#2f63e0"; g.fillText("Tech", W - 90, 200); g.fillStyle = "#fff"; g.fillText("Work", W - 90 - w2, 200);
    const nome = String(nomeDigitado || "").trim();
    g.textAlign = "left"; g.fillStyle = "#aab3c5"; g.font = "500 30px Archivo, 'Segoe UI', sans-serif";
    g.fillText(nome ? "Visitante" : "Percurso do WorkTech", 90, 300);
    g.fillStyle = "#fff"; g.font = "800 50px Archivo, 'Segoe UI', sans-serif";
    g.fillText(nome || "Colégio Plano", 90, 360);
    // 9 carimbos em 3 x 3
    const col = [250, 540, 830], lin = [495, 735, 975], R = 80;
    WT.estandes.forEach((e, i) => {
      const x = col[i % 3], y = lin[Math.floor(i / 3)], feito = visitados.includes(e.n);
      g.save(); g.translate(x, y);
      if (feito) {
        g.rotate(-0.1);
        g.fillStyle = "#13245a"; quadrado(g, R, 12); g.fill();
        g.strokeStyle = "#2f63e0"; g.lineWidth = 10; quadrado(g, R, 12); g.stroke();
        g.strokeStyle = "rgba(157,184,255,.6)"; g.lineWidth = 3; quadrado(g, R - 16, 6); g.stroke();
        g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "800 52px Archivo, 'Segoe UI', sans-serif"; g.fillText(String(e.n).padStart(2, "0"), 0, 6);
        g.fillStyle = "#9db8ff"; g.font = "700 18px 'JetBrains Mono', Consolas, monospace"; g.fillText("VISITADO", 0, 38);
      } else {
        g.strokeStyle = "#3a4762"; g.lineWidth = 4; g.setLineDash([12, 10]); quadrado(g, R, 12); g.stroke(); g.setLineDash([]);
        g.fillStyle = "#5a6272"; g.textAlign = "center"; g.font = "800 52px Archivo, 'Segoe UI', sans-serif"; g.fillText(String(e.n).padStart(2, "0"), 0, 18);
      }
      g.restore();
      g.textAlign = "center"; g.fillStyle = feito ? "#e2e7f2" : "#6f7a90"; g.font = "600 22px Archivo, 'Segoe UI', sans-serif";
      quebrarLinhas(g, e.curto, 260).slice(0, 2).forEach((l, k) => g.fillText(l, x, y + R + 34 + k * 26));
    });
    // progresso
    const n = visitados.length, total = WT.estandes.length;
    g.fillStyle = "#1a2232"; g.fillRect(90, 1215, W - 180, 14);
    g.fillStyle = "#2f63e0"; g.fillRect(90, 1215, (W - 180) * n / total, 14);
    g.textAlign = "left"; g.fillStyle = "#fff"; g.font = "700 30px Archivo, 'Segoe UI', sans-serif";
    g.fillText(n === total ? "Percurso completo! 9 de 9 estandes" : n + " de " + total + " estandes visitados", 90, 1196);
    g.textAlign = "center"; g.fillStyle = "#aab3c5"; g.font = "500 24px Archivo, 'Segoe UI', sans-serif";
    g.fillText("Colégio Plano | Curso Técnico em Informática", W / 2, 1275);
    return c.toDataURL("image/png");
  }

  // Modelo com circuitos: cores do site (preto, branco e azul), circuitos no fundo e cantos retos
  function circuitos(g, x0, y0, esc, espelhar) {
    g.save(); g.translate(x0, y0); if (espelhar) { g.scale(-esc, esc); } else { g.scale(esc, esc); }
    g.strokeStyle = "#1b3a86"; g.lineWidth = 2.4; g.lineJoin = "round";
    [[600,60,420,60,380,100,260,100],[600,140,470,140,430,180,330,180,300,210],[600,250,500,250,460,290,360,290],[600,330,440,330,400,370,280,370,250,400],[600,420,520,420,480,460,380,460],[520,0,520,40,480,80],[560,500,560,470,530,440]].forEach((p) => {
      g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke();
    });
    g.fillStyle = "#2f63e0";
    [[260,100],[300,210],[360,290],[250,400],[380,460],[480,80],[530,440]].forEach((q) => { g.beginPath(); g.arc(q[0], q[1], 5.5, 0, Math.PI * 2); g.fill(); });
    g.restore();
  }
  function imagemCircuitos(visitados, nomeDigitado) {
    const W = 1080, H = 1350, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    const luz = g.createRadialGradient(W, 0, 0, W, 0, 900);
    luz.addColorStop(0, "rgba(47,99,224,.30)"); luz.addColorStop(1, "rgba(47,99,224,0)");
    g.fillStyle = luz; g.fillRect(0, 0, W, H);
    circuitos(g, W - 760, -20, 1.3, false);
    circuitos(g, 620, H - 520, 1.05, true);
    if (logo.complete && logo.naturalWidth) { const lw = 240; g.drawImage(logo, 90, 96, lw, lw * logo.naturalHeight / logo.naturalWidth); }
    g.textAlign = "right"; g.fillStyle = "#9db8ff"; g.font = "700 30px Archivo, 'Segoe UI', sans-serif";
    g.fillText("Passaporte", W - 90, 130);
    g.font = "900 70px Archivo, 'Segoe UI', sans-serif";
    const w2 = g.measureText("Tech").width;
    g.fillStyle = "#2f63e0"; g.fillText("Tech", W - 90, 206); g.fillStyle = "#fff"; g.fillText("Work", W - 90 - w2, 206);
    const nome = String(nomeDigitado || "").trim();
    g.textAlign = "left"; g.fillStyle = "#aab3c5"; g.font = "500 30px Archivo, 'Segoe UI', sans-serif";
    g.fillText(nome ? "Visitante" : "Percurso do WorkTech", 90, 300);
    g.fillStyle = "#fff"; g.font = "800 54px Archivo, 'Segoe UI', sans-serif";
    g.fillText(nome || "Colégio Plano", 90, 362);
    const col = [250, 540, 830], lin = [495, 735, 975], R = 80;
    WT.estandes.forEach((e, i) => {
      const x = col[i % 3], y = lin[Math.floor(i / 3)], feito = visitados.includes(e.n);
      g.save(); g.translate(x, y);
      if (feito) {
        g.fillStyle = "#2f63e0"; g.fillRect(-R, -R, R * 2, R * 2);
        g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "900 56px Archivo, 'Segoe UI', sans-serif"; g.fillText(String(e.n).padStart(2, "0"), 0, 8);
        g.font = "700 20px Archivo, 'Segoe UI', sans-serif"; g.fillText("Visitado", 0, 44);
      } else {
        g.fillStyle = "#0b1224"; g.fillRect(-R, -R, R * 2, R * 2);
        g.strokeStyle = "#2a3a5e"; g.lineWidth = 3; g.strokeRect(-R, -R, R * 2, R * 2);
        g.fillStyle = "#56607a"; g.textAlign = "center"; g.font = "900 56px Archivo, 'Segoe UI', sans-serif"; g.fillText(String(e.n).padStart(2, "0"), 0, 20);
      }
      g.restore();
      g.textAlign = "center"; g.fillStyle = feito ? "#ffffff" : "#7a849a"; g.font = "600 22px Archivo, 'Segoe UI', sans-serif";
      quebrarLinhas(g, e.curto, 260).slice(0, 2).forEach((l, k) => g.fillText(l, x, y + R + 34 + k * 26));
    });
    const n = visitados.length, total = WT.estandes.length;
    g.fillStyle = "#1a2232"; g.fillRect(90, 1215, W - 180, 14);
    g.fillStyle = "#2f63e0"; g.fillRect(90, 1215, (W - 180) * n / total, 14);
    g.textAlign = "left"; g.fillStyle = "#fff"; g.font = "800 32px Archivo, 'Segoe UI', sans-serif";
    g.fillText(n === total ? "Percurso completo" : n + " de " + total + " estandes visitados", 90, 1194);
    g.textAlign = "center"; g.fillStyle = "#aab3c5"; g.font = "500 24px Archivo, 'Segoe UI', sans-serif";
    g.fillText("Colégio Plano | Curso Técnico em Informática", W / 2, 1282);
    return c.toDataURL("image/png");
  }
  // o modelo vem da configuração do site, escolhida na página do moderador
  function modeloAtual() { return (window.WT && WT.config && WT.config.modeloPassaporte === "circuitos") ? "circuitos" : "normal"; }
  function gerarImagem(visitados, nome, modelo) { return (modelo || modeloAtual()) === "circuitos" ? imagemCircuitos(visitados, nome) : imagemPassaporte(visitados, nome); }

  function baixar(visitados, nome) {
    const a = document.createElement("a");
    a.href = gerarImagem(visitados, nomeSeguro(nome));
    a.download = "passaporte_worktech.png";
    document.body.appendChild(a); a.click(); a.remove();
  }
  // Simulação de um story com o passaporte (interface genérica, sem marca de rede social)
  const CORACAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.8 4.3 7.3C19.5 16.4 12 21 12 21z" fill="none" stroke="#fff" stroke-width="2"/></svg>';
  const ENVIAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  function story(el, visitados, nome) {
    if (!el) return;
    if (!el.dataset.montado) {
      el.dataset.montado = "1";
      el.innerHTML = '<div class="story-tela"><div class="story-barras"><i class="cheia"></i><i class="andando"></i><i></i></div>' +
        '<div class="story-perfil"><span class="story-foto"></span><b class="story-nome">você</b><small>agora</small></div>' +
        '<img class="story-img" alt="Passaporte WorkTech compartilhado num story">' +
        '<span class="story-tag">#WorkTech</span>' +
        '<div class="story-base"><span>Enviar mensagem</span>' + CORACAO + ENVIAR + "</div></div>";
    }
    const n = nomeSeguro(nome);
    el.querySelector(".story-nome").textContent = n ? n.split(" ")[0].toLowerCase() : "você";
    try { el.querySelector(".story-img").src = gerarImagem(visitados, n); } catch (e) {}
  }

  window.PassaporteImg = { story: story, gerar: (v, n, m) => gerarImagem(v, nomeSeguro(n), m), baixar: baixar, pronto: pronto, nomeSeguro: nomeSeguro };
})();
