(() => {
  const areaNames = [["서울특별시","서울"],["인천광역시","인천"],["대전광역시","대전"],["대구광역시","대구"],["광주광역시","광주"],["부산광역시","부산"],["울산광역시","울산"],["세종특별자치시","세종"],["경기도","경기"],["강원특별자치도","강원"],["강원도","강원"],["충청북도","충북"],["충청남도","충남"],["경상북도","경북"],["경상남도","경남"],["전북특별자치도","전북"],["전라북도","전북"],["전라남도","전남"],["제주특별자치도","제주"]];
  function areaFromAddress(address="") { const match=areaNames.find(([full])=>address.startsWith(full)); return match?.[1] || address.split(" ")[0] || "전국"; }
  function typeFor(item, selectedType) {
    if (selectedType !== "all") return selectedType;
    if (String(item.contenttypeid) === "39") return "food";
    if (String(item.contenttypeid) === "14") return "culture";
    const label = `${item.title||""} ${item.cat2||""} ${item.cat3||""}`;
    return /휴양|공원|숲|정원|산책|힐링|자연/.test(label) ? "healing" : "nature";
  }
  function mapTourismItems(items, selectedType) {
    return items.filter(item => Number(item.mapy) && Number(item.mapx)).map((item, index) => ({
      id:`tour-${item.contentid || index}`, name:item.title || "이름 미제공", region:areaFromAddress(item.addr1 || ""), address:[item.addr1,item.addr2].filter(Boolean).join(" "), category:item.cat2 || (String(item.contenttypeid)==="39"?"음식":"관광지"), icon:String(item.contenttypeid)==="39"?"🍽️":String(item.contenttypeid)==="14"?"🏛️":"📍", type:typeFor(item,selectedType), lat:Number(item.mapy), lon:Number(item.mapx), image:[item.firstimage,item.firstimage2].find(value=>typeof value==="string"&&value.startsWith("https://")) || "", description:"한국관광공사 관광정보", temp:20, rain:50, rainfall:0, sky:"예보 대기", wind:0, indoor:String(item.contenttypeid)==="14", isLive:false, weatherUnavailable:true, source:"TourAPI"
    }));
  }
  async function fetchTourism(region,type) {
    const url=new URL("/api/tourism",location.origin);url.searchParams.set("region",region);url.searchParams.set("type",type);
    const response=await fetch(url);const payload=await response.json();
    if(!response.ok)throw new Error(payload.error || "TourAPI 연결에 실패했어요.");
    return {places:mapTourismItems(payload.items || [],type),totalCount:payload.totalCount || 0};
  }
  window.fetchTourism=fetchTourism;
})();


