// ==========================================
// 1. 다크 모드 (상태 저장 & 화면 바꾸기)
// ==========================================
const themeToggleBtn = document.querySelector('#theme-toggle');
const htmlEl = document.documentElement;

// 저장된 테마가 있으면 꺼내오고, 없으면 'light'(낮 모드)로 시작
let currentTheme = localStorage.getItem('theme') || 'light';

// 테마 상태에 따라 화면을 바꿔주는 함수
const applyTheme = (theme) => {
  htmlEl.setAttribute('data-theme', theme);
  themeToggleBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('theme', theme); // 새로고침해도 기억하도록 저장!
};

// 처음 페이지 열릴 때 저장된 테마 적용
applyTheme(currentTheme);

// 버튼 클릭 → 상태 변경 → 화면 업데이트
themeToggleBtn.addEventListener('click', () => {
  currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
  applyTheme(currentTheme);
});


// ==========================================
// 2. 햄버거 메뉴 토글 (모바일용)
// ==========================================
const menuToggleBtn = document.querySelector('#menu-toggle');
const navMenu = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('.nav-list a');

// 햄버거 버튼 누르면 메뉴 열기/닫기
menuToggleBtn.addEventListener('click', () => {
  navMenu.classList.toggle('active');
});

// 모바일에서 메뉴 항목을 클릭하면 메뉴 자동으로 닫기
navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('active');
  });
});


// ==========================================
// 3. 스크롤 이벤트 (네비게이션 변신 & 맨 위로 버튼)
// ==========================================
const header = document.querySelector('.header');
const scrollTopBtn = document.querySelector('#scroll-top-btn');

window.addEventListener('scroll', () => {
  // 스크롤을 60px 이상 내리면 메뉴바 배경색 켜기
  if (window.scrollY >= 60) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }

  // 스크롤을 300px 이상 내리면 '맨 위로(⬆)' 버튼 보이기
  if (window.scrollY >= 300) {
    scrollTopBtn.classList.add('show');
  } else {
    scrollTopBtn.classList.remove('show');
  }
});

// '맨 위로' 버튼 클릭 시 맨 위로 스르륵 이동
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


// ==========================================
// 4. 스크롤 애니메이션 (화면에 보이면 스르륵 등장!)
// ==========================================
const sections = document.querySelectorAll('.section');

// 구역이 화면에 20%(0.2) 이상 보이면 'visible' 이름표 붙여주기
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.2 }
);

sections.forEach((section) => observer.observe(section));
// ==========================================
// 5. GitHub API 연동 (내 프로젝트 자동 불러오기)
// ==========================================
const projectsContainer = document.querySelector('#projects-container');
const GITHUB_USERNAME = 'woong21689-boop';

// 상태(로딩/성공/에러/빈 상태)에 따라 화면을 그려주는 함수
const fetchGitHubProjects = async () => {
  // 1) 로딩 상태 표시
  projectsContainer.innerHTML = `
    <div class="status-box">
      <p>⏳ 프로젝트를 불러오는 중입니다...</p>
    </div>
  `;

  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated`);

    // 403(요청 횟수 초과)이나 404 등 에러 응답 처리
    if (!response.ok) {
      throw new Error(`HTTP 에러: ${response.status}`);
    }

    const repos = await response.json();

    // 2) 빈 상태 처리 (저장소가 하나도 없을 때)
    if (repos.length === 0) {
      projectsContainer.innerHTML = `
        <div class="status-box">
          <p>표시할 프로젝트가 없습니다.</p>
        </div>
      `;
      return;
    }

    // 3) 성공 상태: 구조분해 할당 + map으로 카드 HTML 만들기 (<article> 시맨틱 태그 사용!)
    const cardsHTML = repos.slice(0, 6).map((repo) => {
      const { name, description, html_url, stargazers_count, language } = repo;
      return `
        <article class="project-card">
          <div>
            <h3>${name}</h3>
            <p>${description ? description : '설명이 없는 프로젝트입니다.'}</p>
          </div>
          <div class="project-meta">
            <span>💻 ${language || '기타'} | ⭐ ${stargazers_count}</span>
            <a href="${html_url}" target="_blank" class="btn">보러가기</a>
          </div>
        </article>
      `;
    }).join('');

    projectsContainer.innerHTML = cardsHTML;
  } catch (error) {
    // 4) 에러 상태 표시 + 재시도 버튼
    projectsContainer.innerHTML = `
      <div class="status-box">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <button id="retry-btn" class="btn" style="margin-top: 1rem;">다시 시도</button>
      </div>
    `;
    document.querySelector('#retry-btn').addEventListener('click', fetchGitHubProjects);
  }
};

// 페이지가 열리면 GitHub 프로젝트 불러오기 실행!
fetchGitHubProjects();


// ==========================================
// 6. 문의 폼 유효성 검사 (문지기 역할)
// ==========================================
const contactForm = document.querySelector('#contact-form');
const nameInput = document.querySelector('#name');
const emailInput = document.querySelector('#email');
const messageInput = document.querySelector('#message');

const nameError = document.querySelector('#name-error');
const emailError = document.querySelector('#email-error');
const messageError = document.querySelector('#message-error');
const formSuccess = document.querySelector('#form-success');

// 이메일 형식 검사 규칙 (예: abc@def.com)
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// 글자를 입력할 때마다(input 이벤트) 에러 메시지 실시간으로 지워주기
[nameInput, emailInput, messageInput].forEach((input) => {
  input.addEventListener('input', () => {
    formSuccess.textContent = '';
    if (input === nameInput) nameError.textContent = '';
    if (input === emailInput) emailError.textContent = '';
    if (input === messageInput) messageError.textContent = '';
  });
});

// 보내기 버튼 클릭(submit 이벤트) 시 검사하기
contactForm.addEventListener('submit', (event) => {
  event.preventDefault(); // 페이지 새로고침 막기!

  let isValid = true;

  // 이름 검사
  if (nameInput.value.trim() === '') {
    nameError.textContent = '이름을 입력해 주세요.';
    isValid = false;
  }

  // 이메일 검사
  if (emailInput.value.trim() === '') {
    emailError.textContent = '이메일을 입력해 주세요.';
    isValid = false;
  } else if (!isValidEmail(emailInput.value.trim())) {
    emailError.textContent = '올바른 이메일 형식이 아닙니다. (예: name@email.com)';
    isValid = false;
  }

  // 메시지 검사
  if (messageInput.value.trim() === '') {
    messageError.textContent = '메시지를 입력해 주세요.';
    isValid = false;
  }

  // 모두 통과했을 때!
  if (isValid) {
    formSuccess.textContent = '✅ 메시지가 성공적으로 전송되었습니다!';
    contactForm.reset(); // 입력 칸 비우기
  }
});