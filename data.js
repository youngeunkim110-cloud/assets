/* 커플의 퀴즈, 사진 경로, 정답, 편지와 선물을 이 파일에서 수정하세요. */
window.GAME_DATA = {
  title: "THE 600 DAYS MISSION",
  names: {
    girlfriend: "영은이",
    boyfriend: "준고니 오빠"
  },
  opening: "크리스마스 선물이 잠겨 있습니다. 지난 600일의 기억을 되살려 비밀의 선물 상자를 열어주세요.",
  subtitle: "둘만의 기억을 풀어 잠긴 크리스마스 선물을 찾아주세요.",
  /* 실제 사진을 넣은 뒤 추억 사진의 정답과 사진 순서도 함께 수정하세요. */
  photos: {
    travel: "assets/images/travel.jpg",
    timeMachine: [
      { id: "A", src: "assets/images/memory-a.jpg", label: "한강공원", orientation: "portrait" },
      { id: "B", src: "assets/images/memory-b.jpg", label: "하늘공원" },
      { id: "C", src: "assets/images/memory-c.jpg", label: "제주도", orientation: "portrait" },
      { id: "D", src: "assets/images/memory-d.jpg", label: "용산" }
    ],
    secret: "assets/images/secret.jpg",
    couple: "assets/images/couple.jpg"
  },
  /* 퍼즐을 모두 끝내면 모은 숫자를 아래 비밀번호와 대조합니다. */
  passcode: "600261224",
  bonusGift: "뽀뽀 100번 + 다시뽑기",
  letter: "나의 든든한 오빠 준고니, 함께한 600일 동안 평범한 하루도 특별한 추억으로 만들어줘서 고마워. 앞으로도 계절마다 새로운 곳을 함께 걷고, 서로의 편이 되어주자. 메리 크리스마스, 그리고 우리의 600일을 축하해. 러뷰~~~~❤️!",
  missions: [
    {
      title: "우리의 시작",
      chapter: "CHAPTER 01 · THE BEGINNING",
      description: "처음 만난 날부터 차근차근 떠올려 보세요.",
      digit: "6",
      tasks: [
        { type: "text", prompt: "우리가 처음 만난 장소는?", answer: ["강남역"], hint: "처음 만났던 역 이름을 떠올려 봐요." },
        { type: "text", prompt: "우리가 사귀기 시작한 날짜를 숫자 6자리로 작성하시오.", answer: ["250504"], hint: "연도 두 자리와 월일을 이어 붙여요. 예: YYMMDD" },
        { type: "text", prompt: "우리가 처음으로 같이 본 영화는?", answer: ["야당"], hint: "영화 제목을 적어주세요." },
        { type: "text", prompt: "우리가 같이 놀러 간 첫 번째 섬은?", answer: ["남이섬"], hint: "첫 섬 여행의 이름을 떠올려요." },
        { type: "text", prompt: "우리가 처음으로 함께했던 스포츠는?", answer: ["볼링"], hint: "공을 굴려 핀을 쓰러뜨렸던 그 스포츠!" }
      ]
    },
    {
      title: "추억의 장소",
      chapter: "CHAPTER 02 · A PLACE TO REMEMBER",
      description: "사진 속 풍경을 보고 우리가 다녀온 장소를 맞혀보세요.",
      digit: "0",
      tasks: [
        { type: "photo", photo: "travel", prompt: "이 사진은 우리가 함께 다녀온 어디일까요?", answer: ["남한산성"], hint: "사진속에 보이는 건물을 보고 장소를 유추해보세요. " }
      ]
    },
    {
      title: "타임머신",
      chapter: "CHAPTER 03 · THROUGH THE YEARS",
      description: "네 장의 사진을 오래된 추억부터 최근 순서로 배열하세요.",
      digit: "0",
      tasks: [
        { type: "order", prompt: "사진을 하나씩 눌러 시간순으로 선택하세요.", hint: "data.js의 timeMachine 배열 순서를 실제 사진의 시간순으로 맞춰주세요.", order: ["A", "B", "C", "D"] }
      ]
    },
    {
      title: "기억력 테스트",
      chapter: "CHAPTER 04 · INCIDENTS & ADVENTURES",
      description: "작은 해프닝도 소중한 추억! ROUND 2와 ROUND 3을 통과하세요.",
      digit: "2",
      tasks: [
        { type: "text", prompt: "두 차례나 방문했지만 끝내 입장하지 못한 장소는?", answer: ["행주산성"], hint: "두 번의 아쉬운 발걸음이 남은 성곽이에요." },
        { type: "choice", prompt: "야탑에서 스케이트를 타고 얻은 것은?", choices: ["프로 선수 자격증", "커플 스케이트화", "상처와 물집", "건강한 하체"], answer: "상처와 물집", hint: "즐거운 데이트 뒤에 발에 남은 훈장이 있었죠." },
        { type: "choice", prompt: "민속촌 공포체험이 하나도 무섭지 않았던 이유는?", choices: ["오빠가 너무 든든해서", "귀신이 휴무라서", "우리가 너무 용감해서", "앞에 가던 아저씨가 계속 스포일러를 해서"], answer: "앞에 가던 아저씨가 계속 스포일러를 해서", hint: "귀신보다 먼저 본 사람이 있었어요." },
        { type: "text", prompt: "우리의 첫 캠핑에서 안타깝게 생을 마감한 장비는?", answer: ["망치"], hint: "텐트를 설치할 때 쓰는 도구였어요." },
        { type: "text", prompt: "올해 초 겨울 우리가 도전한 스포츠 종목은?", answer: ["스노우보드", "스노보드"], hint: "눈 덮인 슬로프 위에서 타는 보드예요." },
        { type: "text", prompt: "평창 송어축제에서 우리가 잡은 송어는 총 몇 마리?", answer: ["3", "3마리"], hint: "숫자 하나로 답해도 돼요." },
        { type: "text", prompt: "충주 동굴에서 먹었던 아이스크림 맛은?", answer: ["와사비"], hint: "살짝 코끝이 찡해지는 초록색 맛!" },
        { type: "text", prompt: "제주 여행에서 구명조끼 하나로 수영과 물놀이를 즐겼던 곳은?", answer: ["판포포구"], hint: "제주 서쪽의 유명한 포구예요." },
        { type: "text", prompt: "무수하게 쏟아진 별똥별을 보러 간 곳은?", answer: ["당포성"], hint: "밤하늘의 별을 보러 갔던 성터예요." },
        { type: "text", prompt: "첫 캠핑을 함께한 지역은?", answer: ["강원도영월", "영월", "강원도 영월"], hint: "강원도의 어느 군이었는지 떠올려요." }
      ]
    },
    {
      title: "추억탐구 영역",
      chapter: "CHAPTER 05 · THE LITTLE THINGS",
      description: "정답은 하나가 아니에요. 오빠의 마음을 들려주세요.",
      digit: "6",
      tasks: [
        { type: "essay", prompt: "영은이에게 처음 호감을 느꼈던 순간은 언제인지 구체적으로 서술하시오.", hint: "그때의 표정, 대화, 장소 중 하나를 떠올리며 적어봐요." },
        { type: "essay", prompt: "지난 600일 중 가장 기억에 남는 여행과 그 이유를 작성하시오.", hint: "함께 본 풍경이나 웃었던 순간도 좋아요." },
        { type: "essay", prompt: "우리가 함께 먹었던 음식 중 가장 맛있었던 음식 TOP 3를 작성하시오.", hint: "세 가지를 편하게 적어주세요." }
      ]
    },
    {
      title: "여자친구 이해 영역",
      chapter: "CHAPTER 06 · KNOWING YOU",
      description: "영은이를 향한 다정한 시선을 보여주세요.",
      digit: "1",
      tasks: [
        { type: "essay", prompt: "영은이의 장점 세 가지를 구체적인 사례와 함께 서술하시오. (배점 10점)", hint: "작은 일상 속 사례를 함께 적으면 더 좋아요." },
        { type: "essay", prompt: "영은이를 만난 이후 본인에게 나타난 긍정적인 변화를 작성하시오.", hint: "함께하면서 달라진 습관이나 마음을 떠올려요." },
        { type: "essay", prompt: "영은이에게 고마웠지만 미처 표현하지 못한 일이 있다면 작성하시오.", hint: "지금이라도 고맙다고 말하고 싶은 일을 적어요." }
      ]
    },
    {
      title: "미래 설계",
      chapter: "CHAPTER 07 · OUR NEXT 600 DAYS",
      description: "앞으로 함께 채울 페이지를 상상해 보세요.",
      digit: "2",
      tasks: [
        { type: "essay", prompt: "앞으로 영은이와 함께 도전하고 싶은 버킷리스트 세 가지를 작성하시오.", hint: "아주 작은 계획도 멋진 버킷리스트예요." }
      ]
    },
    {
      title: "사진 속 비밀",
      chapter: "CHAPTER 08 · A SECRET IN THE PHOTO",
      description: "익숙한 사진 속 작은 단서를 찾아보세요.",
      digit: "2",
      tasks: [
        { type: "photo", photo: "secret", prompt: "사진을 자세히 보고, 확대된 부분이 무엇인지 맞혀보세요.", answer: ["악어봉"], hint: "사진을 추가한 뒤 정답을 data.js에서 함께 바꿔주세요." }
      ]
    },
    {
      title: "마지막 미션",
      chapter: "FINAL CHAPTER · FOR OUR FUTURE",
      description: "예비 신부에게 전하고 싶은 말을 남겨주세요.",
      digit: "4",
      tasks: [
        { type: "essay", prompt: "지난 600일간 여자친구이자 앞으로 오랫동안 함께할 예비 신부에게 전하고 싶은 말을 자유롭게 서술하시오.", hint: "마지막 답은 정답이 따로 없어요. 마음을 담아 적어주세요." }
      ]
    }
  ],
  /* 보너스 당첨권과 별도로 아래 여섯 선물 중 하나를 뽑습니다. */
  gifts: [
    "오빠에게 찰떡인 마성의 향수",
    "오빠의 따뜻한 겨울이 되어줄 포근한 스웨터",
    "오빠의 건강을 책임질 운동용품",
    "여신과 함께 식사를 해요. 레스토랑 데이트권",
    "알콩달콤 커플 아이템 구매권",
    "10만 원 상당의 자유 백화점 쇼핑권"
  ]
};
