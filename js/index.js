class SimpleCarousel {
    constructor() {
        this.carousel = document.getElementById('simple-carousel');
        this.track = document.getElementById('carousel-track');
        this.currentIndex = 0;
        this.autoPlayInterval = null;
        this.slides = [];
        
        this.init();
    }

    init() {
        this.loadSlides();
        this.renderCarousel();
        this.startAutoPlay();
        this.bindHoverEvents();
    }

    loadSlides() {
        this.slides = [
            {
                image: "img/main.jpg",
                title: "Новые сериалы уже доступны!",
            },
            {
                image: "img/main2.jpg", 
                title: "Топ сериалов 2025 года",
            },
            {
                image: "img/main3.jpg",
                title: "Скоро на экранах",
            }
        ];
    }

    renderCarousel() {
        this.track.innerHTML = this.slides.map((slide, index) => `
            <div class="carousel-slide ${index === 0 ? 'active' : ''}">
                <img src="${slide.image}" alt="${slide.title}">
                <div class="carousel-overlay">
                    <div class="carousel-text">
                        <p>${slide.title}</p>
                    </div>
                </div>
            </div>
        `).join('');
    }

    nextSlide() {
        this.currentIndex = (this.currentIndex + 1) % this.slides.length;
        this.updateCarousel();
    }

    updateCarousel() {
        const offset = -this.currentIndex * 100;
        this.track.style.transform = `translateX(${offset}%)`;
    }

    startAutoPlay() {
        this.autoPlayInterval = setInterval(() => {
            this.nextSlide();
        }, 4000);
    }

    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }

    bindHoverEvents() {
        this.carousel.addEventListener('mouseenter', () => {
            this.stopAutoPlay();
        });

        this.carousel.addEventListener('mouseleave', () => {
            this.startAutoPlay();
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SimpleCarousel();
});