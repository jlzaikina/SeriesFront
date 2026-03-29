document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('addSeriesForm');
    const formErrors = document.getElementById('form-errors');
    const submitBtn = document.querySelector('.submit-btn');

    const patterns = {
        title: /^[a-zA-Zа-яА-Я0-9\s\-\.\,]{2,100}$/,
        year: /^(19[5-9]\d|20[0-2]\d|2030)$/,
        seasons: /^([1-9]|[1-4]\d|50)$/,
        rating: /^(10\.0|[0-9](\.\d)?)$/,
        country: /^[a-zA-Zа-яА-Я\s\-]{2,50}$/,
        genres: /^[a-zA-Zа-яА-Я\s\,]{3,100}$/,
        poster: /^[\w\-\.]+\.(jpg|jpeg|png)$/i,
        description: /^.{50,2000}$/,
        director: /^[a-zA-Zа-яА-Я\s\-]{2,50}$/,
        cast: /^[a-zA-Zа-яА-Я\s\,]{3,200}$/,
        duration: /^([5-9]|[1-9]\d|1[0-7]\d|180)$/,
    };

    const validators = {
        title: (value) => {
            if (!value.trim()) return 'Название обязательно для заполнения';
            if (!patterns.title.test(value)) return 'Название должно содержать только буквы, цифры и пробелы (2-100 символов)';
            return '';
        },

        year: (value) => {
            if (!value) return 'Год выхода обязателен';
            const yearNum = parseInt(value);
            if (isNaN(yearNum)) return 'Год должен быть числом';
            if (yearNum < 1950 || yearNum > 2030) return 'Год должен быть в диапазоне 1950-2030';
            return '';
        },

        seasons: (value) => {
            if (!value) return 'Количество сезонов обязательно';
            const seasonsNum = parseInt(value);
            if (isNaN(seasonsNum)) return 'Количество сезонов должно быть числом';
            if (seasonsNum < 1 || seasonsNum > 50) return 'Количество сезонов должно быть от 1 до 50';
            return '';
        },

        rating: (value) => {
            if (!value) return 'Рейтинг обязателен';
            if (!patterns.rating.test(value)) return 'Рейтинг должен быть числом от 0.1 до 10.0 с одной цифрой после точки';
            const ratingNum = parseFloat(value);
            if (ratingNum < 0.1 || ratingNum > 10.0) return 'Рейтинг должен быть от 0.1 до 10.0';
            return '';
        },

        country: (value) => {
            if (!value.trim()) return 'Страна обязательна для заполнения';
            if (!patterns.country.test(value)) return 'Страна должна содержать только буквы русского или английского алфавита';
            return '';
        },

        genres: (value) => {
            if (!value.trim()) return 'Жанры обязательны для заполнения';
            if (!patterns.genres.test(value)) return 'Жанры должны содержать только буквы и запятые';
            return '';
        },

        poster: (value) => {
            if (!value.trim()) return 'Постер обязателен';
            if (!patterns.poster.test(value)) {
             return 'Имя файла должно быть вида: 001.jpg, image.png, photo.webp';
            }
            return '';
        },

        description: (value) => {
            if (!value.trim()) return 'Описание обязательно для заполнения';
            if (value.length < 50) return 'Описание должно содержать не менее 50 символов';
            if (value.length > 2000) return 'Описание должно содержать не более 2000 символов';
            return '';
        },
        
        director: (value) => {
            if (!value.trim()) return 'Режиссер обязателен';
            if (!patterns.director.test(value)) return 'Только буквы, пробелы и дефисы (2-50 символов)';

            const parts = value.trim().split(/\s+/);
            if (parts.length < 2) return 'Укажите фамилию и имя режиссера';

            return '';
        },
        
        cast: (value) => {
            if (!value.trim()) return 'Актеры обязательны';
            if (!patterns.cast.test(value)) return 'Только буквы, пробелы и запятые';

            const actors = value.split(',').filter(actor => actor.trim().length > 0);
            if (actors.length < 2) return 'Укажите хотя бы двух актеров';

            return '';
        },
        
        duration: (value) => {
            if (!value) return 'Продолжительность обязательна';
            const durationNum = parseInt(value);
            if (isNaN(durationNum)) return 'Продолжительность должна быть числом';
            if (durationNum < 5 || durationNum > 180) return 'Продолжительность должна быть от 5 до 180 минут';
            return '';
        }
    };

    function validateField(field) {
        const fieldName = field.name;
        const value = field.value;
        const errorElement = document.getElementById(`${fieldName}-error`);

        const error = validators[fieldName] ? validators[fieldName](value) : '';

        if (error) {
            field.classList.add('error');
            field.classList.remove('valid');
            errorElement.textContent = error;
            return false;
        } else {
            field.classList.remove('error');
            field.classList.add('valid');
            errorElement.textContent = '';
            return true;
        }
    }

    function validateForm() {
        let isValid = true;
        const fields = form.querySelectorAll('input, textarea');

        fields.forEach(field => {
            if (!validateField(field)) {
                isValid = false;
            }
        });

        return isValid;
    }

    function sendToServer(formData) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка...';

        const xhr = new XMLHttpRequest();
        xhr.open('POST', 'https://SeriesBack.onrender.com/add', true);
        xhr.setRequestHeader('Content-Type', 'application/json');

        xhr.onload = function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                try {
                    const result = JSON.parse(xhr.responseText);
                    
                    if (result.success) {
                        alert('Сериал успешно добавлен в каталог!');
                        form.reset();
                        form.querySelectorAll('.valid').forEach(el => el.classList.remove('valid'));
                        formErrors.classList.remove('show');
                    } else {
                        if (result.errors) {
                            form.querySelectorAll('.error-message').forEach(el => el.textContent = '');
                            form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));

                            for (const [field, messages] of Object.entries(result.errors)) {
                                const errorElement = document.getElementById(`${field}-error`);
                                const inputElement = document.getElementById(field);
                                
                                if (errorElement && inputElement) {
                                    const errorMessage = Array.isArray(messages) ? messages[0] : messages;
                                    errorElement.textContent = errorMessage;
                                    inputElement.classList.add('error');
                                }
                            }

                            formErrors.innerHTML = '<strong>Исправьте следующие ошибки:</strong>';
                            formErrors.classList.add('show');
                        } else {
                            alert(result.message || 'Ошибка при добавлении сериала');
                        }
                    }
                } catch (e) {
                    console.error('Ошибка парсинга ответа:', e);
                    alert('Ошибка при обработке ответа сервера');
                }
            } else {
                alert(`Ошибка сервера: ${xhr.status}`);
            }
            
            submitBtn.disabled = false;
            submitBtn.textContent = 'Добавить сериал';
        };

        xhr.onerror = function() {
            console.error('Ошибка сети');
            alert('Ошибка соединения с сервером');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Добавить сериал';
        };

        xhr.send(JSON.stringify(formData));
    }

    form.querySelectorAll('input, textarea').forEach(field => {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => {
            if (field.classList.contains('error')) {
                validateField(field);
            }
        });
    });

    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        formErrors.classList.remove('show');
        formErrors.innerHTML = '';

        if (validateForm()) {
            const seriesData = {
                title: document.getElementById('title').value.trim(),
                genres: document.getElementById('genres').value.split(',').map(g => g.trim()),
                year: parseInt(document.getElementById('year').value),
                seasons: parseInt(document.getElementById('seasons').value),
                duration: parseInt(document.getElementById('duration').value),
                director: document.getElementById('director').value.trim(),
                cast: document.getElementById('cast').value.split(',').map(a => a.trim()),
                rating: parseFloat(document.getElementById('rating').value),
                country: document.getElementById('country').value.trim(),
                poster: document.getElementById('poster').value.trim() || null,
                description: document.getElementById('description').value.trim()
            };

            sendToServer(seriesData);
        } else {
            const errorFields = form.querySelectorAll('.error');
            if (errorFields.length > 0) {
                formErrors.innerHTML = `
                    <strong>Исправьте следующие ошибки:</strong>
                    <ul>
                        ${Array.from(errorFields).map(field =>
                    `<li>${field.previousElementSibling.textContent}: ${document.getElementById(field.name + '-error').textContent}</li>`
                ).join('')}
                    </ul>
                `;
                formErrors.classList.add('show');
            }
        }
    });

    form.addEventListener('reset', function () {
        form.querySelectorAll('.error, .valid').forEach(el => {
            el.classList.remove('error', 'valid');
        });
        form.querySelectorAll('.error-message').forEach(el => {
            el.textContent = '';
        });
        formErrors.classList.remove('show');
    });
});