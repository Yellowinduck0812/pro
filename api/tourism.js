const areaCodes = { 서울:"1", 인천:"2", 대전:"3", 대구:"4", 광주:"5", 부산:"6", 울산:"7", 세종:"8", 경기:"31", 강원:"32", 충북:"33", 충남:"34", 경북:"35", 경남:"36", 전북:"37", 전남:"38", 제주:"39" };
const typeCodes = { culture:["14"], food:["39"], nature:["12"], healing:["12","14"], all:["12","14","39"] };

module.exports = async function tourismHandler(request, response) {
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return response.status(405).json({ error:"허용되지 않은 요청이에요." });
  }
  const serviceKey = process.env.TOUR_API_KEY;
  if (!serviceKey) return response.status(503).json({ error:"TOUR_API_KEY가 설정되지 않았어요. Vercel 환경변수에 한국관광공사 TourAPI 키를 입력해 주세요." });
  const requestUrl = new URL(request.url, "https://weather-trip.local");
  const region = requestUrl.searchParams.get("region") || "전국";
  const type = requestUrl.searchParams.get("type") || "all";
  const contentTypes = typeCodes[type] || typeCodes.all;
  const baseUrl = new URL("https://apis.data.go.kr/B551011/KorService2/areaBasedList2");
  baseUrl.searchParams.set("serviceKey", serviceKey);
  baseUrl.searchParams.set("MobileOS", "ETC");
  baseUrl.searchParams.set("MobileApp", "WeatherTrip");
  baseUrl.searchParams.set("_type", "json");
  baseUrl.searchParams.set("listYN", "Y");
  baseUrl.searchParams.set("arrange", "C");
  baseUrl.searchParams.set("numOfRows", "100");
  baseUrl.searchParams.set("pageNo", "1");
  if (areaCodes[region]) baseUrl.searchParams.set("areaCode", areaCodes[region]);

  try {
    const results = await Promise.all(contentTypes.map(async contentType => {
      const url = new URL(baseUrl);
      url.searchParams.set("contentTypeId", contentType);
      const apiResponse = await fetch(url, { headers:{ Accept:"application/json" }, signal:AbortSignal.timeout(12000) });
      const payload = await apiResponse.json();
      if (!apiResponse.ok || payload?.response?.header?.resultCode !== "0000") throw new Error("TourAPI 응답 오류");
      const result = payload.response;
      const rawItems = result?.body?.items?.item || [];
      return { items:Array.isArray(rawItems) ? rawItems : [rawItems], totalCount:Number(result?.body?.totalCount || 0) };
    }));
    response.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=3600");
    return response.status(200).json({ items:results.flatMap(result=>result.items), totalCount:results.reduce((sum,result)=>sum+result.totalCount,0), region });
  } catch (error) {
    return response.status(error.name === "TimeoutError" ? 504 : 502).json({ error:error.name === "TimeoutError" ? "TourAPI 응답 시간이 초과됐어요." : "TourAPI에 연결하지 못했어요." });
  }
};

