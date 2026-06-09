class InteractiveBook {
    // 🔥 생성자에 soundFile 매개변수를 추가했습니다.
    constructor(containerId, coverName, totalPages, soundFile) {
        this.bookElement = document.getElementById(containerId);
        this.coverName = coverName;
        this.totalPages = totalPages;

        // 🔥 오디오 객체 미리 로드
        this.flipSound = new Audio(soundFile);

        this.leaves = [];
        this.currentFlipIndex = 0;

        this.init();
    }

    init() {
        this.generateDOM();
        this.updateZIndexes();
        this.attachEventListeners();
    }

    applyBackgroundImage(element, fileNameWithoutExt) {
        const jpgUrl = `${fileNameWithoutExt}.jpg`;
        const pngUrl = `${fileNameWithoutExt}.png`;

        const img = new Image();

        img.onload = () => {
            element.style.backgroundImage = `url('${jpgUrl}')`;
        };

        img.onerror = () => {
            const fallbackImg = new Image();
            fallbackImg.onload = () => {
                element.style.backgroundImage = `url('${pngUrl}')`;
            };
            fallbackImg.src = pngUrl;
        };

        img.src = jpgUrl;
    }

    generateDOM() {
        const totalLeaves = this.totalPages + 1;

        for (let i = 0; i < totalLeaves; i++) {
            const leaf = document.createElement('div');
            leaf.classList.add('leaf');
            leaf.dataset.index = i;

            const frontPage = document.createElement('div');
            frontPage.classList.add('page', 'front');

            const backPage = document.createElement('div');
            backPage.classList.add('page', 'back');

            if (i === 0) {
                frontPage.classList.add('cover');
                this.applyBackgroundImage(frontPage, this.coverName);
            } else {
                this.applyBackgroundImage(frontPage, i);
                frontPage.style.backgroundSize = '200% 100%';
                frontPage.style.backgroundPosition = '100% 50%';
            }

            if (i < this.totalPages) {
                this.applyBackgroundImage(backPage, i + 1);
                backPage.style.backgroundSize = '200% 100%';
                backPage.style.backgroundPosition = '0% 50%';
            } else {
                backPage.style.backgroundColor = '#d3d3d3';
            }

            leaf.appendChild(frontPage);
            leaf.appendChild(backPage);
            this.bookElement.appendChild(leaf);
            this.leaves.push(leaf);
        }
    }

    updateZIndexes() {
        const totalLeaves = this.leaves.length;
        this.leaves.forEach((leaf, index) => {
            if (index < this.currentFlipIndex) {
                leaf.style.zIndex = index + 1;
            } else {
                leaf.style.zIndex = totalLeaves - index;
            }
        });
    }

    attachEventListeners() {
        this.leaves.forEach((leaf, index) => {
            leaf.addEventListener('click', (e) => this.handlePageClick(e));
        });
    }

    handlePageClick(event) {
        const rect = event.currentTarget.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const isClickedRightSide = clickX > rect.width / 2;

        if (isClickedRightSide && this.currentFlipIndex < this.leaves.length) {
            this.flipForward();
        } else if (!isClickedRightSide && this.currentFlipIndex > 0) {
            this.flipBackward();
        }
    }

    // 🔥 효과음 재생 전용 메서드 (단일 책임 원칙)
    playFlipSound() {
        // 사용자가 빠르게 클릭해도 소리가 즉시 처음부터 다시 재생되도록 플레이 타임을 0으로 맞춥니다.
        this.flipSound.currentTime = 0;

        // 브라우저의 자동 재생 정책 제한을 우회하기 위한 예외 처리
        this.flipSound.play().catch(error => {
            console.warn("효과음 재생 대기 중이거나 차단되었습니다:", error);
        });
    }

    flipForward() {
        if (this.currentFlipIndex >= this.leaves.length) return;

        // 🔥 페이지 넘기기 소리 재생
        this.playFlipSound();

        const currentLeaf = this.leaves[this.currentFlipIndex];
        currentLeaf.classList.add('flipped');
        this.currentFlipIndex++;

        this.updateBookPosition();
        setTimeout(() => this.updateZIndexes(), 300);
    }

    flipBackward() {
        if (this.currentFlipIndex <= 0) return;

        // 🔥 페이지 되돌리기 소리 재생
        this.playFlipSound();

        this.currentFlipIndex--;
        const previousLeaf = this.leaves[this.currentFlipIndex];
        previousLeaf.classList.remove('flipped');

        this.updateBookPosition();
        setTimeout(() => this.updateZIndexes(), 300);
    }

    updateBookPosition() {
        if (this.currentFlipIndex > 0) {
            this.bookElement.classList.add('is-open');
        } else {
            this.bookElement.classList.remove('is-open');
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 🔥 마지막 4번째 자리에 구하신 효과음 파일의 이름(확장자 포함)을 넣어주세요!
    // 예시로 'page-flip.mp3'를 적어두었습니다. 폴더 안의 실제 오디오 파일명과 동일하게 맞춰주시면 됩니다.
    const snowWhiteBook = new InteractiveBook('book', '책표지', 16, 'sound.mp3');
});