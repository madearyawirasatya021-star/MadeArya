
let contentChart = null;
let sentimentChart = null;

let analyzedFindings = [];

// FORMAT ANGKA
function formatNumber(number) {
    return Number(number).toLocaleString("id-ID");
}

// ==============================
// 1. STATISTIK KONTEN
// ==============================

function updateStats() {
    const like = Math.max(0, Number(document.getElementById("like").value) || 0);
    const komen = Math.max(0, Number(document.getElementById("komen").value) || 0);
    const share = Math.max(0, Number(document.getElementById("share").value) || 0);
    const favorit = Math.max(0, Number(document.getElementById("favorit").value) || 0);

    const data = [like, komen, share, favorit];

    document.getElementById("totalLike").textContent = formatNumber(like);
    document.getElementById("totalKomen").textContent = formatNumber(komen);
    document.getElementById("totalShare").textContent = formatNumber(share);
    document.getElementById("totalFavorit").textContent = formatNumber(favorit);

    if (contentChart) {
        contentChart.data.datasets[0].data = data;
        contentChart.update();
    } else {
        contentChart = new Chart(
            document.getElementById("contentChart"),
            {
                type: "bar",
                data: {
                    labels: ["Like", "Komentar", "Share", "Favorit"],
                    datasets: [{
                        label: "Jumlah Interaksi",
                        data: data,
                        backgroundColor: [
                            "#704db2",
                            "#9274c5",
                            "#b19bd7",
                            "#d0c2e8"
                        ],
                        borderRadius: 7
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                precision: 0
                            }
                        }
                    }
                }
            }
        );
    }

    localStorage.setItem("contentStats", JSON.stringify(data));
}

// ==============================
// 2. PREVIEW VIDEO TIKTOK
// ==============================

function previewVideo() {
    const url = document.getElementById("videoUrl").value.trim();

    const match = url.match(/\/video\/(\d+)/);

    if (!match) {
        alert("Link video TikTok tidak valid. Pastikan link merupakan link video.");
        return;
    }

    const videoId = match[1];

    document.getElementById("videoPreview").innerHTML = `
        <iframe
            src="https://www.tiktok.com/player/v1/${videoId}"
            allow="fullscreen"
            title="Preview Video TikTok">
        </iframe>
    `;

    localStorage.setItem("videoUrl", url);
}

// ==============================
// 3. ANALISIS SENTIMEN
// ==============================

function classifySentiment(comment) {
    const text = comment.toLowerCase();

    const positiveWords = [
        "bagus", "keren", "suka", "mantap",
        "hebat", "menarik", "terbaik",
        "bermanfaat", "jelas", "senang",
        "cantik", "luar biasa", "informatif",
        "mudah dipahami", "terima kasih"
    ];

    const negativeWords = [
        "jelek", "buruk", "bosan", "kecewa",
        "kurang", "tidak suka", "membosankan",
        "susah", "gagal", "lambat",
        "mengecewakan", "aneh", "tidak jelas",
        "tidak menarik"
    ];

    const positive = positiveWords.some(word => text.includes(word));
    const negative = negativeWords.some(word => text.includes(word));

    if (positive && !negative) {
        return "Positif";
    }

    if (negative && !positive) {
        return "Negatif";
    }

    return "Netral";
}

// ==============================
// 4. KELOMPOK TEMA
// ==============================

function classifyTheme(comment) {
    const text = comment.toLowerCase();

    const themes = [
        {
            name: "Kualitas Konten",
            keywords: [
                "video", "konten", "menarik",
                "bagus", "keren", "membosankan",
                "kualitas", "visual"
            ]
        },
        {
            name: "Informasi dan Edukasi",
            keywords: [
                "informasi", "edukasi", "bermanfaat",
                "penjelasan", "jelas", "belajar",
                "pengetahuan", "paham"
            ]
        },
        {
            name: "Kritik dan Saran",
            keywords: [
                "kurang", "sebaiknya", "saran",
                "kritik", "perbaiki", "ditingkatkan",
                "tidak sesuai", "harap"
            ]
        },
        {
            name: "Respons Audiens",
            keywords: [
                "suka", "senang", "terima kasih",
                "setuju", "bagus sekali", "mantap",
                "kecewa", "tidak suka"
            ]
        }
    ];

    for (const theme of themes) {
        if (theme.keywords.some(word => text.includes(word))) {
            return theme.name;
        }
    }

    return "Tanggapan Umum";
}

