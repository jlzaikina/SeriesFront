document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('search-input');
    const suggestions = document.getElementById('search-suggestions');
    
    let timeoutId;
    
    searchInput.addEventListener('input', function() {
        clearTimeout(timeoutId);
        
        const query = this.value.trim();
        
        if (query.length < 2) {
            suggestions.innerHTML = '';
            suggestions.style.display = 'none';
            return;
        }
        
        timeoutId = setTimeout(function() {

            const xhr = new XMLHttpRequest();
            
            xhr.onreadystatechange = function() {
                if (xhr.readyState == 4 && xhr.status == 200) {

                    const data = JSON.parse(xhr.responseText);
                    
                    const results = data.filter(function(item) {
                        return item.title.toLowerCase().includes(query.toLowerCase());
                    }).slice(0, 5);
                    
                    if (results.length == 0) {
                        suggestions.innerHTML = '<div class="suggestion-item">Ничего нет</div>';
                    } else {
                        let html = '';
                        for (let i = 0; i < results.length; i++) {
                            html += '<div class="suggestion-item" data-id="' + results[i].id + '">' + 
                                   results[i].title + '</div>';
                        }
                        suggestions.innerHTML = html;
                    }
                    
                    suggestions.style.display = 'block';
                }
            };
            
            xhr.open('GET', '../catalog/data/series.json?t=' + Math.random(), true);
            xhr.send();
            
        }, 300);
    });
    
    suggestions.addEventListener('click', function(e) {
        if (e.target.classList.contains('suggestion-item')) {
            searchInput.value = e.target.textContent;
            suggestions.style.display = 'none'; 
        }
    });
    
    document.addEventListener('click', function(e) {
        if (!searchInput.contains(e.target) && !suggestions.contains(e.target)) {
            suggestions.style.display = 'none';
        }
    });
});