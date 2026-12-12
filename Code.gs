/**
 * PORTAL REKRUTMEN — Backend Google Apps Script
 * Database: Google Sheets (spreadsheet tempat script ini ditempel)
 * File: Google Drive (folder privat, cuma pemilik script / admin HR yang bisa buka)
 *
 * CARA PASANG (ringkas, detail ada di "Panduan Pasang.md"):
 * 1. Buat Google Sheets baru > Extensions > Apps Script > tempel file ini.
 * 2. Isi ADMIN_EMAIL dan ADMIN_PASSWORD di bawah, lalu jalankan fungsi setup() sekali.
 * 3. Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
 * 4. Salin URL /exec ke CONFIG.API_URL di index.html.
 */

// ====== PENGATURAN ======
const ADMIN_EMAIL = 'hr@perusahaan.com';     // email admin pertama
const ADMIN_PASSWORD = 'GantiPasswordIni123'; // password admin pertama (ganti setelah setup)
const NAMA_PORTAL = 'Portal Rekrutmen';
const NAMA_PERUSAHAAN = 'PT PMU';
const DISCLAIMER = 'Granostic tidak pernah memungut biaya apa pun di setiap tahapan rekrutmen, mulai dari pendaftaran, tes, wawancara, pemeriksaan kesehatan, sampai penerimaan kerja. Kalau ada pihak yang meminta transfer uang atas nama Granostic, itu penipuan. Jangan dibayar, dan laporkan ke hrga.granostic@gmail.com.';
const SESSION_HOURS = 6;

/* Teks surat PDP final (sumber: Template PDP Portal Rekrutmen). Halaman web otomatis ikut teks ini.
   {{PILIHAN_SIMPAN}} diganti otomatis dengan pilihan pelamar (bagian 3). */
const PDP_HTML = `
<p>Dengan ini, saya memberikan persetujuan secara sadar, sukarela, dan eksplisit kepada pengelola <b>Portal Rekrutmen</b> (<b>"Pengelola"</b>) beserta perusahaan yang membuka lowongan yang saya lamar melalui Portal Rekrutmen (<b>"Perusahaan Pemberi Kerja"</b>), yang bersama-sama disebut <b>"Kami"</b>, untuk memproses data pribadi saya sebagai pelamar (calon karyawan) sesuai dengan:</p>
<ol class="alpha">
  <li>Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi;</li>
  <li>peraturan pelaksana dan peraturan perundang-undangan lain yang relevan; dan</li>
  <li>kebijakan privasi Portal Rekrutmen yang berlaku, termasuk perubahannya yang akan diberitahukan kepada saya,</li>
</ol>
<p>(selanjutnya disebut <b>"Peraturan Yang Berlaku"</b>).</p>

<h2>1. Tujuan Pemrosesan</h2>
<p>Data pribadi saya diproses untuk keperluan proses rekrutmen dan seleksi atas lowongan yang saya lamar, yaitu meliputi seleksi administrasi, psikotes, wawancara, pemeriksaan kesehatan, penawaran kerja (<i>offering</i>), serta komunikasi terkait status lamaran saya (<b>"Tujuan"</b>). Data saya hanya diproses sebatas yang diperlukan untuk Tujuan tersebut.</p>
<p>Untuk menjalankan Tujuan, data saya dapat dibagikan secara terbatas kepada pihak ketiga yang mendukung proses rekrutmen, misalnya penyedia layanan psikotes, klinik atau laboratorium pemeriksaan kesehatan, serta penyedia layanan penyimpanan data berbasis <i>cloud</i>. Pihak ketiga tersebut hanya boleh menggunakan data saya untuk Tujuan di atas dan wajib menjaga kerahasiaannya.</p>

<h2>2. Jenis Data Pribadi yang Diproses</h2>
<p>Data pribadi yang diproses disesuaikan dengan tahapan seleksi yang sedang saya jalani:</p>
<table class="data">
  <tr><th style="width:50%">Tahap Pendaftaran &amp; Seleksi</th><th>Tahap Lanjutan (hanya jika saya sampai tahap ini)</th></tr>
  <tr>
    <td><ul>
      <li>Nama lengkap, NIK, tempat &amp; tanggal lahir, jenis kelamin</li>
      <li>Alamat domisili, nomor telepon/WhatsApp, alamat email</li>
      <li>Pendidikan terakhir, riwayat pengalaman kerja, ekspektasi gaji</li>
      <li><i>Curriculum Vitae</i> (CV) dan formulir data diri pelamar</li>
      <li>Foto profil, serta foto/rekaman video wajah selama proses seleksi (misalnya wawancara daring)</li>
      <li>Jawaban kuesioner screening kesehatan awal</li>
    </ul></td>
    <td><ul>
      <li>Hasil pemeriksaan kesehatan (<i>Medical Check-Up</i>)</li>
      <li>Slip gaji terakhir</li>
      <li>Salinan NPWP dan informasi perpajakan (termasuk bukti potong)</li>
      <li>Dokumen lain yang diperlukan untuk penawaran kerja, yang akan diinformasikan terlebih dahulu</li>
    </ul></td>
  </tr>
</table>
<p class="note">Data kesehatan dan data keuangan termasuk <b>data pribadi yang bersifat spesifik</b>. Data tersebut hanya diminta jika relevan dengan tahapan seleksi, diakses oleh pihak yang berwenang saja, dan diproses dengan pelindungan tambahan.</p>

<h2>3. Masa Berlaku &amp; Penyimpanan Data</h2>
<p>Persetujuan ini berlaku sejak saya menyerahkan data pribadi melalui Portal Rekrutmen sampai dengan <b>2 (dua) tahun</b> sejak tanggal persetujuan, atau sampai saya menarik persetujuan ini, mana yang lebih dahulu. Setelah masa tersebut berakhir, data saya akan dihapus atau dianonimkan, kecuali jika masih wajib disimpan berdasarkan Peraturan Yang Berlaku.</p>
<p>Saya dapat memilih (dan mengubah pilihan ini kapan saja melalui akun saya):</p>
{{PILIHAN_SIMPAN}}

<h2>4. Pernyataan Saya</h2>
<p>Bersama ini saya menyatakan bahwa:</p>
<ol>
  <li>saya telah berusia 18 (delapan belas) tahun atau lebih; atau jika belum, persetujuan ini telah diberikan bersama orang tua/wali saya sesuai Peraturan Yang Berlaku;</li>
  <li>saya memberikan persetujuan ini dalam keadaan sadar dan tanpa paksaan dari pihak mana pun;</li>
  <li>data pribadi yang saya berikan adalah benar dan terkini, dan saya akan memperbaruinya melalui akun saya apabila terdapat perubahan;</li>
  <li>apabila saya mencantumkan data pribadi orang lain (misalnya kontak referensi atau kontak darurat), saya telah memberi tahu dan memperoleh izin dari orang tersebut.</li>
</ol>

<h2>5. Hak Saya sebagai Subjek Data Pribadi</h2>
<p>Saya memahami bahwa saya memiliki hak-hak berikut:</p>
<ol>
  <li><b>Hak Informasi</b>: mendapatkan informasi yang jelas tentang identitas pihak yang memproses, tujuan, dan cara data pribadi saya diproses.</li>
  <li><b>Hak Akses</b>: mengakses dan mendapatkan salinan data pribadi saya.</li>
  <li><b>Hak Perbaikan</b>: melengkapi, memperbarui, dan/atau memperbaiki data pribadi saya, baik secara mandiri melalui akun maupun melalui permintaan.</li>
  <li><b>Hak Menarik Persetujuan</b>: menarik persetujuan ini kapan saja. Penarikan tidak memengaruhi pemrosesan yang sudah dilakukan sebelumnya. Saya memahami bahwa setelah persetujuan ditarik, lamaran saya tidak dapat diproses lebih lanjut.</li>
  <li><b>Hak Penghapusan</b>: meminta agar pemrosesan data pribadi saya diakhiri dan data saya dihapus atau dimusnahkan, sesuai Peraturan Yang Berlaku.</li>
  <li><b>Hak Pembatasan</b>: meminta agar pemrosesan data pribadi saya ditunda atau dibatasi secara proporsional sesuai tujuan pemrosesan.</li>
  <li><b>Hak Keberatan atas Keputusan Otomatis</b>: menyampaikan keberatan apabila terdapat keputusan seleksi yang hanya didasarkan pada pemrosesan otomatis, termasuk pemrofilan, yang berdampak signifikan bagi saya.</li>
  <li><b>Hak Portabilitas</b>: mendapatkan dan/atau menggunakan data pribadi saya dalam format yang umum digunakan atau dapat dibaca oleh sistem elektronik.</li>
  <li><b>Hak atas Ganti Rugi</b>: menyampaikan pengaduan dan memperoleh ganti rugi apabila terjadi pelanggaran pemrosesan data pribadi saya, melalui mekanisme yang tersedia sesuai Peraturan Yang Berlaku.</li>
  <li>Hak-hak lain sepanjang diatur dalam Peraturan Yang Berlaku.</li>
</ol>

<h2>6. Cara Menggunakan Hak</h2>
<div class="keep">
<p>Saya dapat menggunakan hak-hak di atas melalui menu akun saya di Portal Rekrutmen (jika tersedia) atau dengan mengirimkan permintaan kepada tim <b>HRGA &amp; IT</b> melalui email <b>hrga.granostic@gmail.com</b>. Kami akan menindaklanjuti permintaan saya dalam jangka waktu sesuai Peraturan Yang Berlaku.</p>
<p>Untuk melindungi data saya, Kami dapat melakukan verifikasi identitas sebelum memproses permintaan. Apabila suatu permintaan tidak dapat dipenuhi seluruhnya atau sebagian karena alasan yang diatur dalam Peraturan Yang Berlaku, Kami akan memberitahukan alasannya kepada saya.</p>
</div>

<h2>7. Keamanan Data</h2>
<p>Kami menjaga data pribadi saya dengan langkah pengamanan yang wajar, termasuk membatasi akses dokumen hanya kepada sistem dan tim rekrutmen yang berwenang. Apabila terjadi kegagalan pelindungan data pribadi, Kami akan memberitahukannya kepada saya sesuai ketentuan dalam Peraturan Yang Berlaku.</p>`;