// ==============================
// 5. ANALISIS TEMUAN UTAMA
// ==============================

function analyzeFindings() {
   const input = document.getElementById("findingsInput").value;

const findings = input
    .split(/\r?\n/)
    .map(item => item.trim())
    .filter(item => item.length > 0);

    if (findings.length === 0) {
        alert("Masukkan temuan utama komentar terlebih dahulu.");
        return;
    }

    analyzedFindings = findings.map(comment => ({
        comment: comment,
        sentiment: classifySentiment(comment),
        theme: classifyTheme(comment)
    }));

    const positive = analyzedFindings.filter(
        item => item.sentiment === "Positif"
    ).length;

    const neutral = analyzedFindings.filter(
        item => item.sentiment === "Netral"
    ).length;

    const negative = analyzedFindings.filter(
        item => item.sentiment === "Negatif"
    ).length;

    // Tampilkan jumlah sentimen
    document.getElementById("positiveCount").textContent = positive;
    document.getElementById("neutralCount").textContent = neutral;
    document.getElementById("negativeCount").textContent = negative;

    // Tampilkan persentase
    document.getElementById("positivePercent").textContent =
        ((positive / findings.length) * 100).toFixed(1) + "%";

    document.getElementById("neutralPercent").textContent =
        ((neutral / findings.length) * 100).toFixed(1) + "%";

    document.getElementById("negativePercent").textContent =
        ((negative / findings.length) * 100).toFixed(1) + "%";

    updateSentimentChart(positive, neutral, negative);
    showQualitative(positive, neutral, negative, findings.length);
    showThemes();
    showConclusion(positive, neutral, negative, findings.length);

    localStorage.setItem("evidence", input);
}

// ==============================
// 6. GRAFIK LINGKARAN SENTIMEN
// ==============================

function updateSentimentChart(positive, neutral, negative) {
    const data = [positive, neutral, negative];

    if (sentimentChart) {
        sentimentChart.data.datasets[0].data = data;
        sentimentChart.update();
    } else {
        sentimentChart = new Chart(
            document.getElementById("sentimentChart"),
            {
                type: "pie",
                data: {
                    labels: ["Positif", "Netral", "Negatif"],
                    datasets: [{
                        data: data,
                        backgroundColor: [
                            "#28a745",
                            "#e6b84c",
                            "#dc5962"
                        ],
                        borderColor: "#ffffff",
                        borderWidth: 3
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: "bottom"
                        }
                    }
                }
            }
        );
    }
}

// ==============================
// 7. ANALISIS KUALITATIF
// ==============================

function showQualitative(positive, neutral, negative, total) {
    let result = "";

    if (positive > neutral && positive > negative) {
        result =
            "Komentar didominasi sentimen positif. Hal ini menunjukkan bahwa " +
            "sebagian besar temuan memberikan tanggapan yang baik terhadap konten. " +
            "Audiens cenderung menunjukkan apresiasi atau ketertarikan.";
    } else if (negative > positive && negative > neutral) {
        result =
            "Komentar didominasi sentimen negatif. Hal ini menunjukkan adanya " +
            "kritik, ketidakpuasan, atau tanggapan kurang baik terhadap konten. " +
            "Masukan audiens dapat menjadi bahan evaluasi.";
    } else if (neutral > positive && neutral > negative) {
        result =
            "Komentar didominasi sentimen netral. Hal ini menunjukkan bahwa " +
            "sebagian besar tanggapan bersifat informatif atau belum menunjukkan " +
            "penilaian positif maupun negatif secara jelas.";
    } else {
        result =
            "Komentar memiliki kecenderungan sentimen yang beragam. " +
            "Terdapat tanggapan positif, netral, dan negatif sehingga respons " +
            "audiens terhadap konten tidak hanya mengarah pada satu penilaian.";
    }

    document.getElementById("qualitativeResult").textContent =
        result + " Total temuan yang dianalisis sebanyak " + total + " data.";
}

