# 🏃 MNNR 망나니런 관리 시스템

망나니런(MNNR) 러닝크루 출석·회원 관리 웹앱

---

## 로컬 실행

```bash
npm install
npm run dev
```

---

## GitHub Pages 배포 방법

### 1단계 — 레포 생성 및 푸시

```bash
git init
git add .
git commit -m "init"
git remote add origin https://github.com/<유저명>/<레포명>.git
git push -u origin main
```

### 2단계 — vite.config.js 수정

`vite.config.js`의 `base`를 레포 이름으로 맞춰주세요.

```js
// 레포 이름이 "mnnr-crew" 인 경우
base: '/mnnr-crew/'

// 커스텀 도메인(예: mnnr.kr)을 연결할 경우
base: '/'
```

### 3단계 — GitHub Pages 설정

1. GitHub 레포 → **Settings** → **Pages**
2. **Source**: `GitHub Actions` 선택
3. main 브랜치에 push 하면 자동으로 빌드·배포됩니다

### 4단계 (선택) — 커스텀 도메인

1. Pages 설정에서 커스텀 도메인 입력
2. `public/CNAME` 파일 생성 후 도메인 입력 (예: `mnnr.kr`)
3. `vite.config.js` → `base: '/'` 로 변경

---

## 회원 명단 수정 방법

`src/data/members.js` 파일을 직접 편집하세요.

```js
{ id: 1, name: "신민철", grade: "운영진", birth: null, role: "크루장" },
```

> ⚠️ 파일 수정 후에는 앱 내 **데이터 초기화** 버튼을 눌러야 반영됩니다.
> (기존 localStorage 데이터가 우선 적용되기 때문)

---

## 데이터 저장 방식

모든 데이터는 **브라우저 localStorage**에 저장됩니다.

| 키                  | 내용                      |
| ------------------- | ------------------------- |
| `mnnr_members`      | 회원 목록 (등급·이름 등)  |
| `mnnr_attendance`   | 월별 출석 기록            |
| `mnnr_extras`       | 앰블·노쇼·지각·메모       |

> 기기마다 별도 저장됩니다. 운영진이 공유 기기(태블릿 등)에서 함께 사용하는 것을 권장합니다.

---

## 기능 요약

- **대시보드** — 전체 현황, 미충족·위험 우선 정렬
- **출석체크** — 정규런 / 번개런 카운터, 필터
- **회원관리** — 추가·삭제·편집
- **개인 상세 모달**
  - 이름·출생연도·등급·역할 수정
  - 이번 달 출석 조정
  - 🏥 앰블 (기간·사유, 2~8주 빠른 설정)
  - ⚠️ 노쇼·지각·경고 카운트 + 자동 징계 알림
  - 📝 운영진 메모