// ====== STRUKTUR SHEET ======
const SCHEMA = {
  Users: ['User_ID','NIK','Nama_Lengkap','Email','Password_Hash','No_WA','Tempat_Lahir','Tgl_Lahir','Jenis_Kelamin','Alamat','Pendidikan','Ekspektasi_Gaji','URL_Foto','URL_CV','Folder_ID','Created_At','Simpan_Data',
          'Agama','Status_Nikah','Kewarganegaraan','Alamat_KTP','Kota_Domisili','Nama_Sekolah','Jurusan','Tahun_Lulus','Nilai_Akhir',
          'Nama_Darurat','Hubungan_Darurat','No_Darurat','SIM','Bersedia_Luar_Kota','Siap_Kerja'],
  Work_Experience: ['Exp_ID','User_ID','Nama_Perusahaan','Jabatan','Tahun_Mulai','Tahun_Selesai','Uraian_Tugas'],
  Health_Screening: ['User_ID','Sakit_Berat','Detail_Sakit','Riwayat_Kecelakaan','Detail_Kecelakaan','Narkoba_Alkohol','Obat_Rutin','Detail_Obat','Kondisi_Khusus','Updated_At'],
  Jobs: ['Job_ID','Judul_Posisi','Perusahaan','Tipe','Departemen','Lokasi','Deskripsi','Kualifikasi','Tgl_Buka','Batas_Waktu_Tutup','Status_Job'],
  Applications: ['App_ID','User_ID','Job_ID','Tgl_Apply','Status_Tahapan','Status_Akhir','Status_PDP','QR_Payload','Doc_ID','QR_Img','URL_PDF_PDP','Catatan_Admin','Riwayat','Pilihan_Simpan','Pref_Kota_1','Pref_Kota_2','Alasan_Pref','Ket_Alasan','Penempatan'],
  Admins: ['Email','Nama','Password_Hash']
};
const ALASAN = ['Dekat dengan domisili','Dekat dengan keluarga / tempat tinggal orang tua','Pernah tinggal atau kuliah di kota ini','Siap ditempatkan di mana saja','Lainnya'];
// Kolom profil yang boleh diisi pelamar, dan yang wajib sebelum melamar
const PROFILE_FIELDS = ['Nama_Lengkap','Tempat_Lahir','Tgl_Lahir','Jenis_Kelamin','Agama','Status_Nikah','Kewarganegaraan','No_WA','Alamat_KTP','Alamat','Kota_Domisili',
  'Pendidikan','Nama_Sekolah','Jurusan','Tahun_Lulus','Nilai_Akhir','Nama_Darurat','Hubungan_Darurat','No_Darurat','SIM','Bersedia_Luar_Kota','Siap_Kerja','Ekspektasi_Gaji','Simpan_Data'];
const PROFILE_REQ = ['Tempat_Lahir','Tgl_Lahir','Jenis_Kelamin','Agama','Status_Nikah','Kewarganegaraan','No_WA','Alamat_KTP','Alamat','Kota_Domisili',
  'Pendidikan','Nama_Sekolah','Tahun_Lulus','Nama_Darurat','Hubungan_Darurat','No_Darurat','Bersedia_Luar_Kota','Siap_Kerja','Ekspektasi_Gaji','URL_Foto','URL_CV'];
const STAGES = ['Applied','Screening','Psikotes','Interview HR','Interview User','MCU','Hired','Rejected'];
const HQ = [['Sakit_Berat','Detail_Sakit'],['Riwayat_Kecelakaan','Detail_Kecelakaan'],['Narkoba_Alkohol',null],['Obat_Rutin','Detail_Obat']];

// ====== SETUP (jalankan sekali dari editor) ======
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SCHEMA).forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    const n = SCHEMA[name].length;
    if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns());
    sh.getRange(1, 1, 1, n).setValues([SCHEMA[name]]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), n).setNumberFormat('@'); // simpan sebagai teks biar NIK & tanggal tidak berubah format
  });
  const def = ss.getSheetByName('Sheet1'); if (def && def.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(def);
  rootFolder_(); subFolder_('Kandidat'); subFolder_('PDP');
  if (!rows_('Admins').some(a => a.Email === ADMIN_EMAIL.toLowerCase())) {
    append_('Admins', { Email: ADMIN_EMAIL.toLowerCase(), Nama: 'Admin HR', Password_Hash: hashPw_(ADMIN_PASSWORD) });
  }
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'autoCloseJobs').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('autoCloseJobs').timeBased().everyHours(1).create();
  Logger.log('Setup selesai. Folder arsip: ' + rootFolder_().getUrl());
}

/** Tambah / ganti password admin. Ubah argumen lalu jalankan dari editor. */
/** Isi semua posisi PT PMU ke sheet Jobs (jalankan sekali dari editor).
 *  Posisi yang judulnya sudah ada tidak digandakan. Lokasi dikosongkan (diatur admin),
 *  dibuka sekarang dan ditutup 30 hari lagi; ubah lewat dashboard admin. */
