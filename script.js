const showSpeechBubble = (text) => {
        speechBubble.textContent = text;
        speechBubble.style.opacity = '1';
        speechBubble.style.visibility = 'visible';
        
        // Sembunyikan bubble setelah 4 detik
        setTimeout(() => {
            speechBubble.style.opacity = '0';
            speechBubble.style.visibility = 'hidden';
        }, 4000);
    };
document.addEventListener('DOMContentLoaded', () => {
    // 1. Dark Mode Toggle
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const body = document.body;

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDarkMode = localStorage.getItem('darkMode') === 'true' || (localStorage.getItem('darkMode') === null && prefersDark);

    if (isDarkMode) {
        body.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }

    darkModeToggle.addEventListener('click', () => {
        const isCurrentlyDark = body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', isCurrentlyDark);

        if (isCurrentlyDark) {
            darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    });

    // 2. Pet Animasi & Interaksi
    const petContainer = document.getElementById('pet-container');
    const speechBubble = document.getElementById('pet-speech-bubble');
    
    const messages = [
        "Hai! Mari kita lihat detail pengalaman Endri.",
        "Endri adalah SQA Engineer di Samsung sejak 2016.",
        "Keahlian utamanya? Testing dan SQL!",
        "Silakan tinggalkan kesan Anda di Buku Tamu di bawah!",
        "Anda bisa mengganti ikon pet ini dengan GIF lho!",
        "Silakan jelajahi profil ini lebih lanjut!"
    ];

    let messageIndex = 0;

    const showSpeechBubble = (text) => {
        speechBubble.textContent = text;
        speechBubble.style.opacity = '1';
        speechBubble.style.visibility = 'visible';
        
        setTimeout(() => {
            speechBubble.style.opacity = '0';
            speechBubble.style.visibility = 'hidden';
        }, 4000);
    };

    setTimeout(() => showSpeechBubble(messages[0]), 2000); 

    petContainer.addEventListener('click', () => {
        messageIndex = (messageIndex + 1) % messages.length;
        showSpeechBubble(messages[messageIndex]);
    });
    
    // 3. Animasi Scroll (Sederhana)
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            } else {
                entry.target.classList.remove('visible');
            }
        });
    }, { threshold: 0.1 }); 

    document.querySelectorAll('.section').forEach((section) => {
        observer.observe(section);
    });
    
    // Tambahkan gaya dasar untuk animasi scroll (Jika tidak ada di CSS)
    const style = document.createElement('style');
    style.innerHTML = `
        .section {
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.8s ease-out, transform 0.8s ease-out;
        }
        .section.visible {
            opacity: 1;
            transform: translateY(0);
        }
    `;
    document.head.appendChild(style);


    // 4. Guestbook AJAX Handler
    const guestbookForm = document.getElementById('guestbook-form');
    const formStatus = document.getElementById('form-status');
    const entriesList = document.getElementById('entries-list');

    const loadGuestbookEntries = async () => {
        entriesList.innerHTML = '<p class="loading-message">Memuat pesan...</p>';
        try {
            // Asumsi: submit_guestbook.php akan mengembalikan JSON list entries saat diakses dengan GET
            const response = await fetch('submit_guestbook.php?action=load', { method: 'GET' });
            const data = await response.json();

            if (data.success && data.entries) {
                entriesList.innerHTML = '';
                
                if (data.entries.length === 0) {
                     entriesList.innerHTML = '<p class="status-message">Belum ada pesan. Jadilah yang pertama!</p>';
                     return;
                }

                data.entries.forEach(entry => {
                    const entryDiv = document.createElement('div');
                    entryDiv.className = 'entry-item';
                    entryDiv.innerHTML = `
                        <p class="entry-name">**${entry.name}**</p>
                        <p class="entry-text">"${entry.message}"</p>
                        <span class="entry-date">${entry.date}</span>
                    `;
                    entriesList.appendChild(entryDiv);
                });
            } else {
                entriesList.innerHTML = `<p class="status-message" style="color: red;">[Simulasi] Gagal memuat pesan. Pastikan submit_guestbook.php ada dan berfungsi.</p>`;
            }
        } catch (error) {
            console.error('Error fetching guestbook:', error);
            entriesList.innerHTML = `<p class="status-message" style="color: orange;">[Simulasi] Koneksi ke backend gagal. Hanya menampilkan pesan placeholder.</p>`;
        }
    };

    guestbookForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(guestbookForm);
        formStatus.textContent = 'Mengirim pesan...';
        formStatus.style.color = '#007bff';

        try {
            // Asumsi: submit_guestbook.php akan memproses POST
            const response = await fetch('submit_guestbook.php', {
                method: 'POST',
                body: formData,
            });
            
            const data = await response.json();

            if (data.success) {
                formStatus.textContent = data.message;
                formStatus.style.color = 'green';
                guestbookForm.reset();
                loadGuestbookEntries();
            } else {
                formStatus.textContent = `Gagal: ${data.message || 'Server error.'}`;
                formStatus.style.color = 'red';
            }
        } catch (error) {
            formStatus.textContent = '[Simulasi] Koneksi ke server gagal. Cek backend PHP Anda.';
            formStatus.style.color = 'red';
            console.error('Submission error:', error);
        }
    });

    // Muat entri saat halaman dibuka (akan gagal jika PHP belum disiapkan)
    loadGuestbookEntries();
    
// 5. Scroll Progress Bar (Rainbow Cat Style)
    const progressBar = document.getElementById('scroll-progress-bar');
    
    const updateProgressBar = () => {
        // Total tinggi dokumen yang dapat discroll
        const totalHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        
        // Posisi scroll saat ini
        const scrolled = window.scrollY;
        
        // Hitung persentase scroll
        const scrollPercent = (scrolled / totalHeight) * 100;
        
        // Terapkan ke lebar bar
        progressBar.style.width = scrollPercent + '%';
    };

    // Panggil fungsi saat event scroll terjadi
    window.addEventListener('scroll', updateProgressBar);
    
    // Panggil sekali saat DOM dimuat untuk posisi awal
    updateProgressBar(); 
});
