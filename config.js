/**
 * Konfigurasi Website Kejutan Tahun Baru 2027
 * ------------------------------------------
 * Ubah password, seluruh teks, dan isi surat di file ini
 * tanpa perlu menyentuh index.html, style.css, atau script.js.
 */

window.SURPRISE_CONFIG = {
  // Password 6 digit angka (tanggal ulang tahun: 110703)
  password: "110703",

  // Path musik latar (relatif terhadap index.html)
  music: "assets/music.mp3",

  // Pengaturan metadata & tombol musik
  meta: {
    pageTitle: "Kejutan Tahun Baru 2027",
    musicMuteLabel: "Matikan musik latar",
    musicUnmuteLabel: "Putar atau nyalakan musik latar",
  },

  // Teks untuk setiap layar
  screens: {
    // Layar 1: Password
    lock: {
      badge: "Untuk Sayangku",
      title: "Halo sayang, ada kejutan nih",
      hintLabel: "Petunjuk:",
      hint: "tanggal ulang tahun kamu",
      error: "Ups, angkanya belum pas nih. Coba ingat lagi ya!",
      deleteLabel: "Hapus",
    },

    // Layar 2: Amplop (setelah password benar)
    envelope: {
      paperHeading: "Teruntuk Sayangku",
      label: "Untuk Sayangku",
      tapHint: "Tap untuk membuka",
      ariaLabel: "Buka amplop surat untuk sayangku",
    },

    // Layar 3 (Halaman Kertas 1): Pertanyaan
    question: {
      badge: "Halaman 1",
      title: "Udah siap masuk tahun baru bareng aku?",
      yesButton: "Of course!",
      noButton: "Pikir-pikir dulu",
      protests: [
        "Ehh kok dipikir-pikir dulu sih? Nggak boleh ragu dong!",
        "Masa masih mikir? Padahal aku udah siapin kejutan spesial buat kamu!",
        "Tombol yang sebelah kiri lebih manis lho, coba pencet yang itu aja~",
        "Heii jangan pencet yang ini terus, nanti suratnya ngambek!",
      ],
    },

    // Layar 4 (Halaman Kertas 2): Yeayyy! + Kotak Kado
    yeay: {
      title: "Yeayyy!",
      subtitle: "Akhirnya siap juga! Yuk buka kado kecilnya~",
      button: "Buka!",
    },

    // Layar 5 (Halaman Kertas 3): Happy New Year 2027! + Kembang Api
    greeting: {
      title: "Happy New Year 2027!",
      text: "Terima kasih sudah jadi bagian paling hangat di hariku. Semoga tahun ini membawa lebih banyak tawa, pelukan, dan cerita indah untuk kita berdua.",
      button: "Next surprise",
    },

    // Layar 6 (Halaman Kertas 4): Surat Utama (muncul bertahap & bisa di-scroll)
    letter: {
      badge: "Surat Kecil Untukmu",
      title: "Dari Aku yang Sayang Kamu",
      paragraphs: [
        "Hai sayang,",
        "Nggak kerasa ya, kita sudah sampai di penghujung tahun lagi dan siap melangkah masuk ke tahun 2027 bersama. Rasanya baru kemarin kita berbagi cerita receh, tertawa sampai capek, dan saling menguatkan waktu hari terasa berat.",
        "Terima kasih sudah selalu sabar, sudah mau mendengarkan ceritaku yang kadang nggak jelas arahnya, dan sudah tetap memilih aku di setiap versi harimu—baik saat lagi seru-serunya maupun saat lagi lelah.",
        "Di tahun 2027 ini, aku nggak minta hal yang muluk-muluk. Aku cuma ingin kita terus bertumbuh bareng, lebih sering jalan-jalan kecil, lebih banyak makan enak berdua, dan selalu punya ruang aman untuk pulang ke satu sama lain.",
        "Semoga semua hal baik yang kamu simpan dalam doa pelan-pelan terwujud tahun ini. Apa pun yang menanti di depan nanti, ingat ya: kamu nggak pernah sendirian, karena aku selalu ada di pihakmu.",
      ],
      signature: "Selalu sayang kamu, sekarang dan di tahun-tahun berikutnya.",
      button: "Next surprise",
    },

    // Layar 7 (Halaman Kertas 5): Cheers to 2027! + Dua Gelas Bersulang
    cheers: {
      title: "Cheers to 2027!",
      text: "Ini untuk semua rencana kecil, kencan spontan, foto-foto konyol di galeri HP, dan ribuan momen manis yang bakal kita abadikan sepanjang tahun ini.",
      button: "Last one",
    },

    // Layar 8 (Halaman Kertas 6): Penutup + Surat Masuk Amplop
    ending: {
      title: "Let's make 2027 unforgettable!",
      subtitle: "Selamat Tahun Baru 2027, sayangku. Aku beruntung banget punya kamu.",
      button: "Replay",
    },
  },
};
