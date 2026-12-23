# jinie-kdrama.github.io

지니 K-드라마 (Jinie K-Drama) — K-드라마·영화 리뷰·해설 정적 사이트입니다.

- 운영: GitHub Pages (무료 Organization `jinie-kdrama`)
- 언어: 한국어(`/ko/`) · English(`/en/`) — 상단 `[한국어 | English]` 토글
- 정책: **제휴 링크 0건**, 드라마 스틸컷·영상 캡처 미사용, 공식 예고편은 YouTube 공식 채널 임베드만 사용
- 광고: 현재 없음 (향후 AdSense 도입 시 `ko/privacy.html`, `en/privacy.html` 갱신)

## 구조

```
index.html                     한/영 선택 랜딩
ko/  en/                       언어별 홈 · 소개 · 개인정보처리방침 · 문의
ko/posts/  en/posts/           리뷰 (첫 글: slowly-intensely-part3.html)
assets/css/style.css           디자인 (다크 네이비/화이트/코랄 에디토리얼)
assets/js/lang-player.js       한/영 영상 플레이어 (재생 위치 유지 + 자막 전환)
assets/fonts/                  한글 세리프 서브셋 웹폰트
assets/img/                    직접 제작한 텍스트 카드 이미지
media/sample-ko.mp4 sample-en.mp4   30초 자체 제작 해설 클립
subtitles/sample-ko.vtt sample-en.vtt
```

## 영상 클립 교체

`ko/posts/slowly-intensely-part3.html`, `en/posts/slowly-intensely-part3.html`의
`<video id="bilingual-video">`에서 `data-ko-src`, `data-en-src`, `data-ko-poster`,
`data-en-poster` 값만 바꾸면 같은 재생 위치 유지 로직 그대로 새 클립이 적용됩니다.

## 로컬 미리보기

```
python3 -m http.server 8000 --directory .
# http://localhost:8000/
```