// ==============================
// 8. TAMPILKAN KELOMPOK TEMA
// ==============================

function showThemes() {
    const container = document.getElementById("themeResults");
    container.innerHTML = "";

    const groups = {};

    analyzedFindings.forEach(item => {
        if (!groups[item.theme]) {
            groups[item.theme] = [];
        }

        groups[item.theme].push(item);
    });

    Object.keys(groups).forEach(theme => {
        const items = groups[theme];

        const card = document.createElement("div");
        card.className = "theme-card";

        const title = document.createElement("h3");
        title.textContent = theme;

        const count = document.createElement("p");
        count.textContent = "Jumlah temuan: " + items.length;

        card.appendChild(title);
        card.appendChild(count);

        const exampleTitle = document.createElement("strong");
        exampleTitle.textContent = "Contoh komentar:";
        card.appendChild(exampleTitle);

        items.slice(0, 3).forEach(item => {
            const example = document.createElement("div");
            example.className = "theme-example";
            example.textContent = item.comment;
            card.appendChild(example);
        });

        container.appendChild(card);
    });
}

// ==============================
// 9. BUKTI KOMENTAR MANUAL
// ==============================

function showEvidence() {
    const evidenceInput = document.getElementById("evidenceInput");
    const evidenceList = document.getElementById("evidenceResults");

    const comments = evidenceInput.value
    .split(/\r?\n/)
    .map(comment => comment.trim())
    .filter(comment => comment !== "");

    localStorage.setItem("evidence", evidenceInput.value);

    evidenceList.innerHTML = "";

    if (comments.length === 0) {
        evidenceList.innerHTML = "<p>Belum ada bukti komentar.</p>";
        return;
    }

    comments.forEach(comment => {
        const sentiment = getSentiment(comment);

        const item = document.createElement("div");
        item.className = "evidence-item";

        const commentText = document.createElement("span");
        commentText.className = "evidence-text";
        commentText.textContent = comment;

        const label = document.createElement("span");
        label.className = "sentiment-label label-" + sentiment.toLowerCase();
        label.textContent = sentiment;

        item.appendChild(commentText);
        item.appendChild(label);

        evidenceList.appendChild(item);
    });
}

// ==============================
// 10. KESIMPULAN OTOMATIS
// ==============================

function showConclusion(positive, neutral, negative, total) {
    let dominant = "Positif";

    if (neutral > positive && neutral >= negative) {
        dominant = "Netral";
    } else if (negative > positive && negative > neutral) {
        dominant = "Negatif";
    }

    const conclusion =
        "Berdasarkan analisis terhadap " + total +
        " temuan utama komentar, sentimen yang paling dominan adalah " +
        dominant + ". Terdapat " + positive +
        " komentar positif, " + neutral +
        " komentar netral, dan " + negative +
        " komentar negatif. Hasil ini menunjukkan gambaran tanggapan audiens " +
        "terhadap konten TikTok yang dianalisis. Kelompok tema dan bukti komentar " +
        "dapat digunakan untuk mendukung interpretasi hasil analisis.";

    document.getElementById("conclusion").textContent = conclusion;
}

// ==============================
// 11. CONTOH DATA
// ==============================

