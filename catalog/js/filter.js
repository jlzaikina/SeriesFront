class SeriesFilters {
    constructor() {
        this.seriesGrid = document.querySelector('.series-grid');
        this.loadMoreBtn = document.querySelector('.load-more-btn');
        this.filters = {
            genre: '',
            yearFrom: '',    
            yearTo: '',      
            rating: '',
            country: '',
            search: ''
        };

        this.allSeries = [];
        this.filteredSeries = [];
        this.currentPage = 1;
        this.itemsPerPage = 6;
        this.baseUrl = 'https://SeriesBack.onrender.com';
        this.isLoading = false;
        this.currentFilter = 'all';

        this.init();
    }

    init() {
        this.loadSeriesData();
        this.bindEvents();
    }

    bindEvents() {
        const yearFrom = document.getElementById('year-from');
        const yearTo = document.getElementById('year-to');
        const genreFilter = document.getElementById('genre-filter');
        
        
        if (yearFrom && yearTo && genreFilter) {
        const applyCombinedFilter = () => {
        const hasYear = yearFrom.value && yearTo.value;
        const hasGenre = genreFilter.value;
        
        if (hasYear && hasGenre) {
            this.currentFilter = 'combined';
            this.filters.yearFrom = yearFrom.value;
            this.filters.yearTo = yearTo.value;
            this.filters.genre = genreFilter.value;
            this.filterCombinedAJAX();
        } 
        else if (hasYear && !hasGenre) {
            // Только год
            this.currentFilter = 'year';
            this.filters.yearFrom = yearFrom.value;
            this.filters.yearTo = yearTo.value;
            this.filterByYearAJAX();
        }
        else if (!hasYear && hasGenre) {
            this.currentFilter = 'genre';
            this.filters.genre = genreFilter.value;
            this.filterByGenreAJAX();
        }
        else if (!hasYear && !hasGenre && this.currentFilter !== 'all') {
            this.currentFilter = 'all';
            this.loadSeriesData();
        }
    };
    
    yearFrom.addEventListener('change', applyCombinedFilter);
    yearTo.addEventListener('change', applyCombinedFilter);
    genreFilter.addEventListener('change', applyCombinedFilter);
    
    yearFrom.addEventListener('input', applyCombinedFilter);
    yearTo.addEventListener('input', applyCombinedFilter);
}

        const ratingFilter = document.getElementById('rating-filter');
        if (ratingFilter) {
            ratingFilter.addEventListener('change', (e) => {
                this.filters.rating = e.target.value;
                this.currentPage = 1;
                this.applyFilters();
            });
        }

        const countryFilter = document.getElementById('country-filter');
        if (countryFilter) {
            countryFilter.addEventListener('change', (e) => {
                this.filters.country = e.target.value;
                this.currentPage = 1;
                this.applyFilters();
            });
        }

        if (this.loadMoreBtn) {
            this.loadMoreBtn.addEventListener('click', () => {
                if (this.currentFilter === 'all') {
                    this.loadMore();
                }
            });
        }

        const resetBtn = document.getElementById('reset-filters');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                this.resetFilters();
            });
        }
    }

    loadSeriesData() {
        this.showLoading();
        this.currentFilter = 'all';
        
        const xhr = new XMLHttpRequest();
        xhr.open('GET', this.baseUrl + '/getseries?page=1&pageSize=' + this.itemsPerPage, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        
        xhr.onload = () => {
            if (xhr.status === 200) {
                try {
                    const response = JSON.parse(xhr.responseText);
                    
                    this.allSeries = response.series.map(item => ({
                        id: item.id,
                        title: item.title,
                        genres: item.genres || [],
                        year: item.year,
                        rating: item.rating,
                        country: item.country || '',
                        image: item.image
                    }));
                    
                    this.currentPage = 2;
                    this.totalSeries = response.total;
                    this.renderSeries(this.allSeries);
                    this.updateLoadMoreButton(this.allSeries.length, this.totalSeries);
                    
                } catch (e) {
                    console.error('Ошибка парсинга:', e);
                    this.allSeries = [];
                    this.renderSeries([]);
                }
            }
            this.hideLoading();
        };
        
        xhr.onerror = () => {
            console.error('Ошибка сети');
            this.hideLoading();
        };
        
        xhr.send();
    }

    filterByYearAJAX() {
        const from = this.filters.yearFrom;
    const to = this.filters.yearTo;
    
    if (!from && !to) {
        this.currentFilter = 'all';
        this.loadSeriesData();
        return;
    }
        this.showLoading();
        
        const xhr = new XMLHttpRequest();
        xhr.open('GET', `${this.baseUrl}/filter/by-year?from=${this.filters.yearFrom}&to=${this.filters.yearTo}`, true);
        
        xhr.onload = () => {
            if (xhr.status === 200) {
                try {
                    const data = JSON.parse(xhr.responseText);
                    this.renderSeries(data);
                    this.loadMoreBtn.style.display = 'none';
                } catch (e) {
                    console.error('Ошибка парсинга:', e);
                }
            }
            this.hideLoading();
        };
        
        xhr.send();
    }

    filterByGenreAJAX() {
        this.showLoading();
    
    const genre = this.filters.genre;
    
    if (!genre) {
        this.currentFilter = 'all';
        this.loadSeriesData();
        return;
    }
    
    this.currentFilter = 'genre';
    
    fetch(`${this.baseUrl}/filter/by-genre?genre=${encodeURIComponent(genre)}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Ошибка сети');
            }
            return response.json();
        })
        .then(data => {
            this.renderSeries(data);
            this.totalSeries = data.length;
            this.loadMoreBtn.style.display = 'none';
            this.hideLoading();
        })
        .catch(error => {
            console.error('Ошибка:', error);
            this.hideLoading();
        });
    }

    filterCombinedAJAX() {
        this.showLoading();
        
        const xhr = new XMLHttpRequest();
        xhr.open('GET', `${this.baseUrl}/filter/combined?from=${this.filters.yearFrom}&to=${this.filters.yearTo}&genre=${encodeURIComponent(this.filters.genre)}`, true);
        
        xhr.onload = () => {
            if (xhr.status === 200) {
                try {
                    const data = JSON.parse(xhr.responseText);
                    this.renderSeries(data);
                    this.loadMoreBtn.style.display = 'none';
                } catch (e) {
                    console.error('Ошибка парсинга:', e);
                }
            }
            this.hideLoading();
        };
        
        xhr.send();
    }

    loadMore() {
        if (this.currentFilter !== 'all') return;
        
        this.showLoading();
        
        const xhr = new XMLHttpRequest();
        xhr.open('GET', `${this.baseUrl}/getseries?page=${this.currentPage}&pageSize=${this.itemsPerPage}`, true);
        
        xhr.onload = () => {
            if (xhr.status === 200) {
                try {
                    const response = JSON.parse(xhr.responseText);
                    
                    const newSeries = response.series.map(item => ({
                        id: item.id,
                        title: item.title,
                        genres: item.genres || [],
                        year: item.year,
                        rating: item.rating,
                        country: item.country || '',
                        image: item.image || 'img/default.jpg'
                    }));
                    
                    this.allSeries = [...this.allSeries, ...newSeries];
                    this.currentPage++;
                    this.renderSeries(this.allSeries);
                    
                    const loadedCount = this.allSeries.length;
                    this.updateLoadMoreButton(loadedCount, this.totalSeries);
                    
                } catch (e) {
                    console.error('Ошибка парсинга:', e);
                }
            }
            this.hideLoading();
        };
        
        xhr.send();
    }

    applyFilters() {
        this.filteredSeries = this.allSeries.filter(series => {
            if (this.filters.genre && !series.genres.includes(this.filters.genre)) {
                return false;
            }
            if (this.filters.rating && series.rating < parseFloat(this.filters.rating)) {
                return false;
            }
            if (this.filters.country && series.country !== this.filters.country) {
                return false;
            }
            if (this.filters.search) {
                const searchQuery = this.filters.search.toLowerCase();
                if (!series.title.toLowerCase().includes(searchQuery)) {
                    return false;
                }
            }
            return true;
        });

        this.renderSeries(this.filteredSeries);
    }

    renderSeries(series) {
        if (!this.seriesGrid) return;
        
        if (!series || series.length === 0) {
            this.seriesGrid.innerHTML = `
                <div class="no-results">
                    <h3>Ничего не найдено</h3>
                    <p>Попробуйте изменить параметры фильтрации</p>
                </div>
            `;
            this.hideLoadMoreButton();
            return;
        }
        
        this.seriesGrid.innerHTML = series.map(item => `
            <a href="series/${item.id}.html" class="series-card">
                <img src="${item.image}" alt="${item.title}" class="series-image">
                <div class="series-info">
                    <p class="series-title">${item.title}</p>
                </div>
            </a>
        `).join('');
    }

    getCurrentPageSeries() {
        const startIndex = 0;
        const endIndex = this.currentPage * this.itemsPerPage;
        return this.filteredSeries.slice(startIndex, endIndex);
    }

    updateLoadMoreButton(currentCount, totalCount) {
        if (!this.loadMoreBtn) return;
        
        if (currentCount < totalCount) {
            this.loadMoreBtn.disabled = false;
            this.loadMoreBtn.style.display = 'block';
        } else {
            this.loadMoreBtn.disabled = true;
            this.loadMoreBtn.style.display = 'none';
        }
    }

    resetFilters() {
        document.getElementById('year-from').value = '';
        document.getElementById('year-to').value = '';
        document.getElementById('genre-filter').value = '';
        document.getElementById('rating-filter').value = '';
        document.getElementById('country-filter').value = '';
        document.getElementById('search-input').value = '';
        
        this.filters = {
            genre: '',
            yearFrom: '',
            yearTo: '',
            rating: '',
            country: '',
            search: ''
        };
        
        this.currentFilter = 'all';
        this.loadSeriesData();
    }

    hideLoadMoreButton() {
        if (this.loadMoreBtn) {
            this.loadMoreBtn.disabled = true;
            this.loadMoreBtn.style.display = 'none';
        }
    }

    showLoading() {
        const loadingEl = document.getElementById('loading');
        if (loadingEl) loadingEl.style.display = 'block';
        if (this.seriesGrid) this.seriesGrid.style.opacity = '0.5';
    }

    hideLoading() {
        const loadingEl = document.getElementById('loading');
        if (loadingEl) loadingEl.style.display = 'none';
        if (this.seriesGrid) this.seriesGrid.style.opacity = '1';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.seriesFilters = new SeriesFilters();
});