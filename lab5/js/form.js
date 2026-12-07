class FormData {
    constructor({ name, email, password, genre, message, consent }) {
        this.name      = name;
        this.email     = email;
        this.password  = password;
        this.genre     = genre;
        this.message   = message;
        this.consent   = consent;
        this.createdAt = new Date().toLocaleString('ru-RU');
    }

    print() {
        console.log('=== Данные формы ===');
        console.log(`Имя:       ${this.name}`);
        console.log(`Email:     ${this.email}`);
        console.log(`Пароль:    ${'*'.repeat(this.password.length)}`);
        console.log(`Жанр:      ${this.genre}`);
        console.log(`Сообщение: ${this.message || '—'}`);
        console.log(`Согласие:  ${this.consent ? 'да' : 'нет'}`);
        console.log(`Время:     ${this.createdAt}`);
        console.log('====================');
    }

    toJSON() {
        return { ...this };
    }
}

const validators = {
    name(v) {
        v = v.trim();
        if (!v) return 'Введите имя';
        if (v.length < 2) return 'Имя слишком короткое (минимум 2 символа)';
        if (!/^[A-Za-zА-Яа-яЁё\s\-]+$/.test(v)) return 'Имя может содержать только буквы, пробел и дефис';
        return '';
    },
    email(v) {
        v = v.trim();
        if (!v) return 'Введите email';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Формат: name@example.com';
        return '';
    },
    password(v) {
        if (!v) return 'Введите пароль';
        if (v.length < 6) return `Ещё минимум ${6 - v.length} симв. (нужно 6+)`;
        if (!/\d/.test(v)) return 'Добавьте хотя бы одну цифру';
        if (!/[A-Za-zА-Яа-я]/.test(v)) return 'Добавьте хотя бы одну букву';
        return '';
    },
    genre(v) {
        return v ? '' : 'Выберите жанр';
    },
    message(v) {
        return v.length > 300 ? 'Сообщение слишком длинное (максимум 300 символов)' : '';
    },
    consent(checked) {
        return checked ? '' : 'Необходимо согласие на обработку данных';
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const form   = document.getElementById('contact-form');
    const status = document.getElementById('form-status');
    const button = document.getElementById('submit-btn');
    const fields = Object.keys(validators);

    const getValue = (name) =>
        name === 'consent' ? form.consent.checked : form[name].value;

    function showHint(name, text) {
        const hint  = document.getElementById(`hint-${name}`);
        const input = form[name];
        hint.textContent = text;
        hint.classList.toggle('form__hint--error', Boolean(text));
        hint.classList.toggle('form__hint--ok', !text);
        if (name !== 'consent') {
            input.classList.toggle('form__input--invalid', Boolean(text));
            input.classList.toggle('form__input--valid', !text);
        }
    }

    function validateField(name) {
        const error = validators[name](getValue(name));
        showHint(name, error);
        return !error;
    }

    fields.forEach((name) => {
        const el = form[name];
        const evt = (name === 'genre' || name === 'consent') ? 'change' : 'input';
        el.addEventListener(evt, () => validateField(name));
        el.addEventListener('blur', () => validateField(name));
    });

    form.message.addEventListener('input', () => {
        const left = 300 - form.message.value.length;
        if (left >= 0) {
            const hint = document.getElementById('hint-message');
            hint.textContent = `Осталось символов: ${left}`;
            hint.className = 'form__hint';
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        status.className = 'form__status';

        const allValid = fields.map(validateField).every(Boolean);
        if (!allValid) {
            status.classList.add('form__status--error');
            status.textContent = 'Исправьте ошибки в форме';
            return;
        }

        const data = new FormData({
            name:     form.name.value.trim(),
            email:    form.email.value.trim(),
            password: form.password.value,
            genre:    form.genre.value,
            message:  form.message.value.trim(),
            consent:  form.consent.checked
        });
        data.print();

        button.disabled = true;
        status.textContent = 'Отправка...';
        try {
            const response = await fetch(`${API_URL}/feedback`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                throw new Error(`Сервер вернул ошибку ${response.status}`);
            }
            const result = await response.json();
            console.log('Ответ сервера:', result);

            status.classList.add('form__status--ok');
            status.textContent = 'Данные отправлены. Спасибо!';
            form.reset();
            fields.forEach((n) => {
                const hint = document.getElementById(`hint-${n}`);
                hint.textContent = '';
                hint.className = 'form__hint';
                if (n !== 'consent') form[n].classList.remove('form__input--valid', 'form__input--invalid');
            });
        } catch (err) {
            console.error(err);
            status.classList.add('form__status--error');
            status.textContent = 'Не удалось отправить: ' + err.message;
        } finally {
            button.disabled = false;
        }
    });
});