function loadExample() {
    document.getElementById("findingsInput").value =
`Videonya sangat menarik dan keren.
Informasi yang diberikan sangat bermanfaat.
Penjelasannya mudah dipahami.
Menurut saya kontennya kurang menarik.
Saya suka dengan video ini.
Biasa saja menurut saya.
Kualitas video bagus dan informatif.
Sebaiknya penjelasan dibuat lebih lengkap.
Kontennya sangat membantu menambah pengetahuan.
Videonya membosankan.`;

    document.getElementById("evidenceInput").value =
`Videonya sangat menarik dan keren.
Informasi yang diberikan sangat bermanfaat.
Menurut saya kontennya kurang menarik.
Penjelasannya mudah dipahami.
Sebaiknya penjelasan dibuat lebih lengkap.`;

    analyzeFindings();
    showEvidence();
}

// ==============================
// 12. HAPUS DATA ANALISIS
// ==============================

function clearAnalysis() {
    document.getElementById("findingsInput").value = "";
    document.getElementById("evidenceInput").value = "";

    document.getElementById("positiveCount").textContent = "0";
    document.getElementById("neutralCount").textContent = "0";
    document.getElementById("negativeCount").textContent = "0";

    document.getElementById("positivePercent").textContent = "0%";
    document.getElementById("neutralPercent").textContent = "0%";
    document.getElementById("negativePercent").textContent = "0%";

    document.getElementById("qualitativeResult").textContent =
        "Analisis kualitatif akan muncul setelah temuan utama dianalisis.";

    document.getElementById("themeResults").innerHTML =
        '<p class="empty-message">Kelompok tema akan muncul setelah analisis dilakukan.</p>';

    document.getElementById("evidenceResults").textContent =
        "Belum ada bukti komentar yang ditampilkan.";

    document.getElementById("conclusion").textContent =
        "Kesimpulan akan muncul setelah temuan utama dianalisis.";

    if (sentimentChart) {
        sentimentChart.data.datasets[0].data = [0, 0, 0];
        sentimentChart.update();
    }

    analyzedFindings = [];

    localStorage.removeItem("findings");
    localStorage.removeItem("evidence");
}

// ==============================
// 13. MEMUAT DATA TERSIMPAN
// ==============================

window.addEventListener("load", function() {
    // Statistik tersimpan
    const savedStats = JSON.parse(
        localStorage.getItem("contentStats")
    );

    if (savedStats && savedStats.length === 4) {
    document.getElementById("like").value = savedStats[0];
    document.getElementById("komen").value = savedStats[1];
    document.getElementById("share").value = savedStats[2];
    document.getElementById("favorit").value = savedStats[3];

} else if (dataAwal.statistikKonten) {
    document.getElementById("like").value = dataAwal.statistikKonten.likes;
    document.getElementById("komen").value = dataAwal.statistikKonten.comments;
    document.getElementById("share").value = dataAwal.statistikKonten.shares;
    document.getElementById("favorit").value = dataAwal.statistikKonten.favorites;
}

    updateStats();

    // Video tersimpan
    const savedVideo = localStorage.getItem("videoUrl");

    if (savedVideo) {
        document.getElementById("videoUrl").value = savedVideo;
        previewVideo();
    }

    // Memuat temuan utama
// Memuat temuan utama dari data.js
const findingsInput = document.getElementById("findingsInput");

if (dataAwal.buktiKomentar && dataAwal.buktiKomentar.length > 0) {
    findingsInput.value = dataAwal.buktiKomentar
        .map(item => item.teks.replace(/\r?\n/g, " ").trim())
        .filter(teks => teks && teks.trim() !== "")
        .join("\n");

    localStorage.setItem("findings", findingsInput.value);
}

if (findingsInput.value.trim() !== "") {
    analyzeFindings();
}
 const savedEvidence = localStorage.getItem("evidence");
const evidenceInput = document.getElementById("evidenceInput");

if (savedEvidence && savedEvidence.trim() !== "") {
    evidenceInput.value = savedEvidence;
} else if (dataAwal.buktiKomentar) {
    evidenceInput.value = dataAwal.buktiKomentar
        .map(item => item.teks.replace(/\r?\n/g, " ").trim())
        .join("\n");
}

if (evidenceInput.value.trim() !== "") {
    showEvidence();
}


});

function getSentiment(comment) {
    return classifySentiment(comment);
}