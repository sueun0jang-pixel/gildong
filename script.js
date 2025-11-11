// 다크모드 토글 기능
const darkModeToggle = document.getElementById('darkModeToggle');
const body = document.body;
const darkModeIcon = darkModeToggle.querySelector('.dark-mode-icon');

// 로컬 스토리지에서 다크모드 설정 불러오기
function loadDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        body.classList.add('dark-mode');
        darkModeIcon.textContent = '☀️';
    } else {
        body.classList.remove('dark-mode');
        darkModeIcon.textContent = '🌙';
    }
}

// 다크모드 토글 함수
function toggleDarkMode() {
    body.classList.toggle('dark-mode');
    
    const isDarkMode = body.classList.contains('dark-mode');
    
    // 아이콘 변경
    if (isDarkMode) {
        darkModeIcon.textContent = '☀️';
    } else {
        darkModeIcon.textContent = '🌙';
    }
    
    // 로컬 스토리지에 설정 저장
    localStorage.setItem('darkMode', isDarkMode);
}

// 페이지 로드 시 다크모드 설정 적용
document.addEventListener('DOMContentLoaded', loadDarkMode);

// 버튼 클릭 이벤트
darkModeToggle.addEventListener('click', toggleDarkMode);

// 폰트 크기 조절 기능
const fontDecrease = document.getElementById('fontDecrease');
const fontReset = document.getElementById('fontReset');
const fontIncrease = document.getElementById('fontIncrease');

// 폰트 크기 레벨 정의
const fontSizes = ['font-small', 'font-normal', 'font-large', 'font-extra-large'];
let currentFontSizeIndex = 1; // 기본값: font-normal

// 로컬 스토리지에서 폰트 크기 설정 불러오기
function loadFontSize() {
    const savedFontSize = localStorage.getItem('fontSize');
    if (savedFontSize) {
        currentFontSizeIndex = parseInt(savedFontSize);
        applyFontSize();
    } else {
        // 기본값 설정
        body.classList.add('font-normal');
    }
}

// 폰트 크기 적용
function applyFontSize() {
    // 모든 폰트 크기 클래스 제거
    fontSizes.forEach(size => body.classList.remove(size));
    
    // 현재 폰트 크기 클래스 추가
    body.classList.add(fontSizes[currentFontSizeIndex]);
    
    // 로컬 스토리지에 저장
    localStorage.setItem('fontSize', currentFontSizeIndex.toString());
}

// 폰트 크기 감소
function decreaseFontSize() {
    if (currentFontSizeIndex > 0) {
        currentFontSizeIndex--;
        applyFontSize();
    }
}

// 폰트 크기 초기화
function resetFontSize() {
    currentFontSizeIndex = 1; // font-normal
    applyFontSize();
}

// 폰트 크기 증가
function increaseFontSize() {
    if (currentFontSizeIndex < fontSizes.length - 1) {
        currentFontSizeIndex++;
        applyFontSize();
    }
}

// 버튼 클릭 이벤트
fontDecrease.addEventListener('click', decreaseFontSize);
fontReset.addEventListener('click', resetFontSize);
fontIncrease.addEventListener('click', increaseFontSize);

// 페이지 로드 시 폰트 크기 설정 적용
document.addEventListener('DOMContentLoaded', loadFontSize);

// 일기 저장 기능
const diaryForm = document.getElementById('diaryForm');
const diaryListContainer = document.getElementById('diaryListContainer');
const modal = document.getElementById('diaryModal');
const modalTitle = document.getElementById('modalTitle');
const modalDate = document.getElementById('modalDate');
const modalContent = document.getElementById('modalContent');
const closeModalBtn = document.getElementById('closeModal');
const closeBtn = document.querySelector('.close');
const deleteDiaryBtn = document.getElementById('deleteDiary');

let currentDiaryId = null;

// localStorage에서 일기 목록 불러오기
function getDiaries() {
    const diaries = localStorage.getItem('diaries');
    return diaries ? JSON.parse(diaries) : [];
}

// localStorage에 일기 목록 저장하기
function saveDiaries(diaries) {
    localStorage.setItem('diaries', JSON.stringify(diaries));
}

// 일기 목록 렌더링
function renderDiaryList() {
    const diaries = getDiaries();
    
    if (diaries.length === 0) {
        diaryListContainer.innerHTML = '<p class="empty-message">저장된 일기가 없습니다.</p>';
        return;
    }
    
    // 날짜순으로 정렬 (최신순)
    diaries.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    diaryListContainer.innerHTML = diaries.map((diary, index) => {
        const date = new Date(diary.date);
        const formattedDate = date.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        const preview = diary.content.length > 100 
            ? diary.content.substring(0, 100) + '...' 
            : diary.content;
        
        return `
            <div class="diary-item" data-id="${diary.id}">
                <div class="diary-item-title">${diary.title}</div>
                <div class="diary-item-date">${formattedDate}</div>
                <div class="diary-item-preview">${preview}</div>
            </div>
        `;
    }).join('');
    
    // 일기 항목 클릭 이벤트
    document.querySelectorAll('.diary-item').forEach(item => {
        item.addEventListener('click', () => {
            const diaryId = item.getAttribute('data-id');
            showDiaryDetail(diaryId);
        });
    });
}

// 일기 상세 보기
function showDiaryDetail(diaryId) {
    const diaries = getDiaries();
    const diary = diaries.find(d => d.id === diaryId);
    
    if (!diary) return;
    
    currentDiaryId = diaryId;
    const date = new Date(diary.date);
    const formattedDate = date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    modalTitle.textContent = diary.title;
    modalDate.textContent = formattedDate;
    modalContent.textContent = diary.content;
    
    modal.classList.add('show');
}

// 모달 닫기
function closeModal() {
    modal.classList.remove('show');
    currentDiaryId = null;
}

// 일기 삭제
function deleteDiary() {
    if (!currentDiaryId) return;
    
    if (confirm('정말 이 일기를 삭제하시겠습니까?')) {
        const diaries = getDiaries();
        const filteredDiaries = diaries.filter(d => d.id !== currentDiaryId);
        saveDiaries(filteredDiaries);
        renderDiaryList();
        closeModal();
    }
}

// 폼 제출 이벤트
diaryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('title').value.trim();
    const date = document.getElementById('date').value;
    const content = document.getElementById('content').value.trim();
    
    if (!title || !date || !content) {
        alert('모든 필드를 입력해주세요.');
        return;
    }
    
    const diaries = getDiaries();
    const newDiary = {
        id: Date.now().toString(),
        title: title,
        date: date,
        content: content,
        createdAt: new Date().toISOString()
    };
    
    diaries.push(newDiary);
    saveDiaries(diaries);
    
    // 폼 초기화
    diaryForm.reset();
    
    // 목록 새로고침
    renderDiaryList();
    
    alert('일기가 저장되었습니다!');
});

// 모달 닫기 이벤트
closeModalBtn.addEventListener('click', closeModal);
closeBtn.addEventListener('click', closeModal);
deleteDiaryBtn.addEventListener('click', deleteDiary);

// 모달 외부 클릭 시 닫기
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// ESC 키로 모달 닫기
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('show')) {
        closeModal();
    }
});

// 페이지 로드 시 일기 목록 표시
document.addEventListener('DOMContentLoaded', () => {
    renderDiaryList();
    
    // 오늘 날짜를 기본값으로 설정
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
});

