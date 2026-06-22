# refbook-kit — 작업 규칙

여러 과목 참고서 사이트가 공유하는 프론트엔드 프레임워크. **단일 소스** — `core.css`/`app.js`/`templates/` 를 고치면 링크된 모든 과목에 반영. 구조·세부는 `README.md` 참고.

## 수식·기호 표기 (필수)

- **그리스문자·변수·수식은 모두 LaTeX(KaTeX) 처리.** 인라인 `$…$`, 디스플레이 `$$…$$`.
  - 예: `$\gamma$`, `$\phi = 28^\circ$`, `$$ q_{ult} = c N_c + q N_q + \tfrac12 \gamma B N_\gamma $$`
  - 평문 금지: `γ`, `φ`, `q_ult = c·Nc + ...`, `Df`, `e-log p` 같은 raw 텍스트 ❌
- **평문 유지 대상:** 단위·라벨·SVG 글리프 (예: `kN/m³`, `kPa`, `°`, 화살표).
- 페이지 작성·수정 후 **`.katex-error` 0 확인** (브라우저 콘솔 or DOM 검사).

## KaTeX 로드 (오프라인 file:// 구동)

페이지에 KaTeX 3종 로드 필요 — 누락 시 `$…$` 가 raw 노출됨:

```html
<link rel="stylesheet" href="<kit>/katex/katex.min.css">
<script defer src="<kit>/katex/katex.min.js"></script>
<script defer src="<kit>/katex/auto-render.min.js"></script>
<script defer src="<kit>/app.js"></script>   <!-- renderMathInElement 자동 호출 -->
```

`app.js` 가 `renderMathInElement` 으로 `$$`,`\[`,`$`,`\(` 델리미터 자동 렌더. `code`/`pre`/`script` 태그 안은 무시.

## CSS 로드 순서 (필수)

`core.css` → `theme.css`. theme 가 뒤에 와서 팔레트 override. 색만 `theme.css` 에서 트랙 슬롯 3개로 구동. 구조·컴포넌트는 `core.css` 고정.

## 기타

- 오프라인 구동: KaTeX 로컬, Pretendard 만 CDN(미연결 시 시스템 폰트 폴백).
- 색은 OKLCH. 잉크 위계는 색이 아니라 L(명도)로 (Swiss).
