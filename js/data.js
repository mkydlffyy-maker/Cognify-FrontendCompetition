
const QUESTIONS = [
    {
        id: 1,
        domain: "Numerasi dan Interpretasi Data",
        competency: "Membaca dan membandingkan data",

        question: "Sebuah keluarga ingin mengurangi penggunaan listrik menjadi maksimal 190 kWh per bulan. Berdasarkan data tersebut, pernyataan manakah yang benar?",

        context: `
            Sebuah keluarga mencatat penggunaan listrik:
            <br><br>
            Januari: 180 kWh
            <br>
            Februari: 240 kWh
            <br>
            Maret: 210 kWh
        `,

        options: [
            {
                id: "A",
                text: "Penggunaan listrik selalu meningkat setiap bulan."
            },
            {
                id: "B",
                text: "Penggunaan listrik tertinggi terjadi pada Februari."
            },
            {
                id: "C",
                text: "Penggunaan listrik bulan Maret sudah mencapai target."
            },
            {
                id: "D",
                text: "Penggunaan listrik Februari lebih rendah daripada Januari."
            }
        ],

        correctAnswer: "B",

        misconceptions: {
            A: {
                code: "DATA_TREND",
                name: "Kesulitan membaca pola data",
                description: "Siswa belum mampu membedakan pola peningkatan dan penurunan data.",
                recommendation: "Latihan membaca grafik dan membandingkan perubahan nilai antarperiode."
            },
            C: {
                code: "TARGET_COMPARISON",
                name: "Kesulitan membandingkan nilai dengan target",
                description: "Siswa belum tepat dalam membandingkan nilai aktual dengan batas yang ditentukan.",
                recommendation: "Latihan membandingkan data numerik dengan batas atau target tertentu."
            },
            D: {
                code: "NUMERIC_COMPARISON",
                name: "Kesulitan membandingkan kuantitas",
                description: "Siswa belum tepat menentukan hubungan lebih besar dan lebih kecil.",
                recommendation: "Latihan mengurutkan dan membandingkan beberapa nilai numerik."
            }
        }
    },

    {
        id: 2,
        domain: "Aljabar dan Penalaran",
        competency: "Memahami hubungan antarvariabel",

        question: "Sebuah layanan transportasi menetapkan biaya perjalanan sebesar Rp5.000 sebagai biaya awal dan Rp2.000 untuk setiap kilometer. Jika seseorang melakukan perjalanan sejauh 4 km, berapa total biaya yang harus dibayar?",

        context: `
            Informasi tarif:
            <br><br>
            Biaya awal: Rp5.000
            <br>
            Biaya setiap kilometer: Rp2.000
            <br>
            Jarak perjalanan: 4 km
        `,

        options: [
            {
                id: "A",
                text: "Rp8.000"
            },
            {
                id: "B",
                text: "Rp9.000"
            },
            {
                id: "C",
                text: "Rp13.000"
            },
            {
                id: "D",
                text: "Rp20.000"
            }
        ],

        correctAnswer: "C",

        misconceptions: {
            A: {
                code: "FIXED_COST",
                name: "Mengabaikan biaya tetap",
                description: "Siswa hanya menghitung biaya berdasarkan jarak dan mengabaikan biaya awal.",
                recommendation: "Pelajari perbedaan biaya tetap dan biaya variabel melalui contoh sehari-hari."
            },
            B: {
                code: "MULTIPLICATION",
                name: "Kesulitan operasi perkalian",
                description: "Siswa kemungkinan belum tepat mengalikan tarif per kilometer dengan jarak.",
                recommendation: "Latihan perkalian dalam konteks tarif dan kuantitas."
            },
            D: {
                code: "VARIABLE_RELATION",
                name: "Kesulitan memahami hubungan antarvariabel",
                description: "Siswa kemungkinan mencampuradukkan biaya awal dengan tarif per kilometer.",
                recommendation: "Latihan membangun model matematika dari informasi dalam soal."
            }
        }
    },

    {
        id: 3,
        domain: "Statistik dan Probabilitas",
        competency: "Menafsirkan data dan mengambil keputusan",

        question: "Sebuah sekolah ingin menentukan jenis minuman yang perlu disediakan untuk kegiatan olahraga. Berdasarkan data survei, kesimpulan manakah yang paling tepat?",

        context: `
            Hasil survei terhadap 100 siswa:
            <br><br>
            Air mineral: 60 siswa
            <br>
            Jus buah: 25 siswa
            <br>
            Susu: 15 siswa
            <br><br>
            Sekolah ingin menyediakan minuman berdasarkan preferensi mayoritas siswa.
        `,

        options: [
            {
                id: "A",
                text: "Semua siswa lebih menyukai air mineral."
            },
            {
                id: "B",
                text: "Air mineral merupakan pilihan terbanyak dalam survei."
            },
            {
                id: "C",
                text: "Jus buah tidak disukai oleh siswa."
            },
            {
                id: "D",
                text: "Susu merupakan minuman yang paling sedikit dipilih sehingga tidak perlu disediakan."
            }
        ],

        correctAnswer: "B",

        misconceptions: {
            A: {
                code: "MAJORITY_GENERALIZATION",
                name: "Generalisasi berlebihan",
                description: "Siswa menganggap mayoritas sebagai keseluruhan populasi.",
                recommendation: "Pelajari perbedaan mayoritas, minoritas, dan seluruh populasi."
            },
            C: {
                code: "DATA_INTERPRETATION",
                name: "Kesulitan menginterpretasikan data",
                description: "Siswa menyamakan jumlah pilihan yang lebih sedikit dengan tidak adanya peminat.",
                recommendation: "Latihan membaca distribusi data dan memahami proporsi."
            },
            D: {
                code: "EVIDENCE_DECISION",
                name: "Kesulitan mengambil keputusan berdasarkan bukti",
                description: "Siswa menarik keputusan yang terlalu jauh dari informasi survei.",
                recommendation: "Latihan membedakan fakta yang tersedia dan kesimpulan yang dapat didukung oleh data."
            }
        }
    }
];

const APP_CONFIG = {
    storageKey: "petapaham_attempts",
    currentUserKey: "petapaham_current_user",
    version: "1.0.0"
};
