
document.addEventListener('DOMContentLoaded', function() {

    const table = document.querySelector('.premieres-table');
    if (!table) return;
    
    const tbody = table.querySelector('tbody');
    const headers = table.querySelectorAll('th');
    
    let currentSort = {
        column: 'date',      
        direction: 'asc'     
    };
    
    
    const columnMap = {
        0: 'title',      
        1: 'platform',   
        2: 'date',       
        3: 'genre',      
        4: 'status'      
    };
    

    loadNewsData();
    
   
    headers.forEach((header, index) => {
        header.style.cursor = 'pointer';
        header.addEventListener('click', () => {
            
            if (currentSort.column === columnMap[index]) {
                currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
            } else {
                currentSort.column = columnMap[index];
                currentSort.direction = 'asc';
            }
            
            
            loadNewsData(true);
            
            
            updateSortIndicators(index);
        });
        
        
        const span = document.createElement('span');
        span.className = 'sort-indicator';
        span.style.marginLeft = '5px';
        header.appendChild(span);
    });
    

    function loadNewsData(withSort = false) {
        let url = 'https://SeriesBack.onrender.com/getnews';
        
        if (withSort) {
            url += `?sortBy=${currentSort.column}&ascending=${currentSort.direction === 'asc'}`;
        }
        
        const xhr = new XMLHttpRequest();
        xhr.open('GET', url, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    try {
                        const data = JSON.parse(xhr.responseText);
                        renderTable(data);
                    } catch (e) {
                        console.error('Ошибка парсинга данных:', e);
                    }
                } else {
                    console.error('Ошибка загрузки:', xhr.status);
                }
            }
        };
        
        xhr.send();
    }
    
    function renderTable(data) {
        if (!tbody) return;
        
        let html = '';
        
        data.forEach(item => {
            let dateStr = item.publicationDate;
            if (typeof item.publicationDate === 'string') {
                const date = new Date(item.publicationDate);
                dateStr = formatDate(date);
            }
            
            html += '<tr>';
            html += `<td>${item.title || ''}</td>`;
            html += `<td>${item.platform || ''}</td>`;
            html += `<td>${dateStr}</td>`;
            html += `<td>${item.genre || ''}</td>`;
            html += `<td>${item.status || ''}</td>`;
            html += '</tr>';
        });
        
        tbody.innerHTML = html;
    }
    
    function formatDate(date) {
        const months = [
            'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
            'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
        ];
        
        const day = date.getDate();
        const month = months[date.getMonth()];
        const year = date.getFullYear();
        
        return `${day} ${month} ${year}`;
    }

    function updateSortIndicators(activeIndex) {
        headers.forEach((header, index) => {
            const indicator = header.querySelector('.sort-indicator');
            if (indicator) {
                if (index === activeIndex) {
                    indicator.textContent = currentSort.direction === 'asc' ? '↑' : '↓';
                } else {
                    indicator.textContent = '';
                }
            }
        });
    }
    
});

