# refbook-kit

여러 과목 참고서 사이트가 공유하는 프론트엔드 프레임워크. **단일 소스** — 여기서 고치면 링크된 모든 과목에 반영.

## 구성

```
refbook-kit/
├── core.css            구조·레이아웃·컴포넌트 (과목 무관). 중립 기본 팔레트 내장
├── theme.example.css   과목별 테마 템플릿 (색·hero 그라디언트만)
├── app.js              목차검색 · 스크롤 동기화 · 이미지 라이트박스 · KaTeX 자동렌더
├── katex/              KaTeX 벤더링 (오프라인 file:// 구동)
└── templates/
    ├── page.html       내용 페이지 골격 (site/<track>/foo.html 위치 기준)
    └── index.html      랜딩 골격 (site/ 루트 기준)
```

로드 순서(필수): `core.css` → `theme.css`. theme 가 뒤에 와서 팔레트를 override.

## 새 과목 붙이기

과목 폴더 구조: `<과목>/site/{index.html, <track>/..., assets/}`

```bash
cd <과목>/site/assets
ln -snf ../../../refbook-kit kit          # 1) 공유 코어 링크
cp ../../../refbook-kit/theme.example.css theme.css   # 2) 테마 복사 후 색 수정
```

페이지 `<head>` (내용 페이지, `site/<track>/` 깊이 기준):

```html
<link rel="stylesheet" href="../assets/kit/core.css">
<link rel="stylesheet" href="../assets/theme.css">
<link rel="stylesheet" href="../assets/kit/katex/katex.min.css">
```

페이지 하단:

```html
<script defer src="../assets/kit/katex/katex.min.js"></script>
<script defer src="../assets/kit/auto-render.min.js"></script>   <!-- katex/auto-render.min.js -->
<script defer src="../assets/kit/app.js"></script>
```

`index.html` 은 `site/` 루트라 경로 한 단계 얕음: `assets/kit/core.css`, `assets/theme.css`.

`templates/` 파일 복사해서 `{{SUBJECT}}` `{{CH}}` `{{TITLE}}` 치환하면 시작점 완성.

## 테마(색) 커스터마이즈

`theme.css` 에서 트랙 슬롯 3개 색만 바꿈. 클래스명(`.concept`/`.software`/`.excel`)은 코어 고정, 색은 변수로 구동.

| 변수 | 의미 |
|------|------|
| `--track1` / `--track1-soft` | 1순위 분류 (진한색/연한색) |
| `--track2` / `--track2-soft` | 2순위 (기본 `--accent`) |
| `--track3` / `--track3-soft` | 3순위 |
| `--accent` / `--accent-soft` | 본문 강조색 |
| `--hero-from` / `--hero-to` | 랜딩 hero 그라디언트 |
| `--pane-mine` / `--pane-ref` | 2단 비교 패널 색 |

페이지별 강조 트랙은 그 페이지 `<style>:root{--accent:var(--track1)}` 로 덮음.

## 기존 과목(Base, WR_eng) 마이그레이션

기존 페이지 30여 개를 안 건드리려고 `site/assets/css/style.css` 를 재export 로 전환:

```css
@import url("../kit/core.css");
@import url("../theme.css");
```

추가로 `assets/katex`, `assets/js/main.js` 를 kit 링크로 교체해 소스 일원화:

```bash
cd <과목>/site/assets
ln -snf ../../../refbook-kit kit
rm -rf katex && ln -snf kit/katex katex
rm -f js/main.js && ln -snf ../kit/app.js js/main.js
```

→ 기존 페이지의 `../assets/css/style.css`, `../assets/katex/...`, `../assets/js/main.js` 링크가 그대로 작동하면서 실체는 kit 한 곳.

## 규칙

- 그리스문자·변수·수식은 KaTeX (`$…$` / `$$…$$`). 단위·라벨·SVG 글리프는 평문.
- 작성 후 `.katex-error` 0 확인.
- 오프라인 구동: KaTeX 로컬, Pretendard 만 CDN(미연결 시 시스템 폰트 폴백).