function isiPosisiPMU() {
  const ada = rows_('Jobs').map(j => j.Judul_Posisi), now = new Date(), tutup = new Date(now.getTime() + 30 * 864e5);
  let n = 0;
  POSISI_PMU.forEach(([dep, jud, des, kua]) => {
    if (ada.indexOf(jud) >= 0) return;
    append_('Jobs', { Job_ID: id_('JOB'), Judul_Posisi: jud, Perusahaan: NAMA_PERUSAHAAN, Tipe: 'Internal', Departemen: dep, Lokasi: '',
      Deskripsi: des, Kualifikasi: kua, Tgl_Buka: now.toISOString(), Batas_Waktu_Tutup: tutup.toISOString(), Status_Job: 'Open' });
    n++;
  });
  Logger.log(n + ' posisi ditambahkan.');
}
const POSISI_PMU=[["Top Management", "Direktur Utama", "Menetapkan visi, strategi, dan target perusahaan bersama pemegang saham\nMemimpin seluruh direksi dan memastikan kinerja tiap divisi sesuai rencana\nMewakili perusahaan dalam hubungan dengan mitra, regulator, dan pemangku kepentingan", "Minimal S2 Manajemen, Kedokteran, Kesehatan Masyarakat, atau bidang terkait\nPengalaman minimal 10 tahun, 5 tahun di antaranya di level direksi/eksekutif\nDiutamakan berpengalaman di industri layanan kesehatan (klinik/laboratorium)\nKepemimpinan strategis, pengambilan keputusan, dan negosiasi yang kuat\nMemahami regulasi fasilitas pelayanan kesehatan di Indonesia"], ["Top Management", "Direktur", "Menjalankan strategi perusahaan pada bidang yang menjadi tanggung jawabnya\nMengawasi kinerja manajer dan memastikan target operasional tercapai\nMenyusun anggaran, laporan kinerja, dan rekomendasi untuk Direktur Utama", "Minimal S1, diutamakan S2 Manajemen / Kesehatan / bidang terkait\nPengalaman minimal 8 tahun, 3 tahun di antaranya sebagai senior manager atau direktur\nDiutamakan berpengalaman di layanan kesehatan atau laboratorium klinik\nKemampuan perencanaan, keuangan, dan manajemen tim yang baik"], ["HRGA & IT", "HRGA & IT Manager", "Memimpin fungsi HR, General Affairs, dan IT perusahaan\nMenyusun kebijakan SDM, rekrutmen, penggajian, dan pengembangan karyawan\nMemastikan sarana prasarana, logistik, dan sistem IT berjalan baik", "Minimal S1 Psikologi, Manajemen SDM, Hukum, atau bidang terkait\nPengalaman minimal 5 tahun di HR/GA, 2 tahun di antaranya sebagai manajer\nMemahami UU Ketenagakerjaan, BPJS, dan perpajakan karyawan (PPh 21)\nMemahami dasar pengelolaan sistem IT menjadi nilai tambah\nKepemimpinan dan komunikasi yang baik"], ["HRGA & IT", "GA Supervisor", "Mengawasi kebersihan, keamanan, dan perawatan gedung serta fasilitas\nMengatur pengadaan barang, inventaris aset, dan kendaraan operasional\nMengoordinasikan tim driver, kurir, logistik, dan teknisi", "Minimal D3/S1 semua jurusan, diutamakan Manajemen atau Teknik\nPengalaman minimal 3 tahun di General Affairs, 1 tahun sebagai supervisor\nMemahami pengelolaan aset, vendor, dan pengadaan\nTeliti, tegas, dan mampu mengoordinasikan tim"], ["HRGA & IT", "HR Staff", "Menjalankan proses rekrutmen, administrasi karyawan, dan absensi\nMenyiapkan data penggajian, BPJS, dan dokumen kepegawaian\nMembantu kegiatan pelatihan dan pengembangan karyawan", "Minimal D3/S1 Psikologi, Manajemen SDM, atau bidang terkait\nFresh graduate dipersilakan, pengalaman 1 tahun di HR menjadi nilai tambah\nMenguasai Microsoft Office / Google Workspace, terutama spreadsheet\nTeliti, rapi, dan menjaga kerahasiaan data"], ["HRGA & IT", "Logistic Staff", "Menerima, menyimpan, dan mendistribusikan barang, reagen, dan bahan habis pakai\nMencatat stok masuk/keluar dan melakukan stock opname berkala\nMemastikan penyimpanan sesuai standar (suhu, kedaluwarsa, FIFO/FEFO)", "Minimal SMA/SMK, diutamakan D3 Manajemen Logistik / Farmasi\nPengalaman 1 tahun di gudang/logistik, diutamakan bidang kesehatan\nMenguasai pencatatan stok dan spreadsheet\nTeliti, jujur, dan sanggup bekerja fisik"], ["HRGA & IT", "Engineering Staff", "Merawat dan memperbaiki instalasi listrik, AC, plumbing, dan fasilitas gedung\nMembantu pemeliharaan preventif alat penunjang laboratorium dan klinik\nMencatat jadwal dan laporan perawatan", "Minimal SMK/D3 Teknik Elektro, Teknik Mesin, atau sejenis\nPengalaman minimal 1 tahun sebagai teknisi gedung/maintenance\nDiutamakan memiliki sertifikat K3 listrik atau teknisi AC\nSiap dihubungi untuk perbaikan darurat"], ["HRGA & IT", "Staff Sterilisasi", "Melakukan dekontaminasi, pengemasan, dan sterilisasi alat medis\nMengoperasikan dan memantau autoclave sesuai SOP\nMencatat proses sterilisasi dan menjaga ketertelusuran alat", "Minimal SMA/SMK, diutamakan D3 Keperawatan atau Teknik Elektromedis\nDiutamakan memiliki sertifikat pelatihan CSSD/sterilisasi\nMemahami prinsip pencegahan dan pengendalian infeksi (PPI)\nTeliti dan disiplin menjalankan SOP"], ["HRGA & IT", "Waste Controller", "Mengelola pemilahan, penyimpanan sementara, dan serah terima limbah medis/B3\nBerkoordinasi dengan transporter dan pengolah limbah berizin\nMenyusun manifest dan laporan limbah sesuai ketentuan lingkungan hidup", "Minimal D3 Kesehatan Lingkungan, Teknik Lingkungan, atau sejenis\nDiutamakan memiliki sertifikat pengelolaan limbah B3\nMemahami regulasi limbah medis dan K3\nPengalaman 1 tahun di bidang serupa menjadi nilai tambah"], ["HRGA & IT", "Driver", "Mengemudikan kendaraan operasional untuk direksi, karyawan, atau pengiriman\nMerawat kebersihan dan kondisi kendaraan\nMencatat perjalanan, BBM, dan biaya operasional", "Minimal SMA/SMK\nMemiliki SIM A yang masih berlaku (SIM B1 menjadi nilai tambah)\nPengalaman mengemudi minimal 2 tahun dan menguasai rute kota penempatan\nSopan, jujur, dan disiplin waktu"], ["HRGA & IT", "Dispatch (Kurir)", "Mengantar dan menjemput sampel, dokumen, dan hasil pemeriksaan\nMenjaga sampel tetap aman sesuai standar transportasi spesimen\nMencatat serah terima pengiriman", "Minimal SMA/SMK\nMemiliki SIM C yang masih berlaku dan sepeda motor sendiri\nMenguasai rute kota penempatan dan terbiasa memakai aplikasi peta\nJujur, cekatan, dan tepat waktu"], ["HRGA & IT", "Supervisor IT", "Mengawasi infrastruktur jaringan, server, perangkat, dan keamanan data\nMengelola sistem informasi laboratorium/klinik dan vendor IT\nMemimpin IT Staff dan menyusun rencana pengembangan sistem", "Minimal S1 Teknik Informatika, Sistem Informasi, atau sejenis\nPengalaman minimal 3 tahun di IT, 1 tahun sebagai supervisor\nMenguasai jaringan, server, backup, dan keamanan data\nDiutamakan pernah menangani SIMRS/LIS atau sistem kesehatan"], ["HRGA & IT", "IT Staff", "Memberi dukungan teknis untuk perangkat keras, perangkat lunak, dan jaringan\nMemasang dan merawat komputer, printer, dan perangkat laboratorium yang terhubung\nMencatat tiket gangguan dan penyelesaiannya", "Minimal D3/S1 Teknik Informatika atau sejenis\nFresh graduate dipersilakan\nMemahami troubleshooting hardware, Windows, dan jaringan dasar\nKomunikatif dan siap membantu pengguna"], ["HRGA & IT", "Sekretaris Perusahaan", "Mengelola jadwal, korespondensi, dan dokumen direksi\nMenyiapkan rapat, notulen, dan tindak lanjutnya\nMengarsipkan dokumen legal dan perizinan perusahaan", "Minimal D3/S1 Sekretaris, Administrasi Bisnis, Hukum, atau sejenis\nPengalaman minimal 2 tahun sebagai sekretaris atau corporate admin\nKomunikasi lisan dan tulisan yang baik, termasuk bahasa Inggris\nMampu menjaga kerahasiaan dan bekerja rapi"], ["Laboratory", "Laboratory Manager", "Memimpin operasional laboratorium, mutu, dan pengembangan layanan\nMenyusun SOP, program pemantapan mutu internal dan eksternal\nMengelola SDM, anggaran, dan kerja sama rujukan laboratorium", "Minimal S1/D4 Teknologi Laboratorium Medis, diutamakan S2\nMemiliki STR yang masih berlaku\nPengalaman minimal 5 tahun di laboratorium klinik, 2 tahun sebagai manajer/supervisor\nMemahami akreditasi laboratorium dan sistem mutu (ISO 15189 menjadi nilai tambah)"], ["Laboratory", "PJ Laboratorium", "Bertanggung jawab secara teknis dan medis atas seluruh pemeriksaan laboratorium\nMemvalidasi dan menandatangani hasil pemeriksaan\nMemastikan laboratorium memenuhi perizinan dan standar pelayanan", "Dokter Spesialis Patologi Klinik (Sp.PK), atau tenaga lain yang memenuhi syarat penanggung jawab laboratorium sesuai jenis laboratorium dan ketentuan yang berlaku\nMemiliki STR dan SIP yang masih berlaku\nBersedia menjadi penanggung jawab di laboratorium penempatan"], ["Laboratory", "Laboratory Supervisor", "Mengatur jadwal dan pembagian kerja ATLM\nMengawasi mutu pemeriksaan, kalibrasi, dan pemeliharaan alat\nMenangani kendala teknis dan melaporkan kinerja laboratorium", "Minimal D4/S1 Teknologi Laboratorium Medis\nMemiliki STR yang masih berlaku\nPengalaman minimal 3 tahun sebagai ATLM, 1 tahun sebagai koordinator/supervisor\nMemahami pemantapan mutu internal (QC) laboratorium"], ["Laboratory", "ATLM Patologi Klinik (PK)", "Melakukan pengambilan dan pengolahan sampel darah, urine, dan spesimen lain\nMelakukan pemeriksaan hematologi, kimia klinik, imunologi, dan urinalisa\nMenjalankan QC harian dan mencatat hasil pemeriksaan", "Minimal D3 Teknologi Laboratorium Medis / Analis Kesehatan\nMemiliki STR yang masih berlaku\nTerampil melakukan flebotomi\nFresh graduate dipersilakan, siap bekerja shift"], ["Laboratory", "ATLM Mikrobiologi", "Melakukan kultur, identifikasi, dan uji kepekaan mikroorganisme\nMenangani spesimen sesuai standar biosafety\nMelakukan QC media dan alat mikrobiologi", "Minimal D3/D4 Teknologi Laboratorium Medis\nMemiliki STR yang masih berlaku\nDiutamakan berpengalaman di laboratorium mikrobiologi\nMemahami biosafety dan biosecurity laboratorium"], ["Laboratory", "ATLM Patologi Anatomi (PA)", "Memproses jaringan untuk pemeriksaan histopatologi (fiksasi, pemotongan, pewarnaan)\nMenyiapkan sediaan sitologi, termasuk pap smear\nMengelola arsip blok dan slide", "Minimal D3/D4 Teknologi Laboratorium Medis\nMemiliki STR yang masih berlaku\nDiutamakan berpengalaman di laboratorium patologi anatomi\nTeliti dan terbiasa bekerja dengan bahan kimia sesuai K3"], ["Clinic", "Clinic Manager", "Memimpin operasional klinik, mutu layanan, dan kepuasan pasien\nMengelola SDM, anggaran, dan target pendapatan klinik\nMemastikan perizinan dan akreditasi klinik terpenuhi", "Minimal S1 Kesehatan (Kedokteran, Keperawatan, Kesehatan Masyarakat) atau Manajemen, diutamakan S2 MARS\nPengalaman minimal 5 tahun di fasilitas kesehatan, 2 tahun sebagai manajer\nMemahami akreditasi klinik dan kerja sama BPJS/asuransi\nKepemimpinan dan orientasi pelayanan yang kuat"], ["Clinic", "Penanggung Jawab Klinik", "Bertanggung jawab atas pelayanan medis dan keselamatan pasien di klinik\nMengawasi kepatuhan tenaga medis terhadap SOP dan standar profesi\nMenjadi penanggung jawab teknis dalam perizinan klinik", "Dokter atau dokter gigi (sesuai jenis klinik)\nMemiliki STR dan SIP yang masih berlaku\nPengalaman praktik minimal 2 tahun\nBersedia menjadi penanggung jawab di klinik penempatan"], ["Clinic", "Clinic Supervisor", "Mengatur jadwal tenaga medis dan staf klinik\nMengawasi alur pelayanan pasien dari pendaftaran sampai selesai\nMenangani keluhan pasien dan menyusun laporan harian", "Minimal D3/S1 Keperawatan atau bidang kesehatan\nMemiliki STR yang masih berlaku (untuk tenaga kesehatan)\nPengalaman minimal 3 tahun di klinik/rumah sakit, 1 tahun sebagai koordinator\nKomunikatif dan sigap menyelesaikan masalah"], ["Clinic", "Pharmacist (Apoteker)", "Mengelola obat dan bahan medis habis pakai (perencanaan, penyimpanan, distribusi)\nMelakukan pelayanan resep dan konseling obat kepada pasien\nMenyusun laporan narkotika, psikotropika, dan stok obat", "Profesi Apoteker\nMemiliki STR dan SIPA yang masih berlaku\nPengalaman 1 tahun di apotek/klinik menjadi nilai tambah\nTeliti dan memahami regulasi kefarmasian"], ["Clinic", "General Practitioner (Dokter Umum)", "Melakukan pemeriksaan, diagnosis, dan tata laksana pasien umum\nMelakukan pemeriksaan kesehatan (medical check-up) dan membuat kesimpulan kelaikan kerja\nMengisi rekam medis secara lengkap", "Dokter umum\nMemiliki STR dan SIP yang masih berlaku\nDiutamakan memiliki sertifikat Hiperkes dan/atau ACLS/ATLS\nFresh graduate (sudah internsip) dipersilakan"], ["Clinic", "Nurse (Perawat)", "Membantu dokter dalam pemeriksaan dan tindakan medis\nMelakukan pemeriksaan tanda vital, EKG, dan asuhan keperawatan\nMendokumentasikan tindakan di rekam medis", "Minimal D3 Keperawatan atau S1 Ners\nMemiliki STR yang masih berlaku\nDiutamakan memiliki sertifikat BTCLS/PPGD\nFresh graduate dipersilakan, siap bekerja shift"], ["Clinic", "Radiographer", "Melakukan pemeriksaan radiologi (rontgen) sesuai permintaan dokter\nMenjaga keselamatan radiasi bagi pasien, petugas, dan lingkungan\nMerawat alat dan mengelola arsip citra radiologi", "Minimal D3 Radiologi / Radiodiagnostik\nMemiliki STR yang masih berlaku\nDiutamakan memiliki sertifikat Petugas Proteksi Radiasi (PPR)\nPengalaman 1 tahun menjadi nilai tambah"], ["Clinic", "Medical Record Staff (Staf Rekam Medis)", "Mengelola pendaftaran pasien dan rekam medis (elektronik maupun kertas)\nMelakukan koding diagnosis dan tindakan (ICD-10 / ICD-9-CM)\nMenjaga kerahasiaan dan ketertelusuran data pasien", "Minimal D3 Rekam Medis dan Informasi Kesehatan\nMemiliki STR yang masih berlaku\nMemahami rekam medis elektronik dan koding ICD\nTeliti dan menjaga kerahasiaan data"], ["Clinic", "Medical Check-Up Admin Staff", "Mengatur jadwal dan registrasi peserta MCU perorangan maupun perusahaan\nMengumpulkan hasil pemeriksaan dan menyusun laporan MCU\nBerkoordinasi dengan klien perusahaan terkait pelaksanaan MCU", "Minimal D3 semua jurusan, diutamakan bidang kesehatan atau administrasi\nPengalaman 1 tahun di administrasi MCU/klinik menjadi nilai tambah\nMenguasai spreadsheet dan administrasi data\nRamah, teliti, dan siap bekerja di lokasi klien bila diperlukan"], ["Sales & Marketing", "Sales & Marketing Manager", "Menyusun strategi penjualan dan pemasaran layanan laboratorium dan klinik\nMemimpin tim sales, marketing, dan customer service\nMembangun kerja sama dengan perusahaan, asuransi, dan fasilitas kesehatan", "Minimal S1 Manajemen, Pemasaran, atau bidang kesehatan\nPengalaman minimal 5 tahun di sales/marketing, 2 tahun sebagai manajer\nDiutamakan berpengalaman di layanan kesehatan atau B2B\nMemiliki jaringan klien korporat menjadi nilai tambah"], ["Sales & Marketing", "Sales Staff", "Mencari dan menindaklanjuti calon klien perusahaan maupun perorangan\nMempresentasikan layanan dan menyiapkan penawaran harga\nMencapai target penjualan dan menjaga hubungan dengan klien", "Minimal D3/S1 semua jurusan\nPengalaman 1 tahun di sales, diutamakan produk/layanan kesehatan\nKomunikatif, persuasif, dan berorientasi target\nMemiliki SIM C/A dan siap mobile"], ["Sales & Marketing", "Digital Marketing Staff", "Mengelola media sosial, website, dan iklan digital perusahaan\nMembuat konten edukasi kesehatan dan promosi layanan\nMenganalisis performa kampanye dan membuat laporan", "Minimal D3/S1 Komunikasi, Pemasaran, DKV, atau sejenis\nMenguasai Meta Ads, Google Ads, dan tools analitik\nMampu membuat desain sederhana dan copywriting\nMelampirkan portofolio menjadi nilai tambah"], ["Sales & Marketing", "Customer Service Supervisor", "Mengawasi kualitas layanan pelanggan di semua kanal (telepon, WhatsApp, onsite)\nMenyusun standar layanan dan menangani keluhan yang dieskalasi\nMelatih dan mengatur jadwal tim customer service", "Minimal D3/S1 semua jurusan\nPengalaman minimal 3 tahun di customer service, 1 tahun sebagai supervisor\nDiutamakan berpengalaman di layanan kesehatan\nKomunikatif, sabar, dan mampu memimpin tim"], ["Sales & Marketing", "Customer Service Staff", "Melayani pertanyaan, pendaftaran, dan keluhan pelanggan\nMemberi informasi layanan, harga, dan jadwal pemeriksaan\nMencatat interaksi pelanggan dan menindaklanjutinya", "Minimal SMA/SMK, diutamakan D3\nFresh graduate dipersilakan\nRamah, komunikatif, dan berpenampilan rapi\nSiap bekerja shift"], ["Sales & Marketing", "Marketing Communication Staff", "Menyusun materi komunikasi: brosur, rilis, dan materi presentasi\nMengelola event, pameran, dan kegiatan promosi\nMenjaga konsistensi citra merek perusahaan", "Minimal S1 Komunikasi, Pemasaran, atau sejenis\nPengalaman 1 tahun di marketing communication atau humas\nKemampuan menulis dan berbicara di depan umum yang baik\nMenguasai tools desain dasar menjadi nilai tambah"], ["Sales & Marketing", "Sales & Marketing Admin Staff", "Menyiapkan penawaran, kontrak, dan invoice klien\nMerekap data penjualan dan pipeline klien\nMendukung administrasi tim sales dan marketing", "Minimal D3 Administrasi, Manajemen, atau sejenis\nMenguasai spreadsheet dan administrasi dokumen\nTeliti, rapi, dan tertib waktu\nFresh graduate dipersilakan"], ["Sales & Marketing", "Sales & Marketing Coordinator", "Mengoordinasikan kegiatan tim sales dan marketing harian\nMemantau pencapaian target dan menyusun laporan berkala\nMenjadi penghubung antara tim sales, operasional, dan klien", "Minimal S1 Manajemen, Pemasaran, atau sejenis\nPengalaman minimal 2 tahun di sales/marketing\nKemampuan koordinasi, analisis data, dan pelaporan yang baik\nDiutamakan berpengalaman di layanan kesehatan"], ["Finance & Accounting", "Finance & Accounting Manager", "Memimpin fungsi keuangan, akuntansi, pajak, dan anggaran\nMenyusun laporan keuangan dan analisis untuk direksi\nMengelola arus kas, penagihan, dan hubungan dengan bank serta auditor", "Minimal S1 Akuntansi, diutamakan memiliki sertifikasi (CA/Brevet)\nPengalaman minimal 5 tahun di finance/accounting, 2 tahun sebagai manajer\nMenguasai PSAK, perpajakan, dan software akuntansi\nDiutamakan berpengalaman di industri layanan kesehatan"], ["Finance & Accounting", "Finance & Accounting Staff", "Mencatat transaksi, jurnal, dan rekonsiliasi bank\nMengelola tagihan klien, piutang, dan pembayaran vendor\nMembantu penyusunan laporan keuangan dan pajak bulanan", "Minimal D3/S1 Akuntansi\nFresh graduate dipersilakan, pengalaman 1 tahun menjadi nilai tambah\nMemahami jurnal, perpajakan dasar (Brevet A/B nilai tambah)\nMenguasai spreadsheet dan software akuntansi"]];

