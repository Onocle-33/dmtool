(function () {
    'use strict';

    const ent = [];
    const matchLogs = [];
    const LOG_PER_IMAGE = 20; // 1画像あたりの最大試合数（超えたら自動分割）

    const snd = new Audio("sound/剣で斬る6.mp3");
    const snd2 = new Audio("sound/重力魔法1.mp3");
    const snd3 = new Audio("sound/魔法陣を展開.mp3");

    function entry() {
        let decks1 = document.getElementById("decks").value;
        let names1 = document.getElementById("names").value;
        if (ent.length >= 1) {
            ent.push(["$" + decks1, names1, "t"]);
        } else {
            ent.push([decks1, names1, "t"]);
        }

        //console.log(ent)
        list();
        return;
    }

    function dld() {
        const reader = new FileReader();
        const blob = new Blob(ent, { type: "text" });
        reader.readAsText(blob);

        reader.onload = function () {
            const url = URL.createObjectURL(blob);
            var anchor = document.createElement('a');
            anchor.download = "entry.dat";
            anchor.href = url;
            anchor.click();
            return;
        };
    }

    function inports() {
        const input = document.querySelector(".input");
        let files = input.files;
        console.log(files);
        if (files.length != 1) {
            return;
        }
        const blob = new Blob(files, { type: 'dat' });
        const reader = new FileReader();
        reader.readAsText(blob);
        reader.onload = function () {
            let file_type = files[0].type;
            console.log(file_type);
            if (file_type != "") {
                return;
            }
            let res = (reader.result.split("$"));
            ent.splice(0);
            for (let i = 0; i < res.length; i++) {
                let res2 = res[i].split(",");
                if (i >= 1) {
                    res2[0] = "$" + res2[0];
                }
                //console.log(res2)
                ent.push(res2);
            }

            //console.log(ent);
            list();
        };

        return;
    }

    function list() {
        let res = "";
        if (ent.length >= 1) {
            res = res + "<table border='2' id='tb'>";
            res = res + "<tr>";
            res = res + "<th>デッキ名</th>";
            res = res + "<th>持ち主</th>";
            res = res + "<th>抽選</th>";
            res = res + "<th></th>";
            res = res + "<th></th>";
            res = res + "</tr>";
            for (let i = 0; i < ent.length; i++) {
                res = res + "<tr id='ls'>";
                let cut = ent[i][0].substr(ent[i][0].indexOf('$') + 1);
                res = res + "<td>" + cut + "</td>";
                res = res + "<td>" + ent[i][1] + "</td>";
                res = res + "<td><input type='checkbox' id='chk" + i + "'";
                if (ent[i][2] == "t") {
                    res = res + " checked=1";
                }
                res = res + " onchange='chk()'></td>";
                res = res + "<td><input type='button' id='" + i + "' value='上へ移動' onclick='up(" + i + ")'><br><input type='button' id='" + i + "' value='下へ移動' onclick='down(" + i + ")'></td>";
                res = res + "<td><input type='button' id='" + i + "' value='削除' onclick='del(" + i + ")'></td>";
                res = res + "</tr>";
            }
            res = res + "</table>";
        }
        if (ent.length > 0) {
            document.getElementById("list").className = "active";
        } else {
            document.getElementById("list").className = "hide";
        }
        document.getElementById("list").innerHTML = res;
    }

    function del(id) {
        let res = window.confirm("削除しますか？\nこの操作は取り消せません。");
        if (!res) {
            return;
        }
        ent.splice(id, 1);
        if (ent.length < 1) {
            list();
            return;
        }
        if (ent[0][0].indexOf("$") >= 0) {
            let cut = ent[0][0].substr(ent[0][0].indexOf('$') + 1);
            ent[0][0] = cut;
        }

        list();
        return;
    }

    function up(id) {
        if (id <= 0) {
            return;
        }
        let wk;
        for (let i = 0; i < ent[id].length; i++) {
            wk = ent[id][i];
            ent[id][i] = ent[id - 1][i];
            ent[id - 1][i] = wk;
        }
        list();
        return;
    }

    function down(id) {
        if (id >= ent.length - 1) {
            return;
        }
        let wk;
        for (let i = 0; i < ent[id].length; i++) {
            wk = ent[id][i];
            ent[id][i] = ent[id + 1][i];
            ent[id + 1][i] = wk;
        }
        list();
        return;
    }

    function chk() {
        for (let i = 0; i < ent.length; i++) {
            if (document.getElementById("chk" + i).checked) {
                ent[i][2] = "t";
            } else {
                ent[i][2] = "f";
            }
        }
        return;
    }

    function chg(r) {
        const pages = [];
        pages.push(["tab1", "sc"]);
        pages.push(["tab2", "log"]);
        pages.push(["tab3", "music"]);

        for (let i = 0; i < pages.length; i++) {
            let res1 = "off";
            let res2 = "hide";
            if (i == r) {
                res1 = "on";
                res2 = "active";
            }
            document.getElementById(pages[i][0]).className = res1;
            document.getElementById(pages[i][1]).className = res2;
        }
        if (r === 1) {
            renderLogs();
        }
        return;
    }

    function battle() {
        if (ent.length < 1) {
            return;
        }
        chk();
        let res1 = 0;
        let res2 = 1;
        const table1 = [];
        const table2 = [];
        for (let i = 0; i < ent.length; i++) {
            if (ent[i][2] == "t") {
                table1.push([ent[i][0].substr(ent[i][0].indexOf('$') + 1), ent[i][1]]);
            }
        }
        if (table1.length < 2) {
            return;
        }
        res1 = Math.floor(Math.random() * table1.length);
        console.log("res1:" + res1);
        let j = 0;
        for (let i = 0; i < ent.length; i++) {
            if (ent[i][2] == "t") {
                if (j != res1) {
                    table2.push([ent[i][0].substr(ent[i][0].indexOf('$') + 1), ent[i][1]]);
                }
                j = j + 1;
            }
        }
        console.log(table1);
        console.log(table2);
        res2 = Math.floor(Math.random() * table2.length);
        console.log("res2:" + res2);
        console.log(table1[res1][0] + "-from:" + table1[res1][1] + " - VS - " + table2[res2][0] + "-from:" + table2[res2][1]);

        const p1Raw = document.getElementById("pl1").value;
        const p2Raw = document.getElementById("pl2").value;
        const p1Name = p1Raw.trim() || "P1";
        const p2Name = p2Raw.trim() || "P2";

        // メモリ上へ対戦ログを記録
        matchLogs.push({
            id: Date.now() + Math.random(),
            p1Name: p1Name,
            p1Deck: table1[res1][0],
            p1Builder: table1[res1][1],
            p2Name: p2Name,
            p2Deck: table2[res2][0],
            p2Builder: table2[res2][1],
            first: "",  // "" | "p1" | "p2"
            winner: ""  // "" | "p1" | "p2" | "draw"
        });
        renderLogs();

        document.getElementById("u1").innerText = p1Raw;
        document.getElementById("u2").innerText = p2Raw;
        document.getElementById("d1").innerText = "【" + table1[res1][0] + "】";
        document.getElementById("d2").innerText = "【" + table2[res2][0] + "】";
        document.getElementById("c1").innerText = "builder\n≪" + table1[res1][1] + "≫";
        document.getElementById("c2").innerText = "builder\n≪" + table2[res2][1] + "≫";
        document.getElementById("page1").className = "hide";
        document.getElementById("page2").className = "active";
        document.getElementById("vs").className = "active";
        document.getElementById("vss").className = "active";
        document.getElementById("den").className = "active";
        document.getElementById("card").className = "active";
        document.getElementById("user").className = "active";
        document.getElementById("deck").className = "active";
        document.getElementById("d1").className = "active";
        document.getElementById("d2").className = "active";
        document.getElementById("c1").className = "active";
        document.getElementById("c2").className = "active";
        document.getElementById("cr").className = "active";
        document.getElementById("boxs").className = "active";
        document.getElementById("box1").className = "active";
        document.getElementById("box2").className = "active";
        document.getElementById("return").className = "active";
        snd.loop = false;
        snd2.loop = false;
        snd3.loop = false;
        if (document.getElementById("sound").checked) {
            snd.play();
            snd2.play();
            snd3.play();
        }
        return;
    }

    function reset() {
        document.getElementById("page1").className = "active";
        document.getElementById("page2").className = "hide";
        document.getElementById("vs").className = "hide";
        document.getElementById("vss").className = "hide";
        document.getElementById("den").className = "hide";
        document.getElementById("card").className = "hide";
        document.getElementById("user").className = "hide";
        document.getElementById("deck").className = "hide";
        document.getElementById("d1").className = "hide";
        document.getElementById("d2").className = "hide";
        document.getElementById("c1").className = "hide";
        document.getElementById("c2").className = "hide";
        document.getElementById("cr").className = "hide";
        document.getElementById("boxs").className = "hide";
        document.getElementById("box1").className = "hide";
        document.getElementById("box2").className = "hide";
        document.getElementById("return").className = "hide";
    }

    /* === ログ機能 === */
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&")
            .replace(/</g, "<")
            .replace(/>/g, ">")
            .replace(/"/g, "\"");
    }

    function renderLogs() {
        const container = document.getElementById("log");
        if (!container) {
            return;
        }

        if (matchLogs.length === 0) {
            container.innerHTML = "<div class='log-empty'>対戦ログはまだありません。「対戦開始」で抽選すると自動で記録されます。</div>";
            return;
        }

        const totalPages = Math.ceil(matchLogs.length / LOG_PER_IMAGE);
        const pageNote = totalPages > 1 ? `（出力時: ${totalPages}枚に自動分割）` : "";

        let html = "";
        html += "<div id='log-toolbar'>";
        html += `<span>記録数: <strong>${matchLogs.length}</strong>試合 ${pageNote}</span>`;
        html += "<button type='button' id='log-export-btn' onclick='exportLogImages()'>ログを画像出力</button>";
        html += "</div>";

        html += "<table id='log-table'>";
        html += "<tr>";
        html += "<th>No.</th>";
        html += "<th>P1 / デッキ</th>";
        html += "<th>P2 / デッキ</th>";
        html += "<th>先攻</th>";
        html += "<th>勝敗</th>";
        html += "<th>操作</th>";
        html += "</tr>";

        for (let i = 0; i < matchLogs.length; i++) {
            const log = matchLogs[i];
            const p1Short = escapeHtml(log.p1Name);
            const p2Short = escapeHtml(log.p2Name);

            html += "<tr>";
            html += `<td>${i + 1}</td>`;
            html += `<td>${p1Short}：【${escapeHtml(log.p1Deck)}】</td>`;
            html += `<td>${p2Short}：【${escapeHtml(log.p2Deck)}】</td>`;

            // 先攻選択
            html += `<td><select onchange='updateLogField(${i}, "first", this.value)'>`;
            html += `<option value=''${log.first === "" ? " selected" : ""}>未入力</option>`;
            html += `<option value='p1'${log.first === "p1" ? " selected" : ""}>${p1Short}先攻</option>`;
            html += `<option value='p2'${log.first === "p2" ? " selected" : ""}>${p2Short}先攻</option>`;
            html += "</select></td>";

            // 勝敗選択
            html += `<td><select onchange='updateLogField(${i}, "winner", this.value)'>`;
            html += `<option value=''${log.winner === "" ? " selected" : ""}>未入力</option>`;
            html += `<option value='p1'${log.winner === "p1" ? " selected" : ""}>${p1Short}勝</option>`;
            html += `<option value='p2'${log.winner === "p2" ? " selected" : ""}>${p2Short}勝</option>`;
            html += `<option value='draw'${log.winner === "draw" ? " selected" : ""}>引分</option>`;
            html += "</select></td>";

            // 削除ボタン
            html += `<td><button type='button' onclick='deleteLog(${i})'>削除</button></td>`;
            html += "</tr>";
        }

        html += "</table>";
        container.innerHTML = html;
    }

    function updateLogField(index, field, value) {
        if (!matchLogs[index]) {
            return;
        }
        matchLogs[index][field] = value;
    }

    function deleteLog(index) {
        const res = window.confirm(`No.${index + 1} の対戦ログを削除しますか？\nこの操作は取り消せません。`);
        if (!res) {
            return;
        }
        matchLogs.splice(index, 1);
        renderLogs();
    }

    /* === 画像出力（1行レイアウト・自動分割） === */
    function exportLogImages() {
        if (matchLogs.length === 0) {
            window.alert("出力する対戦ログがありません。");
            return;
        }

        const totalPages = Math.ceil(matchLogs.length / LOG_PER_IMAGE);
        const today = new Date();
        const dateStr = `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, "0")}/${String(today.getDate()).padStart(2, "0")}`;

        for (let page = 0; page < totalPages; page++) {
            const startIdx = page * LOG_PER_IMAGE;
            const chunk = matchLogs.slice(startIdx, startIdx + LOG_PER_IMAGE);
            const dataUrl = drawLogCanvas(chunk, startIdx, page + 1, totalPages, dateStr);
            const fileName = totalPages === 1
                ? "dmtool_log.png"
                : `dmtool_log_${page + 1}.png`;

            // 複数枚ダウンロード時のブラウザ制限を避けるため少し遅延させる
            setTimeout(() => {
                const anchor = document.createElement("a");
                anchor.download = fileName;
                anchor.href = dataUrl;
                anchor.click();
            }, page * 250);
        }
    }

    function drawLogCanvas(chunk, startIdx, pageNum, totalPages, dateStr) {
        const width = 1160;
        const padX = 24;
        const headerH = 62;
        const colHeaderH = 36;
        const rowH = 44;
        const footerH = 26;
        const height = headerH + colHeaderH + (chunk.length * rowH) + footerH;

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");

        // 背景
        ctx.fillStyle = "#f4f9fc";
        ctx.fillRect(0, 0, width, height);

        // タイトル帯
        ctx.fillStyle = "#1c4f73";
        ctx.fillRect(0, 0, width, headerH);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 24px sans-serif";
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        const title = totalPages > 1
            ? `DM 対戦ログ (${pageNum} / ${totalPages})`
            : "DM 対戦ログ";
        ctx.fillText(title, padX, headerH / 2);

        ctx.font = "15px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(`${dateStr}  |  全${matchLogs.length}試合`, width - padX, headerH / 2);

        // 列定義（合計 = 1112px）
        const cols = [
            { label: "No.", width: 60, align: "center" },
            { label: "プレイヤー1", width: 150, align: "left" },
            { label: "P1デッキ", width: 256, align: "left" },
            { label: "プレイヤー2", width: 150, align: "left" },
            { label: "P2デッキ", width: 256, align: "left" },
            { label: "先攻", width: 120, align: "center" },
            { label: "勝敗", width: 120, align: "center" }
        ];

        // 列ヘッダー描画
        let y = headerH;
        ctx.fillStyle = "#2a78ab";
        ctx.fillRect(padX, y, width - padX * 2, colHeaderH);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15px sans-serif";

        let x = padX;
        for (const col of cols) {
            const textX = col.align === "center" ? x + col.width / 2 : x + 10;
            ctx.textAlign = col.align;
            ctx.fillText(col.label, textX, y + colHeaderH / 2, col.width - 16);
            x += col.width;
        }

        // 行描画
        y += colHeaderH;
        for (let i = 0; i < chunk.length; i++) {
            const log = chunk[i];
            const no = startIdx + i + 1;

            // ゼブラ背景
            ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#e9f3f8";
            ctx.fillRect(padX, y, width - padX * 2, rowH);

            // 下罫線
            ctx.strokeStyle = "#b8d2e2";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(padX, y + rowH);
            ctx.lineTo(width - padX, y + rowH);
            ctx.stroke();

            const firstText = log.first === "p1" ? `${log.p1Name}`
                : log.first === "p2" ? `${log.p2Name}`
                : "-";
            const winnerText = log.winner === "p1" ? `${log.p1Name} 勝`
                : log.winner === "p2" ? `${log.p2Name} 勝`
                : log.winner === "draw" ? "引分"
                : "-";

            const values = [
                String(no),
                log.p1Name,
                log.p1Deck,
                log.p2Name,
                log.p2Deck,
                firstText,
                winnerText
            ];

            x = padX;
            for (let c = 0; c < cols.length; c++) {
                const col = cols[c];
                const textX = col.align === "center" ? x + col.width / 2 : x + 10;
                ctx.textAlign = col.align;

                if (c === 6 && (log.winner === "p1" || log.winner === "p2")) {
                    ctx.fillStyle = "#b8326a";
                    ctx.font = "bold 14px sans-serif";
                } else {
                    ctx.fillStyle = "#1b2b34";
                    ctx.font = "14px sans-serif";
                }
                ctx.fillText(values[c], textX, y + rowH / 2, col.width - 16);

                // 縦罫線
                if (c < cols.length - 1) {
                    ctx.strokeStyle = "#d5e4ed";
                    ctx.beginPath();
                    ctx.moveTo(x + col.width, y);
                    ctx.lineTo(x + col.width, y + rowH);
                    ctx.stroke();
                }
                x += col.width;
            }
            y += rowH;
        }

        // 外枠
        ctx.strokeStyle = "#2a78ab";
        ctx.lineWidth = 2;
        ctx.strokeRect(padX, headerH, width - padX * 2, colHeaderH + chunk.length * rowH);

        // フッター
        ctx.fillStyle = "#5a7485";
        ctx.font = "11px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText("Generated by dmtool", width - padX, height - footerH / 2);

        return canvas.toDataURL("image/png");
    }
    // HTMLのonclick / onchangeから呼び出す関数をグローバルに公開
    window.entry = entry;
    window.dld = dld;
    window.inports = inports;
    window.del = del;
    window.up = up;
    window.down = down;
    window.chk = chk;
    window.chg = chg;
    window.battle = battle;
    window.reset = reset;
    window.updateLogField = updateLogField;
    window.deleteLog = deleteLog;
    window.exportLogImages = exportLogImages;

})();
