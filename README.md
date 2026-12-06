# pro
응프 개인프로젝트

---

# Weather Trip

[Weather Trip 바로 열기](https://weather-trip-ten.vercel.app)

날씨와 취향에 맞는 국내 여행지를 추천하는 반응형 웹사이트입니다.

## 실행

- Node.js 20 이상 필요
- `.env.example`을 `.env.local`로 복사
- 한국관광공사 키가 있으면 `.env.local`의 `TOUR_API_KEY`에 입력
- `npm start` 실행 후 `http://localhost:4173` 열기

## 배포 구성

정적 화면은 `public/`에 있고 `api/tourism.js`는 TourAPI 키를 서버에서만 읽는 Vercel Function입니다. `.env.local`은 Git에 올리지 않습니다. Vercel 환경변수에 `TOUR_API_KEY`를 설정하기 전에는 샘플 관광지 목록을 보여줍니다.

## API

- Open-Meteo: 날짜별 날씨 예보
- OpenStreetMap Nominatim: 출발지 주소 검색
- 한국관광공사 TourAPI: 지역별 관광지 정보 (서비스 키 필요)