function setAdminPassword(email, password, nama) {
  email = String(email || ADMIN_EMAIL).toLowerCase();
  password = password || ADMIN_PASSWORD;
  const a = rows_('Admins').find(x => x.Email === email);
  if (a) update_('Admins', 'Email', email, { Password_Hash: hashPw_(password) });
  else append_('Admins', { Email: email, Nama: nama || 'Admin HR', Password_Hash: hashPw_(password) });
}

/** Dipanggil trigger tiap jam: tutup lowongan yang lewat batas waktu. */
function autoCloseJobs() {
  const now = new Date();
  rows_('Jobs').forEach(j => {
    const st = new Date(j.Batas_Waktu_Tutup) < now ? 'Closed' : 'Open';
    if (j.Status_Job !== st) update_('Jobs', 'Job_ID', j.Job_ID, { Status_Job: st });
  });
}

// ====== ENTRY POINT ======
function doGet() {
  return ContentService.createTextOutput(NAMA_PORTAL + ' API aktif.');
}
function doPost(e) {
  let out;
  try {
    const req = JSON.parse(e.postData.contents);
    const fn = API[req.action];
    if (!fn) throw new Error('Aksi tidak dikenal: ' + req.action);
    out = { ok: true, data: fn(req.token, req.data || {}) };
  } catch (err) {
    out = { ok: false, error: err.message || String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// ====== API ======
const API = {
  'config.get': () => ({ PDP_HTML: PDP_HTML, NAMA_PERUSAHAAN: NAMA_PERUSAHAAN, NAMA_PORTAL: NAMA_PORTAL }),

  'jobs.list': () => rows_('Jobs').map(j => Object.assign(j, { Status_Job: jobState_(j) === 'Closed' ? 'Closed' : 'Open' })),

  'auth.register': (_, d) => withLock_(() => {
    const email = String(d.email || '').trim().toLowerCase(), nik = String(d.nik || '').trim(), nama = String(d.nama || '').trim();
    if (!nama) fail_('Nama wajib diisi.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fail_('Format email belum benar.');
    if (!/^\d{16}$/.test(nik)) fail_('NIK harus 16 digit angka.');
    if (String(d.password || '').length < 8) fail_('Password minimal 8 karakter.');
    const users = rows_('Users');
    if (users.some(u => u.NIK === nik)) fail_('NIK ini sudah terdaftar. Silakan masuk atau pakai Lupa Password.');
    if (users.some(u => u.Email === email)) fail_('Email ini sudah terdaftar.');
    const u = { User_ID: id_('USR'), NIK: nik, Nama_Lengkap: nama, Email: email, Password_Hash: hashPw_(d.password), Created_At: new Date().toISOString() };
    append_('Users', u);
    return { token: newSession_(u.User_ID, 'user'), role: 'user' };
  }),

  'auth.login': (_, d) => {
    const id = String(d.id || '').trim().toLowerCase();
    const u = rows_('Users').find(u => u.Email === id || u.NIK === id);
    if (!u || !checkPw_(d.password, u.Password_Hash)) fail_('Email/NIK atau password salah.');
    return { token: newSession_(u.User_ID, 'user'), role: 'user' };
  },

  'auth.forgot': (_, d) => {
    const email = String(d.email || '').trim().toLowerCase();
    const u = rows_('Users').find(u => u.Email === email);
    if (u) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      CacheService.getScriptCache().put('reset:' + email, code, 15 * 60);
      MailApp.sendEmail({ to: email, subject: NAMA_PORTAL + ' — Kode reset password', htmlBody:
        '<p>Halo ' + escH_(u.Nama_Lengkap) + ',</p><p>Kode reset password kamu: <b style="font-size:20px">' + code + '</b></p><p>Kode berlaku 15 menit. Abaikan email ini kalau kamu tidak memintanya.</p>' });
    }
    return { sent: true };
  },

  'auth.reset': (_, d) => {
    const email = String(d.email || '').trim().toLowerCase(), cache = CacheService.getScriptCache();
    const code = cache.get('reset:' + email);
    if (!code || code !== String(d.code || '').trim()) fail_('Kode salah atau sudah kedaluwarsa.');
    if (String(d.password || '').length < 8) fail_('Password minimal 8 karakter.');
    update_('Users', 'Email', email, { Password_Hash: hashPw_(d.password) });
    cache.remove('reset:' + email);
    return { ok: true };
  },

  'auth.logout': (tok) => { if (tok) CacheService.getScriptCache().remove('s:' + tok); return {}; },

  'admin.login': (_, d) => {
    const email = String(d.email || '').trim().toLowerCase();
    const a = rows_('Admins').find(a => a.Email === email);
    if (!a || !checkPw_(d.password, a.Password_Hash)) fail_('Email atau password admin salah.');
    return { token: newSession_(a.Email, 'admin'), role: 'admin', nama: a.Nama };
  },

  // ---- Pelamar ----
  'me.get': (tok) => {
    const u = needUser_(tok);
    return {
      user: pubUser_(u),
      exps: rows_('Work_Experience').filter(e => e.User_ID === u.User_ID),
      health: rows_('Health_Screening').find(h => h.User_ID === u.User_ID) || null,
      apps: rows_('Applications').filter(a => a.User_ID === u.User_ID).map(pubApp_)
    };
  },

  'me.saveProfile': (tok, d) => withLock_(() => {
    const u = needUser_(tok), p = d.profile || {}, patch = {};
    PROFILE_FIELDS.forEach(k => { if (k in p) patch[k] = String(p[k]).trim().slice(0, 500); });
    if ('Simpan_Data' in patch && ['', 'Ya', 'Tidak'].indexOf(patch.Simpan_Data) < 0) fail_('Pilihan penyimpanan data tidak valid.');
    if (patch.Nama_Lengkap === '') delete patch.Nama_Lengkap;
    update_('Users', 'User_ID', u.User_ID, patch);
    deleteWhere_('Work_Experience', r => r.User_ID === u.User_ID);
    (d.exps || []).forEach(e => append_('Work_Experience', {
      Exp_ID: e.Exp_ID || id_('EXP'), User_ID: u.User_ID, Nama_Perusahaan: e.Nama_Perusahaan, Jabatan: e.Jabatan,
      Tahun_Mulai: e.Tahun_Mulai, Tahun_Selesai: e.Tahun_Selesai, Uraian_Tugas: e.Uraian_Tugas }));
    return { ok: true };
  }),

  'me.upload': (tok, d) => {
    const u = needUser_(tok), isFoto = d.kind === 'foto';
    const okTypes = isFoto ? ['image/jpeg','image/png'] : ['application/pdf'], max = (isFoto ? 2 : 5) * 1024 * 1024;
    if (okTypes.indexOf(d.mime) < 0) fail_(isFoto ? 'Foto harus JPG atau PNG.' : 'CV harus berformat PDF.');
    const bytes = Utilities.base64Decode(d.data);
    if (bytes.length > max) fail_('Ukuran file melebihi batas.');
    const folder = userFolder_(u);
    const old = isFoto ? u.URL_Foto : u.URL_CV;
    if (old) { try { DriveApp.getFileById(old).setTrashed(true); } catch (e) {} }
    const ext = isFoto ? (d.mime === 'image/png' ? '.png' : '.jpg') : '.pdf';
    const f = folder.createFile(Utilities.newBlob(bytes, d.mime, (isFoto ? 'Foto ' : 'CV ') + u.Nama_Lengkap + ext));
    update_('Users', 'User_ID', u.User_ID, isFoto ? { URL_Foto: f.getId() } : { URL_CV: f.getId() });
    return { id: f.getId() };
  },

  'me.file': (tok, d) => {
    const u = needUser_(tok), id = d.kind === 'foto' ? u.URL_Foto : u.URL_CV;
    return id ? fileOut_(id) : null;
  },

  'me.saveHealth': (tok, d) => withLock_(() => {
    const u = needUser_(tok), h = { User_ID: u.User_ID, Updated_At: new Date().toISOString() };
    HQ.forEach(([k, det]) => {
      h[k] = d[k] === 'Ya' ? 'Ya' : 'Tidak';
      if (det) { h[det] = h[k] === 'Ya' ? String(d[det] || '').trim() : ''; if (h[k] === 'Ya' && !h[det]) fail_('Tambahkan keterangan untuk jawaban "Ya".'); }
    });
    h.Kondisi_Khusus = String(d.Kondisi_Khusus || '').trim();
    deleteWhere_('Health_Screening', r => r.User_ID === u.User_ID);
    append_('Health_Screening', h);
    return { ok: true };
  }),

  'me.apply': (tok, d) => {
    const u = needUser_(tok);
    const app = withLock_(() => {
      const j = rows_('Jobs').find(j => j.Job_ID === d.jobId);
      if (!j) fail_('Lowongan tidak ditemukan.');
      if (jobState_(j) !== 'Open') fail_('Lowongan ini sedang tidak menerima lamaran.');
      if (d.agreed !== true) fail_('Persetujuan PDP diperlukan sebelum lamaran dikirim.');
      if (['Ya', 'Tidak'].indexOf(d.simpan) < 0) fail_('Pilih dulu opsi penyimpanan data di surat PDP.');
      const pf = d.pref || {}, k1 = String(pf.Pref_Kota_1 || '').trim(), ket = String(pf.Ket_Alasan || '').trim();
      if (!k1 || ALASAN.indexOf(pf.Alasan_Pref) < 0 || (pf.Alasan_Pref === 'Lainnya' && !ket)) fail_('Lengkapi preferensi kota penempatan dan alasannya.');
      const k2 = String(pf.Pref_Kota_2 || '').trim();
      if (k2 && k2.toLowerCase() === k1.toLowerCase()) fail_('Dua kota pilihan tidak boleh sama.');
      const fx = String(j.Lokasi || '').split(',').map(x => x.trim().toLowerCase()).filter(String);
      if (fx.length && [k1, k2].filter(String).some(k => fx.indexOf(k.toLowerCase()) < 0)) fail_('Kota pilihan harus dari kota yang dibuka untuk posisi ini.');
      const need = PROFILE_REQ.filter(k => !String(u[k] || '').trim());
      if (need.length) fail_('Profil belum lengkap.');
      if (!rows_('Health_Screening').some(h => h.User_ID === u.User_ID)) fail_('Screening kesehatan belum diisi.');
      if (rows_('Applications').some(a => a.User_ID === u.User_ID && a.Job_ID === j.Job_ID)) fail_('Kamu sudah melamar posisi ini.');
      // validasi tanda tangan QR: isi harus Nama | NIK | Timestamp | ID Dokumen, timestamp maks 1 jam lalu
      const ts = new Date(d.timestamp);
      if (isNaN(ts) || Math.abs(Date.now() - ts.getTime()) > 3600 * 1000) fail_('Tanda tangan kedaluwarsa. Silakan tanda tangani ulang.');
      const expected = [u.Nama_Lengkap, u.NIK, d.timestamp, d.docId].join(' | ');
      if (d.qrPayload !== expected || !/^PDP-[A-Z0-9]+$/.test(d.docId || '')) fail_('Data tanda tangan tidak valid.');
      if (!/^data:image\/(png|gif);base64,[A-Za-z0-9+/=]+$/.test(d.qrImg || '') || d.qrImg.length > 45000) fail_('Gambar QR tidak valid.');
      const a = { App_ID: id_('APP'), User_ID: u.User_ID, Job_ID: j.Job_ID, Tgl_Apply: d.timestamp, Status_Tahapan: 'Applied', Status_Akhir: 'In Progress',
        Status_PDP: 'Agreed', QR_Payload: d.qrPayload, Doc_ID: d.docId, QR_Img: d.qrImg, URL_PDF_PDP: '', Catatan_Admin: '',
        Riwayat: JSON.stringify([{ s: 'Applied', at: d.timestamp }]), Pilihan_Simpan: d.simpan,
        Pref_Kota_1: k1, Pref_Kota_2: k2, Alasan_Pref: pf.Alasan_Pref, Ket_Alasan: ket, Penempatan: '' };
      append_('Applications', a);
      update_('Users', 'User_ID', u.User_ID, { Simpan_Data: d.simpan });
      a.job = j;
      return a;
    });
    // PDF + email di luar lock biar tidak menahan pelamar lain
    let emailed = false;
    try {
      const pdf = Utilities.newBlob(letterHtml_(u, app.job, app), 'text/html', 'pdp.html').getAs('application/pdf')
        .setName('PDP ' + u.Nama_Lengkap + ' ' + app.Doc_ID + '.pdf');
      const file = subFolder_('PDP').createFile(pdf);
      update_('Applications', 'App_ID', app.App_ID, { URL_PDF_PDP: file.getUrl() });
      app.URL_PDF_PDP = file.getUrl();
      MailApp.sendEmail({ to: u.Email, subject: NAMA_PORTAL + ' — Lamaran ' + app.job.Judul_Posisi + ' diterima',
        htmlBody: '<p>Halo ' + escH_(u.Nama_Lengkap) + ',</p><p>Lamaran kamu untuk posisi <b>' + escH_(app.job.Judul_Posisi) + '</b> sudah kami terima. Terlampir salinan surat persetujuan pemrosesan data pribadi (PDP) yang kamu tanda tangani secara digital.</p><p>Pantau status lamaran kamu di ' + NAMA_PORTAL + '.</p><p style="background:#fff4e0;border-left:4px solid #9a5b00;padding:10px 12px"><b>Penting:</b> ' + escH_(DISCLAIMER) + '</p>',
        attachments: [pdf] });
      emailed = true;
    } catch (e) { console.error('PDF/email gagal: ' + e); }
    delete app.job;
    return { app: pubApp_(app), emailed: emailed };
  },

  // ---- Admin ----
  'admin.data': (tok) => {
    needAdmin_(tok);
    return {
      jobs: API['jobs.list'](),
      users: rows_('Users').map(pubUser_),
      health: rows_('Health_Screening'),
      apps: rows_('Applications').map(a => { a.Riwayat = parseJ_(a.Riwayat); delete a.QR_Img; return a; })
    };
  },

  'admin.saveJob': (tok, d) => withLock_(() => {
    needAdmin_(tok);
    const src = d.job || {}, j = {};
    SCHEMA.Jobs.forEach(k => { if (k in src) j[k] = String(src[k]).trim(); });
    if (!j.Judul_Posisi || !j.Batas_Waktu_Tutup) fail_('Judul posisi dan batas waktu wajib diisi.');
    if (new Date(j.Batas_Waktu_Tutup) <= new Date(j.Tgl_Buka)) fail_('Batas waktu tutup harus setelah tanggal buka.');
    j.Status_Job = new Date(j.Batas_Waktu_Tutup) < new Date() ? 'Closed' : 'Open';
    if (j.Job_ID) { if (!rows_('Jobs').some(x => x.Job_ID === j.Job_ID)) fail_('Lowongan tidak ditemukan'); update_('Jobs', 'Job_ID', j.Job_ID, j); }
    else { j.Job_ID = id_('JOB'); append_('Jobs', j); }
    return { job: j };
  }),

  'admin.deleteJob': (tok, d) => withLock_(() => {
    needAdmin_(tok);
    if (rows_('Applications').some(a => a.Job_ID === d.jobId)) fail_('Lowongan ini sudah punya pelamar. Ubah batas waktunya saja supaya tertutup, biar data pelamar tetap aman.');
    deleteWhere_('Jobs', r => r.Job_ID === d.jobId);
    return {};
  }),

  'admin.candidate': (tok, d) => {
    needAdmin_(tok);
    const u = rows_('Users').find(u => u.User_ID === d.userId);
    if (!u) fail_('Kandidat tidak ditemukan.');
    return {
      user: pubUser_(u),
      exps: rows_('Work_Experience').filter(e => e.User_ID === u.User_ID),
      health: rows_('Health_Screening').find(h => h.User_ID === u.User_ID) || null,
      apps: rows_('Applications').filter(a => a.User_ID === u.User_ID).map(a => { a.Riwayat = parseJ_(a.Riwayat); return a; })
    };
  },

  'admin.file': (tok, d) => { needAdmin_(tok); return fileOut_(d.id); },

  'admin.setPlacement': (tok, d) => withLock_(() => {
    needAdmin_(tok);
    if (!update_('Applications', 'App_ID', d.appId, { Penempatan: String(d.kota || '').trim() })) fail_('Lamaran tidak ditemukan.');
    return { ok: true };
  }),

  'admin.updateStatus': (tok, d) => withLock_(() => {
    needAdmin_(tok);
    if (STAGES.indexOf(d.stage) < 0) fail_('Tahapan tidak dikenal');
    const ids = d.appIds || [], now = new Date().toISOString(), note = String(d.note || '').trim();
    const sh = sheet_('Applications'), data = sh.getDataRange().getValues(), H = data[0];
    const c = k => H.indexOf(k);
    let n = 0;
    for (let i = 1; i < data.length; i++) {
      if (ids.indexOf(String(data[i][c('App_ID')])) < 0) continue;
      const hist = parseJ_(data[i][c('Riwayat')]); hist.push({ s: d.stage, at: now, note: note });
      data[i][c('Status_Tahapan')] = d.stage;
      data[i][c('Status_Akhir')] = d.stage === 'Hired' ? 'Lolos' : d.stage === 'Rejected' ? 'Gagal' : 'In Progress';
      data[i][c('Riwayat')] = JSON.stringify(hist);
      if (note) { const old = String(data[i][c('Catatan_Admin')] || ''); data[i][c('Catatan_Admin')] = (old ? old + '\n' : '') + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'd MMM yyyy') + ' · ' + note; }
      sh.getRange(i + 1, 1, 1, H.length).setValues([data[i]]);
      n++;
    }
    return { updated: n };
  })
};

// ====== HELPER: SHEET ======
function sheet_(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) fail_('Sheet ' + name + ' belum ada. Jalankan setup().');
  ensureCols_(sh, name);
  return sh;
}
// Tambah otomatis kolom baru dari SCHEMA (di ujung kanan) kalau sheet lama belum punya, tanpa menggeser data lama.
const CHECKED_ = {};
function ensureCols_(sh, name) {
  if (CHECKED_[name] || !SCHEMA[name]) return;
  CHECKED_[name] = true;
  const last = Math.max(sh.getLastColumn(), 1), H = sh.getRange(1, 1, 1, last).getValues()[0].map(String);
  const miss = SCHEMA[name].filter(k => H.indexOf(k) < 0);
  if (!miss.length) return;
  const start = H.filter(h => h !== '').length ? last + 1 : 1;
  if (sh.getMaxColumns() < start + miss.length - 1) sh.insertColumnsAfter(sh.getMaxColumns(), start + miss.length - 1 - sh.getMaxColumns());
  sh.getRange(1, start, 1, miss.length).setValues([miss]).setFontWeight('bold');
  sh.getRange(1, start, sh.getMaxRows(), miss.length).setNumberFormat('@');
}
function rows_(name) {
  const v = sheet_(name).getDataRange().getValues(), H = v[0];
  return v.slice(1).filter(r => r.join('') !== '').map(r => { const o = {}; H.forEach((h, i) => o[h] = r[i] instanceof Date ? r[i].toISOString() : String(r[i])); return o; });
}
function append_(name, obj) {
  const sh = sheet_(name), H = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  sh.appendRow(H.map(k => obj[k] == null ? '' : String(obj[k]))); // ikuti urutan header di sheet
}
function update_(name, keyCol, keyVal, patch) {
  const sh = sheet_(name), v = sh.getDataRange().getValues(), H = v[0], ki = H.indexOf(keyCol);
  for (let i = 1; i < v.length; i++) if (String(v[i][ki]) === String(keyVal)) {
    Object.keys(patch).forEach(k => { const ci = H.indexOf(k); if (ci >= 0 && k !== keyCol) v[i][ci] = patch[k] == null ? '' : String(patch[k]); });
    sh.getRange(i + 1, 1, 1, H.length).setValues([v[i]]);
    return true;
  }
  return false;
}
function deleteWhere_(name, pred) {
  const sh = sheet_(name), v = sh.getDataRange().getValues(), H = v[0];
  for (let i = v.length - 1; i >= 1; i--) { const o = {}; H.forEach((h, j) => o[h] = String(v[i][j])); if (pred(o)) sh.deleteRow(i + 1); }
}
function withLock_(fn) { const l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { l.releaseLock(); } }

// ====== HELPER: AUTH ======
function hashPw_(pw) { const salt = Utilities.getUuid().replace(/-/g, ''); return salt + ':' + sha256_(salt + '|' + pw); }
function checkPw_(pw, stored) { const p = String(stored || '').split(':'); return p.length === 2 && sha256_(p[0] + '|' + pw) === p[1]; }
function sha256_(s) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join(''); }
function newSession_(id, role) { const t = Utilities.getUuid() + Utilities.getUuid(); CacheService.getScriptCache().put('s:' + t, JSON.stringify({ id: id, role: role }), SESSION_HOURS * 3600); return t; }
function session_(tok) { const s = tok && CacheService.getScriptCache().get('s:' + tok); if (!s) fail_('Sesi habis, silakan masuk lagi.'); return JSON.parse(s); }
function needUser_(tok) { const s = session_(tok); if (s.role !== 'user') fail_('Akses ditolak'); const u = rows_('Users').find(u => u.User_ID === s.id); if (!u) fail_('Sesi habis, silakan masuk lagi.'); return u; }
function needAdmin_(tok) { const s = session_(tok); if (s.role !== 'admin') fail_('Khusus admin'); return s; }

