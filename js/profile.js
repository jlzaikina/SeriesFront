class ProfileStatusManager {
    constructor() {
        this.statusOrder = ['planned', 'watching', 'completed'];
        this.statusTexts = {
            'planned': 'В планах',
            'watching': 'Смотрю', 
            'completed': 'Просмотрено'
        };
        
        this.deviceId = this.getDeviceId();
        this.baseUrl = 'https://SeriesBack.onrender.com';
        this.init();
    }

    getDeviceId() {
        let deviceId = localStorage.getItem('deviceId');
        if (!deviceId) {
            deviceId = 'dev_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
            localStorage.setItem('deviceId', deviceId);
        }
        return deviceId;
    }

    init() {
        this.bindEvents();
        this.loadStatuses();
        this.initPreview();
    }

    bindEvents() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('status')) {
                this.changeStatus(e.target);
            }
        });
    }

    changeStatus(statusElement) {
        const currentStatus = statusElement.dataset.status;
        const currentIndex = this.statusOrder.indexOf(currentStatus);

        if (currentIndex === this.statusOrder.length - 1) return;

        const nextStatus = this.statusOrder[currentIndex + 1];
        const seriesId = statusElement.closest('.favorite-item').dataset.seriesId;

        statusElement.dataset.status = nextStatus;
        statusElement.textContent = this.statusTexts[nextStatus];
        statusElement.className = 'status ' + nextStatus;

        this.saveStatus(seriesId, nextStatus);
        this.updateCounters();
    }

    saveStatus(seriesId, status) {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${this.baseUrl}/updatestatus`, true);
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        
        const data = `seriesId=${encodeURIComponent(seriesId)}&status=${encodeURIComponent(status)}&deviceId=${encodeURIComponent(this.deviceId)}`;
        xhr.send(data);
    }

    loadStatuses() {
        const xhr = new XMLHttpRequest();
        xhr.onreadystatechange = () => {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    try {
                        const data = JSON.parse(xhr.responseText);
                        document.querySelectorAll('.favorite-item').forEach(item => {
                            const id = item.dataset.seriesId;
                            if (data[id]) {
                                const status = item.querySelector('.status');
                                status.dataset.status = data[id];
                                status.textContent = this.statusTexts[data[id]];
                                status.className = 'status ' + data[id];
                            }
                        });
                        this.updateCounters();
                    } catch (e) {
                        console.log('Ошибка парсинга ответа', e);
                    }
                } else {
                    console.log('Ошибка загрузки статусов:', xhr.status);
                }
            }
        };
        xhr.open('GET', `${this.baseUrl}/getstatuses?deviceId=${encodeURIComponent(this.deviceId)}&t=${Date.now()}`, true);
        xhr.send();
    }

    updateCounters() {
        const total = document.querySelectorAll('.favorite-item').length;
        const watching = document.querySelectorAll('.status[data-status="watching"]').length;
        const completed = document.querySelectorAll('.status[data-status="completed"]').length;
        
        const totalEl = document.getElementById('total-count');
        const watchingEl = document.getElementById('watching-count');
        const completedEl = document.getElementById('completed-count');
        
        if (totalEl) totalEl.textContent = total;
        if (watchingEl) watchingEl.textContent = watching;
        if (completedEl) completedEl.textContent = completed;
    }

    initPreview() {
        document.querySelectorAll('.favorite-item .series-thumb').forEach(img => {
            const item = img.closest('.favorite-item');
            
            img.addEventListener('mouseenter', (e) => {
                e.stopPropagation();
                this.showPreview(item);
            });
            
            img.addEventListener('mouseleave', (e) => {
                e.stopPropagation();
                this.hidePreview();
            });
        });
    }

    showPreview(item) {
        const seriesId = item.dataset.seriesId;

        const preview = document.createElement('div');
        preview.className = 'series-preview';
        preview.id = 'active-preview';
        preview.innerHTML = '<div class="preview-content">Загрузка...</div>';

        const imgRect = item.querySelector('.series-thumb').getBoundingClientRect();
        preview.style.cssText = `
            position: fixed;
            left: ${imgRect.left}px;
            top: ${imgRect.bottom + 5}px;
            z-index: 1000;
            width: 220px;
            background: white;
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 12px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        `;
        document.body.appendChild(preview);

        fetch(`/catalog/data/${seriesId}.json?t=${Date.now()}`)
            .then(response => response.json())
            .then(data => {
                const previewEl = document.getElementById('active-preview');
                if (previewEl) {
                    previewEl.querySelector('.preview-content').innerHTML = `
                        <p><strong>Сезонов:</strong> ${data.seasons}</p>
                        <p><strong>Год:</strong> ${data.year}</p>
                        <p><strong>Рейтинг:</strong> ${data.rating}</p>
                    `;
                }
            })
            .catch(() => {
                const previewEl = document.getElementById('active-preview');
                if (previewEl) {
                    previewEl.querySelector('.preview-content').innerHTML = 'Ошибка загрузки';
                }
            });
    }

    hidePreview() {
        const preview = document.getElementById('active-preview');
        if (preview) preview.remove();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ProfileStatusManager();
});