document.addEventListener('DOMContentLoaded', () => {
    const ctaButton = document.getElementById('cta-button');
    const formSection = document.getElementById('form-section');
    const registrationForm = document.getElementById('registration-form');
    const submitBtn = document.getElementById('submit-btn');
    const formStatus = document.getElementById('form-status');

    // Smooth scroll
    ctaButton.addEventListener('click', () => {
        formSection.scrollIntoView({ behavior: 'smooth' });
    });

    // Form submission
    registrationForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        submitBtn.disabled = true;
        submitBtn.textContent = 'กำลังส่งข้อมูล...';
        formStatus.textContent = '';
        formStatus.className = 'form-status';

        const formData = new FormData(registrationForm);

        try {
            // ใส่ URL Backend ที่ deploy จริง
            const response = await fetch('https://YOUR_BACKEND_URL/submit-form', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                formStatus.textContent = 'ส่งข้อมูลสำเร็จ! ขอบคุณครับ';
                formStatus.classList.add('success');
                registrationForm.reset();
            } else {
                throw new Error(result.message || 'เกิดข้อผิดพลาด');
            }
        } catch (err) {
            console.error('Submission Error:', err);
            formStatus.textContent = 'เกิดข้อผิดพลาด กรุณาลองใหม่';
            formStatus.classList.add('error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'ส่งข้อมูล';
        }
    });
});