// ====== HELPER: LAIN-LAIN ======
function fail_(m) { throw new Error(m); }
function id_(p) { return p + '-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase(); }
function parseJ_(s) { try { return JSON.parse(s) || []; } catch (e) { return []; } }
function escH_(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function pubUser_(u) { const o = Object.assign({}, u); delete o.Password_Hash; delete o.Folder_ID; return o; }
function pubApp_(a) { const o = Object.assign({}, a); delete o.Catatan_Admin; o.Riwayat = (typeof a.Riwayat === 'string' ? parseJ_(a.Riwayat) : a.Riwayat || []).map(x => ({ s: x.s, at: x.at })); return o; }
function jobState_(j) {
  const now = Date.now(), o = new Date(j.Tgl_Buka).getTime(), c = new Date(j.Batas_Waktu_Tutup).getTime();
  if (!isNaN(o) && now < o) return 'Soon';
  if (!isNaN(c) && now > c) return 'Closed';
  return 'Open';
}
function rootFolder_() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('ROOT_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(NAMA_PORTAL + ' - Arsip'); p.setProperty('ROOT_FOLDER', f.getId()); return f;
}
function subFolder_(name) { const r = rootFolder_(), it = r.getFoldersByName(name); return it.hasNext() ? it.next() : r.createFolder(name); }
function userFolder_(u) {
  if (u.Folder_ID) { try { return DriveApp.getFolderById(u.Folder_ID); } catch (e) {} }
  const f = subFolder_('Kandidat').createFolder(u.NIK + ' - ' + u.Nama_Lengkap);
  update_('Users', 'User_ID', u.User_ID, { Folder_ID: f.getId() });
  return f;
}
function fileOut_(id) {
  try { const f = DriveApp.getFileById(id), b = f.getBlob(); return { name: f.getName(), mime: b.getContentType(), data: Utilities.base64Encode(b.getBytes()) }; }
  catch (e) { return null; }
}
function fmtDT_(iso) { return Utilities.formatDate(new Date(iso), Session.getScriptTimeZone(), 'd MMM yyyy, HH:mm'); }
function letterHtml_(u, j, a) {
  const opts = [['Ya', 'Ya, data saya <b>boleh disimpan</b> dalam basis data kandidat dan saya bersedia dihubungi untuk lowongan lain yang sesuai selama masa berlaku persetujuan.'],
                ['Tidak', 'Tidak, data saya <b>hanya digunakan</b> untuk lowongan yang saya lamar saat ini.']];
  const box = '<div class="box">' + opts.map(o => '<div class="opt">' + (a.Pilihan_Simpan === o[0] ? '&#9745;' : '&#9744;') + '&nbsp; ' + o[1] + '</div>').join('') + '</div>';
  const css = 'body{font-family:Arial,"Liberation Sans",sans-serif;font-size:10pt;line-height:1.45;color:#222;padding:10px}' +
    'h1{text-align:center;font-size:14pt;margin:0 0 4pt}.sub{text-align:center;font-size:9.5pt;color:#555;margin-bottom:10pt}hr{border:0;border-top:1.5px solid #333;margin:8pt 0 14pt}' +
    'h2{font-size:11pt;margin:11pt 0 4pt}p{margin:0 0 7pt;text-align:justify}ol,ul{margin:0 0 8pt;padding-left:20pt}li{margin-bottom:3pt}ol.alpha{list-style-type:lower-alpha}' +
    'table.data{width:100%;border-collapse:collapse;margin:4pt 0 6pt}table.data th,table.data td{border:1px solid #999;padding:5pt 7pt;vertical-align:top;text-align:left}table.data th{background:#eef2f6}table.data ul{margin:0;padding-left:14pt}' +
    '.note{font-size:9.5pt;color:#444}.box{border:1px solid #bbb;background:#fafafa;padding:7pt 10pt;margin:6pt 0 8pt}.opt{margin:3pt 0}.sign{margin-top:16pt;border-top:1.5px solid #333;padding-top:10pt}.sign td{padding:2pt 6pt 2pt 0;vertical-align:top}';
  return '<html><head><style>' + css + '</style></head><body>' +
    '<h1>Surat Pernyataan Persetujuan Pemrosesan Data Pribadi</h1><div class="sub">' + escH_(NAMA_PORTAL) + ' &middot; Posisi: ' + escH_(j.Judul_Posisi) + '</div><hr>' +
    PDP_HTML.split('{NAMA_PERUSAHAAN}').join(escH_(NAMA_PERUSAHAAN)).replace('{{PILIHAN_SIMPAN}}', box) +
    '<table class="sign" style="width:100%"><tr><td><table>' +
    '<tr><td><b>Nama Lengkap</b></td><td>: ' + escH_(u.Nama_Lengkap) + '</td></tr><tr><td><b>NIK</b></td><td>: ' + escH_(u.NIK) + '</td></tr>' +
    '<tr><td><b>Tanggal &amp; Waktu Persetujuan</b></td><td>: ' + fmtDT_(a.Tgl_Apply) + '</td></tr><tr><td><b>ID Dokumen</b></td><td>: ' + escH_(a.Doc_ID) + '</td></tr>' +
    '<tr><td colspan="2" class="note" style="padding-top:6pt">Disetujui secara elektronik melalui ' + escH_(NAMA_PORTAL) + '.</td></tr></table></td>' +
    '<td style="text-align:right;width:3.4cm"><img src="' + a.QR_Img + '" width="120" height="120"></td></tr></table>' +
    '<p class="note">Isi QR: ' + escH_(a.QR_Payload) + '</p></body></html>';
}
