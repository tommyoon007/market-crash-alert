const INDICATORS = [
    {
        name: "HY OAS",
        id: "BAMLH0A0HYM2",
        description: "미국 하이일드 회사채 신용스프레드",
        unit: "%",
        decimals: 2,
        group: "credit",
        weight: 20,
        frequency: "일간",
        staleAfterDays: 3,
        sourceMeaning: "투자부적격 등급 회사채의 국채 대비 추가 금리입니다. 값이 오르면 시장이 기업 부도 위험에 더 높은 보상을 요구한다는 뜻입니다.",
        bands: [
            { min: 8, score: 5, status: "extreme", label: "극단 위험", range: "8.00% 이상", meaning: "신용시장이 심각한 스트레스를 반영하는 구간입니다." },
            { min: 6, score: 4, status: "danger", label: "고위험", range: "6.00% 이상 ~ 8.00% 미만", meaning: "기업 신용위험과 자금조달 부담이 크게 높아진 상태입니다." },
            { min: 5, score: 3, status: "warning", label: "경계", range: "5.00% 이상 ~ 6.00% 미만", meaning: "신용 여건이 뚜렷하게 악화되는지 주의 깊게 볼 구간입니다." },
            { min: 4, score: 2, status: "caution", label: "주의", range: "4.00% 이상 ~ 5.00% 미만", meaning: "평상시보다 신용위험 프리미엄이 높아진 구간입니다." },
            { min: 3, score: 1, status: "safe", label: "보통", range: "3.00% 이상 ~ 4.00% 미만", meaning: "상대적으로 보통 수준이지만 추세 악화 여부를 확인해야 합니다." },
            { min: null, score: 0, status: "verylow", label: "낮음", range: "3.00% 미만", meaning: "스프레드 수준만 보면 신용 스트레스가 낮은 구간입니다." }
        ]
    },
    {
        name: "CCC OAS",
        id: "BAMLH0A3HYC",
        description: "CCC급 이하 회사채 신용스프레드",
        unit: "%",
        decimals: 2,
        group: "credit",
        weight: 12,
        frequency: "일간",
        staleAfterDays: 3,
        sourceMeaning: "신용등급이 가장 낮은 CCC급 이하 회사채의 추가 금리입니다. HY OAS보다 취약기업의 자금조달 스트레스에 민감할 수 있습니다.",
        bands: [
            { min: 12, score: 5, status: "extreme", label: "극단 위험", range: "12.00% 이상", meaning: "취약기업의 신용시장 접근성이 크게 악화되었을 가능성이 있습니다." },
            { min: 10, score: 4, status: "danger", label: "고위험", range: "10.00% 이상 ~ 12.00% 미만", meaning: "CCC급 기업의 부도·차환 위험이 상당히 높아진 구간입니다." },
            { min: 8, score: 3, status: "warning", label: "경계", range: "8.00% 이상 ~ 10.00% 미만", meaning: "저신용 기업의 신용 스트레스가 뚜렷해지는 구간입니다." },
            { min: 6, score: 2, status: "caution", label: "주의", range: "6.00% 이상 ~ 8.00% 미만", meaning: "취약기업 신용 여건의 악화 여부를 확인해야 합니다." },
            { min: 5, score: 1, status: "safe", label: "보통", range: "5.00% 이상 ~ 6.00% 미만", meaning: "상대적으로 보통 수준이나 HY OAS와 함께 해석해야 합니다." },
            { min: null, score: 0, status: "verylow", label: "낮음", range: "5.00% 미만", meaning: "현재 스프레드 수준만 보면 취약기업 신용 스트레스가 낮은 편입니다." }
        ]
    },
    {
        name: "HY OAS 20일 변화",
        id: "HY_OAS_CHG20",
        description: "하이일드 스프레드의 최근 20관측치 변화폭",
        unit: "%p",
        decimals: 2,
        group: "credit",
        weight: 22,
        frequency: "일간",
        staleAfterDays: 3,
        source: "FRED 파생",
        noMomentum: true,
        sourceMeaning: "HY OAS가 20관측치 전보다 얼마나 벌어졌는지 봅니다. 스프레드의 수준이 아니라 벌어지는 속도입니다. 신용 경색은 수준이 높아지기 전에 속도가 먼저 빨라지는 경우가 있습니다.",
        bands: [
            { min: 0.75, score: 5, status: "extreme", label: "급격한 확대", range: "0.75%p 이상", meaning: "신용스프레드가 20관측치 만에 크게 벌어진 구간입니다." },
            { min: 0.4, score: 4, status: "danger", label: "빠른 확대", range: "0.40%p 이상 ~ 0.75%p 미만", meaning: "신용 경색이 빠르게 진행되는 구간입니다." },
            { min: 0.2, score: 3, status: "warning", label: "확대 경계", range: "0.20%p 이상 ~ 0.40%p 미만", meaning: "스프레드 확대가 뚜렷해지는 구간입니다." },
            { min: 0.08, score: 2, status: "caution", label: "주의", range: "0.08%p 이상 ~ 0.20%p 미만", meaning: "평소보다 확대 속도가 빠른지 확인할 구간입니다." },
            { min: 0, score: 1, status: "safe", label: "보합", range: "0.00%p 이상 ~ 0.08%p 미만", meaning: "스프레드가 거의 변하지 않은 구간입니다." },
            { min: null, score: 0, status: "verylow", label: "축소", range: "0.00%p 미만", meaning: "스프레드가 좁아져 신용 스트레스가 완화되는 구간입니다." }
        ]
    },
    {
        name: "CCC − HY 격차",
        id: "CCC_HY_GAP",
        description: "CCC OAS에서 HY OAS를 뺀 취약기업 할증",
        unit: "%p",
        decimals: 2,
        group: "credit",
        weight: 18,
        frequency: "일간",
        staleAfterDays: 3,
        source: "FRED 파생",
        sourceMeaning: "CCC급과 하이일드 전체의 스프레드 차이입니다. 격차가 벌어지면 신용시장 안에서도 가장 취약한 기업만 따로 버티기 어려워진다는 뜻이며, HY OAS 평균에 가려진 스트레스를 드러냅니다.",
        bands: [
            { min: 9, score: 5, status: "extreme", label: "극단 위험", range: "9.00%p 이상", meaning: "최취약 기업의 자금조달 여건이 시장 평균과 크게 벌어진 구간입니다." },
            { min: 7.5, score: 4, status: "danger", label: "고위험", range: "7.50%p 이상 ~ 9.00%p 미만", meaning: "저신용 기업만의 스트레스가 뚜렷하게 커진 구간입니다." },
            { min: 6.5, score: 3, status: "warning", label: "경계", range: "6.50%p 이상 ~ 7.50%p 미만", meaning: "신용시장 내부의 양극화가 진행되는지 볼 구간입니다." },
            { min: 5.5, score: 2, status: "caution", label: "주의", range: "5.50%p 이상 ~ 6.50%p 미만", meaning: "평상시보다 격차가 다소 벌어진 구간입니다." },
            { min: 4.75, score: 1, status: "safe", label: "보통", range: "4.75%p 이상 ~ 5.50%p 미만", meaning: "격차가 평범한 범위에 있는 구간입니다." },
            { min: null, score: 0, status: "verylow", label: "낮음", range: "4.75%p 미만", meaning: "취약기업 할증이 오히려 좁은 구간입니다." }
        ]
    },
    {
        name: "IG OAS",
        id: "BAMLC0A0CM",
        description: "미국 투자등급 회사채 신용스프레드",
        unit: "%",
        decimals: 2,
        group: "credit",
        weight: 16,
        frequency: "일간",
        staleAfterDays: 3,
        sourceMeaning: "투자등급(우량) 회사채가 국채보다 얼마나 높은 금리를 주는지 나타냅니다. 하이일드보다 움직임이 완만하지만, 우량 대기업의 조달 금리까지 벌어지기 시작하면 신용 경색이 넓게 퍼지고 있다는 신호입니다. 위기 초기에 하이일드보다 먼저 움직이는 경우가 있습니다.",
        bands: [
            { min: 3.5, score: 5, status: "extreme", label: "극단 위험", range: "3.50% 이상", meaning: "우량 기업까지 자금조달 비용이 위기 수준으로 치솟은 구간입니다." },
            { min: 2.4, score: 4, status: "danger", label: "고위험", range: "2.40% 이상 ~ 3.50% 미만", meaning: "신용 경색이 우량 기업 영역으로 번진 구간입니다." },
            { min: 1.9, score: 3, status: "warning", label: "경계", range: "1.90% 이상 ~ 2.40% 미만", meaning: "투자등급 스프레드가 뚜렷하게 벌어지는 구간입니다." },
            { min: 1.45, score: 2, status: "caution", label: "주의", range: "1.45% 이상 ~ 1.90% 미만", meaning: "평상시보다 우량 기업의 조달 부담이 커진 구간입니다." },
            { min: 1.1, score: 1, status: "safe", label: "보통", range: "1.10% 이상 ~ 1.45% 미만", meaning: "상대적으로 보통 수준이나 추세를 함께 봐야 합니다." },
            { min: null, score: 0, status: "verylow", label: "낮음", range: "1.10% 미만", meaning: "우량 기업 신용스프레드가 낮은 구간입니다." }
        ]
    },
    {
        name: "HYG 20일 변화",
        id: "HYG_CHG20",
        description: "미국 하이일드 채권 ETF(HYG)의 20관측치 변화율",
        unit: "%",
        decimals: 2,
        group: "credit",
        weight: 12,
        frequency: "일간",
        staleAfterDays: 3,
        source: "Yahoo HYG 파생",
        inverse: true,
        noMomentum: true,
        sourceMeaning: "HY OAS 같은 FRED 신용스프레드는 1~2영업일 늦게 발표됩니다. HYG는 하이일드 회사채를 담은 ETF라 당일 종가까지 바로 반영되므로, 스프레드 발표 전에 생긴 크레딧 충격을 그날 안에 보여 줍니다. 가격이 20관측치 전보다 하락할수록 신용 위험이 커진 것으로 봅니다.",
        bands: [
            { max: -8, score: 5, status: "extreme", label: "급락", range: "-8.00% 이하", meaning: "하이일드 채권 가격이 한 달 만에 8% 넘게 무너져 신용시장이 위기 수준으로 반응한 구간입니다." },
            { max: -5, score: 4, status: "danger", label: "고위험", range: "-8.00% 초과 ~ -5.00% 이하", meaning: "신용 경색 우려로 하이일드 채권이 뚜렷하게 팔리는 구간입니다." },
            { max: -3.5, score: 3, status: "warning", label: "하락 경계", range: "-5.00% 초과 ~ -3.50% 이하", meaning: "평소보다 큰 폭의 하락으로 크레딧 스트레스가 시작되는지 볼 구간입니다." },
            { max: -2, score: 2, status: "caution", label: "주의", range: "-3.50% 초과 ~ -2.00% 이하", meaning: "하이일드 채권 가격이 평소 범위를 벗어나 약해지는 구간입니다." },
            { max: -0.5, score: 1, status: "safe", label: "보통", range: "-2.00% 초과 ~ -0.50% 이하", meaning: "완만한 조정 범위로, 스프레드 지표와 함께 해석해야 합니다." },
            { max: null, score: 0, status: "verylow", label: "낮음", range: "-0.50% 초과", meaning: "하이일드 채권 가격이 보합이거나 올라 신용 스트레스가 낮은 구간입니다." }
        ]
    },
    {
        name: "VIX",
        id: "VIXCLS",
        description: "S&P 500 옵션 기반 기대 변동성 지수",
        unit: "",
        decimals: 2,
        group: "market",
        weight: 15,
        frequency: "일간",
        staleAfterDays: 3,
        source: "FRED · CBOE",
        sourceMeaning: "S&P 500 옵션 가격에서 산출한 약 30일 기대 변동성 지표입니다. 주가 방향을 예측하는 지표는 아니며 급등은 시장 불안의 신호일 수 있습니다.",
        bands: [
            { min: 40, score: 5, status: "extreme", label: "극단 위험", range: "40 이상", meaning: "시장 공포와 헤지 수요가 매우 높은 구간입니다." },
            { min: 30, score: 4, status: "danger", label: "고위험", range: "30 이상 ~ 40 미만", meaning: "변동성이 크게 확대되어 급격한 가격 변동에 대비해야 합니다." },
            { min: 25, score: 3, status: "warning", label: "경계", range: "25 이상 ~ 30 미만", meaning: "시장 스트레스가 뚜렷하게 높아진 구간입니다." },
            { min: 20, score: 2, status: "caution", label: "주의", range: "20 이상 ~ 25 미만", meaning: "평상시보다 불안이 높아졌는지 다른 지표와 확인해야 합니다." },
            { min: 15, score: 1, status: "safe", label: "보통", range: "15 이상 ~ 20 미만", meaning: "일반적인 변동성 범위로 볼 수 있지만 낮은 VIX가 위험 부재를 보장하지는 않습니다." },
            { min: null, score: 0, status: "verylow", label: "낮음", range: "15 미만", meaning: "옵션시장의 기대 변동성이 낮은 구간입니다. 과도한 안도감도 별도 위험이 될 수 있습니다." }
        ]
    },
    {
        name: "VIX 기간구조(3M/1M)",
        id: "VIX_TERM",
        description: "3개월 VIX를 1개월 VIX로 나눈 기간구조 비율",
        unit: "",
        decimals: 2,
        group: "market",
        weight: 15,
        frequency: "일간",
        staleAfterDays: 3,
        source: "CBOE",
        inverse: true,
        sourceMeaning: "3개월 기대변동성(VIX3M)을 1개월 기대변동성(VIX)으로 나눈 값입니다. 평상시에는 3개월이 더 높아 1을 넘지만(콘탱고), 단기 스트레스가 커지면 1 아래로 내려갑니다(역전). 역전은 시장이 먼 미래보다 당장의 위험을 더 크게 보고 있다는 뜻입니다.",
        bands: [
            { max: 0.85, score: 5, status: "extreme", label: "깊은 역전", range: "0.85 이하", meaning: "단기 기대변동성이 3개월보다 크게 높은 급성 스트레스 구간입니다." },
            { max: 0.93, score: 4, status: "danger", label: "강한 역전", range: "0.85 초과 ~ 0.93 이하", meaning: "기간구조가 뚜렷하게 역전되어 단기 위험 회피가 강한 구간입니다." },
            { max: 1, score: 3, status: "warning", label: "역전 임박", range: "0.93 초과 ~ 1.00 이하", meaning: "1개월 변동성이 3개월에 근접했거나 역전된 구간입니다." },
            { max: 1.06, score: 2, status: "caution", label: "평탄", range: "1.00 초과 ~ 1.06 이하", meaning: "기간구조가 평탄해져 단기 불안이 커지는지 확인할 구간입니다." },
            { max: 1.18, score: 1, status: "safe", label: "보통", range: "1.06 초과 ~ 1.18 이하", meaning: "일반적인 콘탱고 범위입니다." },
            { max: null, score: 0, status: "verylow", label: "가파른 콘탱고", range: "1.18 초과", meaning: "단기 불안이 낮아 기간구조가 가파른 구간입니다." }
        ]
    },
    {
        name: "MOVE",
        id: "MOVE",
        description: "미국 국채 옵션 기반 채권 변동성 지수",
        unit: "",
        decimals: 1,
        group: "market",
        weight: 13,
        frequency: "일간",
        staleAfterDays: 3,
        source: "Yahoo",
        sourceMeaning: "미국 국채 옵션 가격에서 산출한 채권시장의 기대 변동성 지수입니다. 주식의 VIX에 대응하는 지표로, 값이 오르면 채권시장이 금리 경로를 얼마나 불확실하게 보는지가 커졌다는 뜻입니다. 주식보다 금리 충격에 먼저 반응하는 경우가 있습니다.",
        bands: [
            { min: 155, score: 5, status: "extreme", label: "극단 위험", range: "155 이상", meaning: "채권시장 변동성이 금융위기급으로 확대된 구간입니다." },
            { min: 140, score: 4, status: "danger", label: "고위험", range: "140 이상 ~ 155 미만", meaning: "금리 불확실성이 매우 커져 채권·주식 동반 조정에 대비해야 하는 구간입니다." },
            { min: 130, score: 3, status: "warning", label: "경계", range: "130 이상 ~ 140 미만", meaning: "채권시장 스트레스가 뚜렷하게 높아지는 구간입니다." },
            { min: 120, score: 2, status: "caution", label: "주의", range: "120 이상 ~ 130 미만", meaning: "평상시보다 금리 변동성 기대가 높아진 구간입니다." },
            { min: 100, score: 1, status: "safe", label: "보통", range: "100 이상 ~ 120 미만", meaning: "일반적인 채권 변동성 범위로 볼 수 있습니다." },
            { min: null, score: 0, status: "verylow", label: "낮음", range: "100 미만", meaning: "채권시장 기대 변동성이 낮은 구간입니다. 지나친 안도감도 별도 위험이 될 수 있습니다." }
        ]
    },
    {
        name: "S&P 500 200일선 이격",
        id: "SP500_200MA_GAP",
        description: "S&P 500 종가와 200일 이동평균의 이격률",
        unit: "%",
        decimals: 2,
        group: "market",
        weight: 9,
        frequency: "일간",
        staleAfterDays: 3,
        source: "Yahoo ^GSPC 파생",
        inverse: true,
        sourceMeaning: "지수가 200일선 위에 있으면 중기 추세가 살아 있고, 아래로 깊게 벗어날수록 추세가 꺾인 것입니다. 신용·금리 지표가 반응하기 전에 주가가 먼저 200일선을 이탈하는 경우가 많아 선행 신호로 씁니다.",
        bands: [
            { max: -20, score: 5, status: "extreme", label: "깊은 이탈", range: "-20.00% 이하", meaning: "지수가 200일선에서 20% 넘게 벗어난 약세장 구간입니다." },
            { max: -12, score: 4, status: "danger", label: "고위험", range: "-20.00% 초과 ~ -12.00% 이하", meaning: "중기 추세가 크게 무너진 구간입니다." },
            { max: -7, score: 3, status: "warning", label: "추세 이탈", range: "-12.00% 초과 ~ -7.00% 이하", meaning: "지수가 200일선 아래로 뚜렷하게 내려간 구간입니다." },
            { max: -3, score: 2, status: "caution", label: "주의", range: "-7.00% 초과 ~ -3.00% 이하", meaning: "이평선 이탈이 시작되는지 확인할 구간입니다." },
            { max: 2, score: 1, status: "safe", label: "보통", range: "-3.00% 초과 ~ 2.00% 이하", meaning: "지수가 200일선 부근에 있는 구간입니다." },
            { max: null, score: 0, status: "verylow", label: "낮음", range: "2.00% 초과", meaning: "지수가 200일선 위에서 상승 추세를 유지하는 구간입니다." }
        ]
    },
    {
        name: "지역은행 20일 변화",
        id: "KRE_CHG20",
        description: "미국 지역은행 ETF(KRE)의 20관측치 변화율",
        unit: "%",
        decimals: 2,
        group: "market",
        weight: 9,
        frequency: "일간",
        staleAfterDays: 3,
        source: "Yahoo KRE 파생",
        inverse: true,
        noMomentum: true,
        sourceMeaning: "미국 지역은행 주가가 한 달 사이 얼마나 움직였는지 봅니다. 지역은행은 예금 이탈과 상업용 부동산 대출 부실에 먼저 노출되므로, 2023년 SVB 사태처럼 은행발 유동성 충격을 주가가 신용스프레드보다 한 박자 먼저 보여주는 경우가 있습니다.",
        bands: [
            { max: -25, score: 5, status: "extreme", label: "급락", range: "-25.00% 이하", meaning: "지역은행 주가가 한 달 만에 25% 넘게 무너진 구간입니다." },
            { max: -15, score: 4, status: "danger", label: "고위험", range: "-25.00% 초과 ~ -15.00% 이하", meaning: "은행발 신용·유동성 충격이 의심되는 급락 구간입니다." },
            { max: -9, score: 3, status: "warning", label: "하락 경계", range: "-15.00% 초과 ~ -9.00% 이하", meaning: "지역은행 주가 하락이 뚜렷해지는 구간입니다." },
            { max: -4, score: 2, status: "caution", label: "주의", range: "-9.00% 초과 ~ -4.00% 이하", meaning: "평상시보다 약한 흐름이 이어지는지 볼 구간입니다." },
            { max: 2, score: 1, status: "safe", label: "보통", range: "-4.00% 초과 ~ 2.00% 이하", meaning: "지역은행 주가가 보합권에 있는 구간입니다." },
            { max: null, score: 0, status: "verylow", label: "낮음", range: "2.00% 초과", meaning: "지역은행 주가가 상승 흐름을 보이는 구간입니다." }
        ]
    },
    {
        name: "VVIX",
        id: "VVIX",
        description: "VIX 옵션 기반 변동성의 변동성 지수",
        unit: "",
        decimals: 1,
        group: "market",
        weight: 23,
        frequency: "일간",
        staleAfterDays: 3,
        source: "Yahoo ^VVIX",
        sourceMeaning: "VIX 자체가 얼마나 출렁이는지를 VIX 옵션 가격으로 잰 지수입니다. 시장이 VIX 급등까지 미리 대비하기 시작하면 VIX보다 1~3일 먼저 오르는 경우가 많아, 공포가 커지는 초입을 조금 더 일찍 보여주는 선행 지표로 씁니다.",
        bands: [
            { min: 140, score: 5, status: "extreme", label: "극단 위험", range: "140 이상", meaning: "VIX 변동성까지 폭발해 시장이 공포 확산 자체를 가격에 반영한 구간입니다." },
            { min: 120, score: 4, status: "danger", label: "고위험", range: "120 이상 ~ 140 미만", meaning: "VIX 급등에 대비한 헤지 수요가 크게 늘어난 구간입니다." },
            { min: 105, score: 3, status: "warning", label: "경계", range: "105 이상 ~ 120 미만", meaning: "변동성의 변동성이 뚜렷하게 높아져 곧 VIX가 튈 수 있는 구간입니다." },
            { min: 90, score: 2, status: "caution", label: "주의", range: "90 이상 ~ 105 미만", meaning: "평상시보다 VIX 옵션 수요가 늘어난지 확인할 구간입니다." },
            { min: 75, score: 1, status: "safe", label: "보통", range: "75 이상 ~ 90 미만", meaning: "일반적인 범위로 볼 수 있지만 다른 지표와 함께 해석해야 합니다." },
            { min: null, score: 0, status: "verylow", label: "낮음", range: "75 미만", meaning: "VIX 옵션시장이 매우 잠잠한 구간입니다. 과도한 안도감도 별도 위험이 될 수 있습니다." }
        ]
    },
    {
        name: "옵션 풋/콜 비율",
        id: "OPT_PCR",
        description: "SPY·QQQ·HYG 약 30일물 옵션의 가중 풋/콜 미결제약정 비율",
        unit: "",
        decimals: 2,
        group: "market",
        weight: 8,
        frequency: "일간",
        staleAfterDays: 5,
        source: "MarketData.app SPY·QQQ·HYG 파생",
        sourceMeaning: "SPY(40%)·QQQ(35%)·HYG(25%)의 약 30일 뒤 월물 옵션에서 풋 미결제약정을 콜 미결제약정으로 나눈 가중 평균입니다. 풋 쏠림이 커질수록 시장 참가자들이 주가·크레딧 하락에 대비한 헤지 포지션을 많이 쌓고 있다는 뜻입니다. HYG(하이일드 채권 ETF)는 신용 위기 때 주가보다 먼저 풋 헤지가 늘어나는 경우가 있어 함께 봅니다.",
        bands: [
            { min: 4.0, score: 5, status: "extreme", label: "극단 위험", range: "4.00 이상", meaning: "풋 미결제약정이 콜의 4배를 넘어 하방 헤지 수요가 1년 이력 상위 수준으로 몰린 구간입니다." },
            { min: 3.5, score: 4, status: "danger", label: "고위험", range: "3.50 이상 ~ 4.00 미만", meaning: "풋 쏠림이 뚜렷하게 커져 시장이 하락 대비를 본격화한 구간입니다." },
            { min: 3.0, score: 3, status: "warning", label: "경계", range: "3.00 이상 ~ 3.50 미만", meaning: "풋 헤지가 평소보다 많이 쌓여 하방 경계감이 높아진 구간입니다." },
            { min: 2.7, score: 2, status: "caution", label: "주의", range: "2.70 이상 ~ 3.00 미만", meaning: "풋 비율이 평소 범위의 위쪽에 있어 추세를 지켜볼 구간입니다." },
            { min: 1.9, score: 1, status: "safe", label: "보통", range: "1.90 이상 ~ 2.70 미만", meaning: "하방 헤지가 일반적인 범위에 있는 구간입니다." },
            { min: null, score: 0, status: "verylow", label: "낮음", range: "1.90 미만", meaning: "풋 헤지가 적어 하방 대비 수요가 잦아든 구간입니다. 지나친 낙관도 별도 위험이 될 수 있습니다." }
        ]
    },
    {
        name: "옵션 풋/콜 IV 스큐",
        id: "OPT_SKEW",
        description: "SPY·QQQ 약 30일물 25델타 풋 IV − 콜 IV 가중 평균",
        unit: "%p",
        decimals: 1,
        group: "market",
        weight: 8,
        frequency: "일간",
        staleAfterDays: 5,
        source: "MarketData.app SPY·QQQ 파생",
        sourceMeaning: "SPY(40%)·QQQ(35%)의 약 30일 뒤 월물 옵션에서 25델타 풋의 내재변동성(IV)에서 25델타 콜의 IV를 뺀 가중 평균입니다. 평소에도 풋이 조금 더 비싸 양수로 유지되며, 스큐가 벌어질수록 하락 보험의 가격이 오른 것이라 시장이 꼬리 위험을 더 크게 보고 있다는 뜻입니다.",
        bands: [
            { min: 9.5, score: 5, status: "extreme", label: "극단 위험", range: "9.5%p 이상", meaning: "하락 보험 가격이 급등해 꼬리 위험 헤지 수요가 1년 이력 상위 수준에 이른 구간입니다." },
            { min: 7.5, score: 4, status: "danger", label: "고위험", range: "7.5%p 이상 ~ 9.5%p 미만", meaning: "풋 IV가 콜 IV보다 크게 높아져 시장이 하락 위험을 크게 보는 구간입니다." },
            { min: 6.0, score: 3, status: "warning", label: "경계", range: "6.0%p 이상 ~ 7.5%p 미만", meaning: "하방 헤지 비용이 평소보다 높아지며 경계감이 커지는 구간입니다." },
            { min: 4.8, score: 2, status: "caution", label: "주의", range: "4.8%p 이상 ~ 6.0%p 미만", meaning: "스큐가 평균을 웃도는지 추세를 확인할 구간입니다." },
            { min: 3.5, score: 1, status: "safe", label: "보통", range: "3.5%p 이상 ~ 4.8%p 미만", meaning: "하방 보험 비용이 일반적인 범위에 있는 구간입니다." },
            { min: null, score: 0, status: "verylow", label: "낮음", range: "3.5%p 미만", meaning: "하방 헤지 수요가 낮아 콜 쏠림(상승 베팅)까지 나타날 수 있는 구간입니다." }
        ]
    },
    {
        name: "NFCI",
        id: "NFCI",
        description: "미국 금융여건 지수",
        unit: "",
        decimals: 2,
        group: "financial",
        weight: 20,
        frequency: "주간",
        staleAfterDays: 10,
        sourceMeaning: "금리·신용·주식시장 등 여러 금융 변수를 종합한 지수입니다. 0은 장기 평균 수준, 양수는 평균보다 긴축적인 금융여건, 음수는 평균보다 완화적인 여건을 뜻합니다.",
        bands: [
            { min: 1, score: 5, status: "extreme", label: "극단 위험", range: "1.00 이상", meaning: "금융여건이 장기 평균보다 매우 긴축적인 구간입니다." },
            { min: 0.5, score: 4, status: "danger", label: "고위험", range: "0.50 이상 ~ 1.00 미만", meaning: "자금조달과 금융시장 여건이 상당히 긴축적인 구간입니다." },
            { min: 0.25, score: 3, status: "warning", label: "경계", range: "0.25 이상 ~ 0.50 미만", meaning: "금융여건 긴축이 뚜렷해지는지 확인해야 합니다." },
            { min: 0, score: 2, status: "caution", label: "주의", range: "0.00 이상 ~ 0.25 미만", meaning: "금융여건이 평균보다 덜 완화적이거나 긴축 쪽에 위치합니다." },
            { min: -0.5, score: 1, status: "safe", label: "완화적", range: "-0.50 이상 ~ 0.00 미만", meaning: "금융여건이 장기 평균보다 완화적인 구간입니다." },
            { min: null, score: 0, status: "verylow", label: "매우 완화적", range: "-0.50 미만", meaning: "금융여건이 평균보다 상당히 완화적입니다. 다른 위험이 없다는 의미는 아닙니다." }
        ]
    },
    {
        name: "SOFR − IORB (5일 평균)",
        id: "SOFR_IORB_MA5",
        description: "미국 단기 자금조달 금리(SOFR)와 정책금리(IORB)의 5일 평균 격차",
        unit: "bp",
        decimals: 1,
        group: "financial",
        weight: 25,
        frequency: "일간",
        staleAfterDays: 3,
        source: "FRED 파생",
        sourceMeaning: "지급준비금 잔액에 붙는 이자율(IORB)과 익일물 환매조건부 거래 금리(SOFR)의 차이입니다. 평상시에는 SOFR이 조금 낮아 음수로 유지되는데, 양수로 벌어지면 은행들이 준비금을 담보로 자금을 빌려야 할 만큼 단기 유동성 수요가 커졌다는 뜻입니다. 월말·분기말 하루 이틀짜리 튐을 거르려고 5관측치 평균을 씁니다.",
        bands: [
            { min: 20, score: 5, status: "extreme", label: "극단 위험", range: "20bp 이상", meaning: "자금조달 금리가 정책금리를 크게 웃돌아 단기 유동성 경색이 뚜렷한 구간입니다." },
            { min: 10, score: 4, status: "danger", label: "고위험", range: "10bp 이상 ~ 20bp 미만", meaning: "유동성 수요가 강해져 자금시장 경색 위험이 커진 구간입니다." },
            { min: 5, score: 3, status: "warning", label: "경계", range: "5bp 이상 ~ 10bp 미만", meaning: "자금조달 금리가 정책금리 위로 벌어져 유동성 여건이 조여드는 구간입니다." },
            { min: 2, score: 2, status: "caution", label: "주의", range: "2bp 이상 ~ 5bp 미만", meaning: "평상시보다 조금 높은 구간입니다. 월말·분기말 자금 수요인지 추세인지 확인해야 합니다." },
            { min: 0, score: 1, status: "safe", label: "보통", range: "0bp 이상 ~ 2bp 미만", meaning: "정책금리 아래 또는 바로 위에서 보통 범위로 움직이는 구간입니다." },
            { min: null, score: 0, status: "verylow", label: "낮음", range: "0bp 미만", meaning: "자금이 남아도는 구간입니다. 지표 수준만 보면 유동성 스트레스가 낮습니다." }
        ]
    },
    {
        name: "연준 순유동성 13주 변화",
        id: "NET_LIQ_CHG13",
        description: "연준 순유동성(WALCL − TGA − ON RRP)의 13주 변화율",
        unit: "%",
        decimals: 1,
        group: "financial",
        weight: 35,
        frequency: "주간",
        staleAfterDays: 12,
        source: "FRED 파생",
        inverse: true,
        sourceMeaning: "연준 자산(WALCL)에서 재무부 계좌(TGA)와 역레포 잔액(ON RRP)을 뺀 순유동성이 13주 전보다 몇 % 늘었거나 줄었는지 봅니다. 시중에 풀린 유동성의 방향을 보는 지표이며, 음수가 커질수록 유동성이 빠르게 빨려 들어가는 구간입니다.",
        bands: [
            { max: -7, score: 5, status: "extreme", label: "극단 축소", range: "-7.0% 이하", meaning: "순유동성이 13주 만에 7% 넘게 줄어 시장 자금 여건이 급격히 조여지는 구간입니다." },
            { max: -5, score: 4, status: "danger", label: "급격한 축소", range: "-7.0% 초과 ~ -5.0% 이하", meaning: "유동성 축소 속도가 빨라 위험자산에 부담이 커지는 구간입니다." },
            { max: -3, score: 3, status: "warning", label: "축소 경계", range: "-5.0% 초과 ~ -3.0% 이하", meaning: "유동성이 뚜렷하게 줄어드는 구간입니다." },
            { max: -1.5, score: 2, status: "caution", label: "주의", range: "-3.0% 초과 ~ -1.5% 이하", meaning: "완만하게 유동성이 줄어드는지 추세를 확인할 구간입니다." },
            { max: 0, score: 1, status: "safe", label: "약한 축소", range: "-1.5% 초과 ~ 0.0% 이하", meaning: "거의 변화가 없거나 조금 줄어든 구간입니다." },
            { max: null, score: 0, status: "verylow", label: "유동성 확대", range: "0.0% 초과", meaning: "순유동성이 늘어나 시장 자금 여건이 완화되는 구간입니다. 지표 수준만 보면 위험이 낮습니다." }
        ]
    },
    {
        name: "10Y 실질금리 20일 변화",
        id: "DFII10_CHG20",
        description: "미국 10년물 물가연동국채(TIPS) 실질금리의 20관측치 변화폭",
        unit: "%p",
        decimals: 2,
        group: "financial",
        weight: 20,
        frequency: "일간",
        staleAfterDays: 3,
        source: "FRED 파생",
        noMomentum: true,
        sourceMeaning: "10년물 실질금리가 20관측치 전보다 얼마나 급등했는지 측정합니다. 고금리 수준 자체가 아니라 실질금리가 갑자기 튀어 오르는 유동성 발작 속도를 포착합니다. 위기 때 안전자산 수요로 급락했다가 되돌아오는 모습도 보이므로, 급등 방향을 위험 신호로 봅니다.",
        bands: [
            { min: 0.6, score: 5, status: "extreme", label: "극단 급등", range: "+0.60%p 이상", meaning: "실질금리가 한 달 만에 0.6%p 넘게 튀어 올라 20년 이력 상위 1% 수준의 유동성 발작 구간입니다." },
            { min: 0.37, score: 4, status: "danger", label: "가파른 급등", range: "+0.37%p 이상 ~ +0.60%p 미만", meaning: "실질 자금 비용이 빠르게 뛰어 주식 밸류에이션을 누르는 구간입니다." },
            { min: 0.27, score: 3, status: "warning", label: "경계", range: "+0.27%p 이상 ~ +0.37%p 미만", meaning: "실질금리 상승 속도가 이력 상위 10%에 들어와 유동성이 조여드는지 확인할 구간입니다." },
            { min: 0.15, score: 2, status: "caution", label: "주의", range: "+0.15%p 이상 ~ +0.27%p 미만", meaning: "평상시보다 실질금리가 빨리 오르는 구간입니다." },
            { min: 0, score: 1, status: "safe", label: "보합", range: "0.00%p 이상 ~ +0.15%p 미만", meaning: "실질금리가 한 달 전과 비슷하거나 조금 오른 구간입니다." },
            { min: null, score: 0, status: "verylow", label: "완화", range: "0.00%p 미만", meaning: "실질금리가 내려 금융여건이 완화되는 구간입니다. 급락은 위기 때 안전자산 수요를 반영할 수도 있습니다." }
        ]
    },
    {
        name: "10Y - 2Y",
        id: "T10Y2Y",
        description: "미국 10년물 - 2년물 국채금리 차이",
        unit: "%p",
        decimals: 2,
        group: "recession",
        weight: 30,
        frequency: "일간",
        staleAfterDays: 3,
        inverse: true,
        sourceMeaning: "장기 국채금리에서 단기 국채금리를 뺀 값입니다. 역전은 경기침체 위험의 역사적 신호였지만, 단독으로 시점이나 침체를 확정할 수 없습니다. 역전 해소 과정도 함께 관찰해야 합니다.",
        bands: [
            { max: -1, score: 5, status: "extreme", label: "깊은 역전", range: "-1.00%p 이하", meaning: "금리차가 크게 역전된 상태입니다. 침체 시점은 이 지표만으로 판단할 수 없습니다." },
            { max: -0.5, score: 4, status: "danger", label: "강한 역전", range: "-1.00%p 초과 ~ -0.50%p 이하", meaning: "수익률곡선 역전이 뚜렷한 구간입니다." },
            { max: 0, score: 3, status: "warning", label: "역전", range: "-0.50%p 초과 ~ 0.00%p 미만", meaning: "단기금리가 장기금리보다 높은 역전 구간입니다." },
            { max: 0.25, score: 2, status: "caution", label: "역전 해소·평탄", range: "0.00%p 이상 ~ 0.25%p 미만", meaning: "금리차가 양수로 돌아섰거나 0 부근입니다. 역전 해소가 항상 경기 개선을 뜻하지는 않습니다." },
            { max: 0.75, score: 1, status: "safe", label: "완만한 정상화", range: "0.25%p 이상 ~ 0.75%p 미만", meaning: "장단기 금리차가 양수인 구간입니다. 변화 속도와 경기 데이터를 함께 봐야 합니다." },
            { max: null, score: 0, status: "verylow", label: "양의 금리차", range: "0.75%p 이상", meaning: "금리차가 비교적 큰 양수입니다. 이것만으로 경기 위험이 없다고 단정할 수 없습니다." }
        ]
    },
    {
        name: "10Y - 3M",
        id: "T10Y3M",
        description: "미국 10년물 - 3개월물 국채금리 차이",
        unit: "%p",
        decimals: 2,
        group: "recession",
        weight: 30,
        frequency: "일간",
        staleAfterDays: 3,
        inverse: true,
        sourceMeaning: "뉴욕 연준의 경기침체 확률 모형에 쓰이는 장단기 금리차입니다. 2년물보다 단기인 3개월물과 비교하므로 역전과 해소가 조금 더 빠르게 나타나는 경우가 있습니다.",
        bands: [
            { max: -1, score: 5, status: "extreme", label: "깊은 역전", range: "-1.00%p 이하", meaning: "3개월물이 10년물보다 크게 높은 역전 상태입니다." },
            { max: -0.5, score: 4, status: "danger", label: "강한 역전", range: "-1.00%p 초과 ~ -0.50%p 이하", meaning: "단기금리 급등으로 금리차 역전이 뚜렷한 구간입니다." },
            { max: 0, score: 3, status: "warning", label: "역전", range: "-0.50%p 초과 ~ 0.00%p 미만", meaning: "금리차가 역전된 구간입니다." },
            { max: 0.25, score: 2, status: "caution", label: "역전 해소·평탄", range: "0.00%p 이상 ~ 0.25%p 미만", meaning: "0 부근이거나 막 양수로 돌아선 구간입니다." },
            { max: 1.0, score: 1, status: "safe", label: "완만한 정상화", range: "0.25%p 이상 ~ 1.00%p 미만", meaning: "금리차가 양수인 구간입니다." },
            { max: null, score: 0, status: "verylow", label: "양의 금리차", range: "1.00%p 이상", meaning: "금리차가 비교적 큰 양수입니다. 단독으로 경기 위험이 없다고 단정할 수 없습니다." }
        ]
    },
    {
        name: "Sahm Rule",
        id: "SAHMREALTIME",
        description: "실업률 상승 기반 경기침체 지표",
        unit: "%p",
        decimals: 2,
        group: "recession",
        weight: 40,
        frequency: "월간",
        staleAfterDays: 45,
        sourceMeaning: "실업률 3개월 평균이 직전 12개월 최저치보다 얼마나 높아졌는지 측정합니다. 0.50%포인트 이상은 공식 Sahm Rule 경기침체 신호 기준입니다.",
        bands: [
            { min: 0.5, score: 5, status: "extreme", label: "공식 신호 기준 도달", range: "0.50%p 이상", meaning: "Sahm Rule의 대표적인 경기침체 신호 기준에 도달했습니다. 공식 NBER 판정과 동일한 것은 아닙니다." },
            { min: 0.4, score: 4, status: "danger", label: "매우 근접", range: "0.40%p 이상 ~ 0.50%p 미만", meaning: "대표 기준에 근접했으므로 고용지표의 후속 발표를 면밀히 확인해야 합니다." },
            { min: 0.3, score: 3, status: "warning", label: "상승 경계", range: "0.30%p 이상 ~ 0.40%p 미만", meaning: "실업률 상승 신호가 뚜렷해지는 구간입니다." },
            { min: 0.2, score: 2, status: "caution", label: "주의", range: "0.20%p 이상 ~ 0.30%p 미만", meaning: "고용시장 둔화 여부를 다른 노동시장 지표와 함께 확인할 구간입니다." },
            { min: 0.1, score: 1, status: "safe", label: "초기 상승", range: "0.10%p 이상 ~ 0.20%p 미만", meaning: "상승 초기 신호일 수 있으나 단독 해석은 피해야 합니다." },
            { min: null, score: 0, status: "verylow", label: "낮음", range: "0.10%p 미만", meaning: "현재 값은 대표적인 0.50%p 기준보다 낮습니다. 음수 값도 가능하며 그 자체로 오류는 아닙니다." }
        ]
    }
];

const GROUP_CONFIG = {
    credit: { label: "신용 위험", weight: 38 },
    market: { label: "시장 스트레스", weight: 37 },
    financial: { label: "금융여건", weight: 15 },
    recession: { label: "경기침체 신호", weight: 10 }
};

/*
   위험지수 구성
   - 수준(level): 절대 임계 구간(bands) 점수
   - 상대수준(percentile): 5~20년 이력에서의 백분위
   - 속도(momentum): 5·20관측치 변화량을 이력 표준편차로 나눈 z값
*/
const RISK_MODEL = {
    levelWeight: 0.55,
    percentileWeight: 0.45,
    percentileLow: 0.60,
    percentileHigh: 0.95,
    momentumWeight: 0.18,
    momentumCap: 2.5,
    momentumSteps: [
        { step: 5, weight: 0.50 },
        { step: 20, weight: 0.35 }
    ]
};

const PERIODS = [
    { key: "1M", label: "1개월", days: 31 },
    { key: "3M", label: "3개월", days: 92 },
    { key: "6M", label: "6개월", days: 183 },
    { key: "1Y", label: "1년", days: 365 },
    { key: "3Y", label: "3년", days: 1095 },
    { key: "5Y", label: "5년", days: 1825 },
    { key: "10Y", label: "10년", days: 3650 },
    { key: "ALL", label: "전체", days: Infinity }
];

let marketData = null;
let currentPage = "dashboard";
let selectedPeriods = {};

window.marketDataUpdatedAt = null;


/* =========================
   기본 함수
========================= */

function getIndicator(id) {
    return INDICATORS.find(item => item.id === id);
}


function getObservations(id) {

    if (
        !marketData ||
        !marketData.data ||
        !marketData.data[id]
    ) {
        return [];
    }

    return marketData.data[id].observations || [];
}


function formatValue(value, indicator) {

    if (
        value === null ||
        value === undefined ||
        Number.isNaN(value)
    ) {
        return "—";
    }

    return Number(value).toFixed(
        indicator.decimals
    ) + indicator.unit;
}


function formatDate(dateString) {

    if (!dateString) {
        return "—";
    }

    return dateString.replaceAll("-", ".");
}


function getLatestObservation(id, offset = 0) {

    const observations =
        getObservations(id);

    if (!observations.length) {
        return null;
    }

    return observations[offset] || null;
}


/* =========================
   위험도
========================= */

function getRiskBand(value, indicator) {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) {
        return null;
    }

    const numericValue = Number(value);

    if (indicator.inverse) {
        return indicator.bands.find(band =>
            band.max === null || numericValue <= band.max
        ) || indicator.bands[indicator.bands.length - 1];
    }

    return indicator.bands.find(band =>
        band.min === null || numericValue >= band.min
    ) || indicator.bands[indicator.bands.length - 1];
}


function getStatus(value, indicator) {
    const band = getRiskBand(value, indicator);
    return band ? band.status : "unknown";
}


function statusText(status) {
    const map = {
        verylow: "매우 낮음",
        safe: "낮음·보통",
        caution: "주의",
        warning: "경계",
        danger: "고위험",
        extreme: "극단 위험",
        unknown: "데이터 없음"
    };
    return map[status] || "데이터 없음";
}


// 지표별 표시 점수는 절대 임계 구간(0~5점)만 사용한다.
// 상대 백분위와 변화 속도는 전체 위험지수 계산에 반영한다(아래 getIndicatorContribution).
function getIndicatorRiskScore(indicator, value) {
    const band = getRiskBand(value, indicator);
    return band ? band.score : null;
}


function getTrendMetrics(indicator) {
    const observations = getObservations(indicator.id);
    if (!observations.length) {
        return { direction: "자료 부족", delta: null, persistentCount: 0, latestScore: null, oldScore: null };
    }

    const latestValue = Number(observations[0].value);
    const latestBand = getRiskBand(latestValue, indicator);
    const latestScore = latestBand ? latestBand.score : null;
    const oldIndex = Math.min(5, observations.length - 1);
    const oldValue = Number(observations[oldIndex].value);
    const oldBand = getRiskBand(oldValue, indicator);
    const oldScore = oldBand ? oldBand.score : null;
    const delta = latestScore !== null && oldScore !== null ? latestScore - oldScore : null;

    let persistentCount = 0;
    for (const observation of observations) {
        const value = Number(observation.value);
        if (!Number.isFinite(value)) break;
        const band = getRiskBand(value, indicator);
        if (!band || band.score < 3) break;
        persistentCount++;
    }

    let direction = "대체로 보합";
    if (delta !== null && delta >= 2) direction = "위험 빠르게 악화";
    else if (delta === 1) direction = "위험 악화";
    else if (delta <= -2) direction = "위험 빠르게 완화";
    else if (delta === -1) direction = "위험 완화";

    return { direction, delta, persistentCount, latestScore, oldScore };
}


function getPersistenceLabel(indicator, count) {
    if (!count) return "최근 관측치에서 3/5 이상 위험 지속 없음";
    if (indicator.frequency === "일간") return `${count}개 관측일 연속`;
    if (indicator.frequency === "주간") return `${count}개 관측주 연속`;
    return `${count}개 관측월 연속`;
}


function getCalibration(id) {
    // 과거 위험지수를 다시 계산하는 동안에는 그 시점까지의 관측치로 만든 보정값을 먼저 쓴다(미래 정보 차단).
    if (riskHistoryCalibration && Object.prototype.hasOwnProperty.call(riskHistoryCalibration, id)) {
        return validCalibration(riskHistoryCalibration[id]);
    }
    if (!marketData || !marketData.data || !marketData.data[id]) return null;
    return validCalibration(marketData.data[id].calibration);
}


function validCalibration(calibration) {
    if (!calibration || !Array.isArray(calibration.quantiles) || calibration.quantiles.length < 2) {
        return null;
    }
    return calibration;
}


function clamp01(value) {
    return Math.max(0, Math.min(1, value));
}


// 보정용 분위값(quantiles)으로 현재 값의 위치를 0~1 백분위로 환산한다.
function percentileOf(calibration, value) {
    const points = calibration.quantiles;
    if (!Number.isFinite(value) || !points || points.length < 2) return null;
    if (value <= points[0][1]) return 0.005;
    if (value >= points[points.length - 1][1]) return 0.995;

    for (let index = 1; index < points.length; index++) {
        if (value <= points[index][1]) {
            const [lowP, lowV] = points[index - 1];
            const [highP, highV] = points[index];
            const span = highV - lowV;
            const ratio = span === 0 ? 0.5 : (value - lowV) / span;
            return lowP + (highP - lowP) * ratio;
        }
    }

    return 0.995;
}


// 위험 방향 백분위. inverse 지표는 백분위를 뒤집는다.
function riskPercentile(indicator, value) {
    const calibration = getCalibration(indicator.id);
    if (!calibration) return null;
    const raw = percentileOf(calibration, Number(value));
    if (raw === null) return null;
    return indicator.inverse ? 1 - raw : raw;
}


function normalizePercentile(percentile) {
    const span = RISK_MODEL.percentileHigh - RISK_MODEL.percentileLow;
    if (!span) return 0;
    return clamp01((percentile - RISK_MODEL.percentileLow) / span);
}


// 5·20관측치 변화가 이력 표준편차 대비 얼마나 큰지(z). 위험 방향이 양수.
function momentumZ(indicator, offset = 0) {
    // 이미 "변화량"인 지표는 속도를 다시 계산하지 않는다(이중 계산 방지).
    if (indicator.noMomentum) return 0;

    const observations = getObservations(indicator.id);
    const calibration = getCalibration(indicator.id);
    const latest = observations[offset];
    if (!latest) return 0;

    const latestValue = Number(latest.value);
    if (!Number.isFinite(latestValue)) return 0;

    const direction = indicator.inverse ? -1 : 1;
    const changes = (calibration && calibration.change) || {};
    let weighted = 0;
    let weightUsed = 0;

    for (const { step, weight } of RISK_MODEL.momentumSteps) {
        const previous = observations[offset + step];
        if (!previous) continue;
        const previousValue = Number(previous.value);
        if (!Number.isFinite(previousValue)) continue;
        const stats = changes[String(step)];
        const deviation = Number(stats && stats.std);
        if (!Number.isFinite(deviation) || deviation <= 0) continue;
        weighted += weight * ((direction * (latestValue - previousValue)) / deviation);
        weightUsed += weight;
    }

    if (!weightUsed) return 0;
    const z = weighted / weightUsed;
    return Math.max(-RISK_MODEL.momentumCap, Math.min(RISK_MODEL.momentumCap, z));
}


// 지표 하나의 위험 기여도(0~1) = 수준 55% + 상대 백분위 45%.
function getIndicatorContribution(indicator, offset = 0) {
    const observations = getObservations(indicator.id);
    const observation = observations[offset];
    if (!observation) return null;

    const value = Number(observation.value);
    if (!Number.isFinite(value)) return null;

    const band = getRiskBand(value, indicator);
    const level = band ? band.score / 5 : null;
    const percentile = riskPercentile(indicator, value);
    const relative = percentile === null ? null : normalizePercentile(percentile);

    let contribution;
    if (level !== null && relative !== null) {
        contribution = RISK_MODEL.levelWeight * level + RISK_MODEL.percentileWeight * relative;
    } else if (level !== null) {
        contribution = level;
    } else if (relative !== null) {
        contribution = relative;
    } else {
        return null;
    }

    return {
        indicator,
        observation,
        latest: observation,
        value,
        band,
        score: band ? band.score : null,
        level,
        percentile,
        contribution: clamp01(contribution),
        momentum: momentumZ(indicator, offset)
    };
}


function applyMomentum(base, momentum) {
    const value = 100 * base * (1 + RISK_MODEL.momentumWeight * momentum);
    return Math.round(Math.max(0, Math.min(100, value)));
}


function blendItems(items) {
    let weightSum = 0;
    let contributionSum = 0;
    let momentumSum = 0;

    for (const item of items) {
        const weight = Number(item.indicator.weight) || 1;
        weightSum += weight;
        contributionSum += weight * item.contribution;
        momentumSum += weight * item.momentum;
    }

    if (!weightSum) return { base: 0, momentum: 0, score: 0 };

    const base = contributionSum / weightSum;
    const momentum = momentumSum / weightSum;
    return { base, momentum, score: applyMomentum(base, momentum) };
}


function buildRiskState(offsetFor) {
    const items = [];

    for (const indicator of INDICATORS) {
        const offset = offsetFor ? offsetFor(indicator) : 0;
        if (offset === null || offset === undefined) continue;
        const item = getIndicatorContribution(indicator, offset);
        if (item) items.push(item);
    }

    if (!items.length) {
        return { score: null, base: null, momentum: 0, availableCount: 0, groups: {}, details: [] };
    }

    const groups = {};
    for (const [key, config] of Object.entries(GROUP_CONFIG)) {
        const groupItems = items.filter(item => item.indicator.group === key);
        if (!groupItems.length) {
            groups[key] = { ...config, base: null, momentum: 0, score: null, availableCount: 0 };
            continue;
        }
        const blended = blendItems(groupItems);
        groups[key] = {
            ...config,
            base: blended.base,
            momentum: blended.momentum,
            score: blended.score,
            availableCount: groupItems.length
        };
    }

    let weightSum = 0;
    let baseSum = 0;
    let momentumSum = 0;
    for (const [key, config] of Object.entries(GROUP_CONFIG)) {
        const group = groups[key];
        if (!group || group.score === null) continue;
        weightSum += config.weight;
        baseSum += config.weight * group.base;
        momentumSum += config.weight * group.momentum;
    }

    if (!weightSum) {
        return { score: null, base: null, momentum: 0, availableCount: items.length, groups, details: items };
    }

    const base = baseSum / weightSum;
    const momentum = momentumSum / weightSum;

    return {
        score: applyMomentum(base, momentum),
        base,
        momentum,
        availableCount: items.length,
        groups,
        details: items
    };
}


function calculateRiskDetails(offsetFor) {
    return buildRiskState(offsetFor);
}


function calculateRisk() {
    return calculateRiskDetails().score;
}


function overallStatus(score) {
    if (score === null || score === undefined) return "unknown";
    if (score >= 75) return "extreme";
    if (score >= 62) return "danger";
    if (score >= 48) return "warning";
    if (score >= 34) return "caution";
    if (score >= 20) return "safe";
    return "verylow";
}


function overallStatusText(status) {
    const map = {
        verylow: "매우 낮음",
        safe: "낮음",
        caution: "주의",
        warning: "경계",
        danger: "고위험",
        extreme: "극단 위험",
        unknown: "판단 보류"
    };
    return map[status] || "판단 보류";
}


const OVERALL_RISK_BANDS = [
    { min: 0, max: 9, label: "극안정", meaning: "지표 전반이 역사적 저점, 과도한 안도감만 유의" },
    { min: 10, max: 19, label: "매우 낮음", meaning: "신용·경기 모두 평온한 확장 구간" },
    { min: 20, max: 29, label: "낮음", meaning: "일상적인 시장 변동 범위" },
    { min: 30, max: 39, label: "관심", meaning: "일부 선행 지표가 평균 위로 고개를 드는 구간" },
    { min: 40, max: 49, label: "주의", meaning: "단기 변동성·금리·은행주 약세 등 경계 신호 누적" },
    { min: 50, max: 59, label: "경계", meaning: "스트레스가 뚜렷해 공격적 추격 매수 자제, 현금·방어 비중 점검" },
    { min: 60, max: 69, label: "고위험", meaning: "본격적인 위험 회피·신용 경색 진행 (62점 이상 긴급 경보)" },
    { min: 70, max: 79, label: "심각", meaning: "대형 조정·약세장 전환 위험이 큰 구간" },
    { min: 80, max: 89, label: "위기", meaning: "유동성·신용 충격이 시장 전반으로 번지는 구간" },
    { min: 90, max: 100, label: "극단 공황", meaning: "2008년·2020년 쇼크급 시스템 위기 구간" }
];


function getOverallRiskBand(score) {
    if (score === null || score === undefined) return null;
    return OVERALL_RISK_BANDS.find(band => score >= band.min && score <= band.max) || null;
}


function getObservationAgeDays(dateString) {
    if (!dateString) return null;
    const observed = new Date(`${dateString}T00:00:00Z`);
    if (Number.isNaN(observed.getTime())) return null;
    const now = new Date();
    const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    return Math.max(0, Math.floor((todayUtc - observed.getTime()) / 86400000));
}


function getFreshness(indicator, dateString) {
    const age = getObservationAgeDays(dateString);
    if (age === null) return { age: null, status: "unknown", label: "날짜 확인 불가" };
    if (age > indicator.staleAfterDays) {
        return { age, status: "stale", label: `관측 후 ${age}일 · 지연 확인` };
    }
    return { age, status: "fresh", label: `관측 후 ${age}일` };
}


function formatGroupScore(score) {
    return score === null || score === undefined ? "—" : `${score}`;
}


/* =========================
   변화량
========================= */

function getChange(id, observationCount) {

    const observations =
        getObservations(id);

    if (
        observations.length <=
        observationCount
    ) {
        return null;
    }

    const latest =
        Number(observations[0].value);

    const previous =
        Number(
            observations[observationCount].value
        );

    if (
        Number.isNaN(latest) ||
        Number.isNaN(previous)
    ) {
        return null;
    }

    return latest - previous;
}


function getChangeClass(change) {

    if (change === null) {
        return "change-neutral";
    }

    if (change > 0) {
        return "change-up";
    }

    if (change < 0) {
        return "change-down";
    }

    return "change-neutral";
}


function formatChange(change, indicator) {

    if (change === null) {
        return "—";
    }

    const sign =
        change > 0 ? "+" : "";

    return sign +
        change.toFixed(
            indicator.decimals
        ) +
        indicator.unit;
}


/* =========================
   데이터 기간 필터
========================= */

function filterByPeriod(
    observations,
    periodKey
) {

    if (!observations.length) {
        return [];
    }

    const period =
        PERIODS.find(
            item =>
                item.key === periodKey
        );

    if (
        !period ||
        period.days === Infinity
    ) {
        return [
            ...observations
        ].reverse();
    }

    const latestDate =
        new Date(
            observations[0].date +
            "T00:00:00"
        );

    const startDate =
        new Date(latestDate);

    startDate.setDate(
        startDate.getDate() -
        period.days
    );

    const filtered =
        observations.filter(
            item => {

                const date =
                    new Date(
                        item.date +
                        "T00:00:00"
                    );

                return date >= startDate;
            }
        );

    return [
        ...filtered
    ].reverse();
}


/* =========================
   그래프 데이터 축소
========================= */

function downsample(
    data,
    maxPoints = 180
) {

    if (data.length <= maxPoints) {
        return data;
    }

    const result = [];

    const step =
        (data.length - 1) /
        (maxPoints - 1);

    for (
        let i = 0;
        i < maxPoints;
        i++
    ) {

        const index =
            Math.round(
                i * step
            );

        result.push(
            data[index]
        );
    }

    return result;
}


/* =========================
   미국 경기침체 (NBER · USREC) 음영 — 표시 전용 · 점수 미반영
========================= */

// data.json 의 recessions(FRED USREC 월간 0/1 → 연속 1 구간 [YYYY-MM, YYYY-MM]) 우선.
// 데이터에 없을 때만 2026-12-30 기준 NBER 공식 구간을 그대로 쓴다.
const RECESSION_FALLBACK = [
    ["1854-12", "1854-12"], ["1857-07", "1858-12"], ["1860-11", "1861-06"],
    ["1865-05", "1867-12"], ["1869-07", "1870-12"], ["1873-11", "1879-03"],
    ["1882-04", "1885-05"], ["1887-04", "1888-04"], ["1890-08", "1891-05"],
    ["1893-02", "1894-06"], ["1896-01", "1897-06"], ["1899-07", "1900-12"],
    ["1902-10", "1904-08"], ["1907-06", "1908-06"], ["1910-02", "1912-01"],
    ["1913-02", "1914-12"], ["1918-09", "1919-03"], ["1920-02", "1921-07"],
    ["1923-06", "1924-07"], ["1926-11", "1927-11"], ["1929-09", "1933-03"],
    ["1937-06", "1938-06"], ["1945-03", "1945-10"], ["1948-12", "1949-10"],
    ["1953-08", "1954-05"], ["1957-09", "1958-04"], ["1960-05", "1961-02"],
    ["1970-01", "1970-11"], ["1973-12", "1975-03"], ["1980-02", "1980-07"],
    ["1981-08", "1982-11"], ["1990-08", "1991-03"], ["2001-04", "2001-11"],
    ["2008-01", "2009-06"], ["2020-03", "2020-04"]
];

function getRecessions() {
    const list = marketData && Array.isArray(marketData.recessions) ? marketData.recessions : null;
    return list && list.length ? list : RECESSION_FALLBACK;
}

function isRecessionDate(dateString) {
    const ym = String(dateString || "").slice(0, 7);
    if (!ym) return false;
    const list = getRecessions();
    for (let index = 0; index < list.length; index++) {
        const band = list[index];
        if (Array.isArray(band) && ym >= band[0] && ym <= band[1]) return true;
    }
    return false;
}

function recessionMonthStartMs(ym) {
    const parts = String(ym || "").split("-");
    if (parts.length < 2) return NaN;
    return Date.UTC(Number(parts[0]), Number(parts[1]) - 1, 1);
}

function recessionMonthNextMs(ym) {
    const parts = String(ym || "").split("-");
    if (parts.length < 2) return NaN;
    return Date.UTC(Number(parts[0]), Number(parts[1]), 1);
}

// 오름차순 날짜(ms) 배열에서 targetMs 의 위치를 관측치 인덱스(소수)로 환산한다.
function dateFractionIndex(datesMs, targetMs) {
    const count = datesMs.length;
    if (!count) return null;
    if (targetMs <= datesMs[0]) return 0;
    if (targetMs >= datesMs[count - 1]) return count - 1;

    let low = 0;
    let high = count - 1;
    while (high - low > 1) {
        const mid = (low + high) >> 1;
        if (datesMs[mid] <= targetMs) low = mid;
        else high = mid;
    }
    const span = datesMs[high] - datesMs[low] || 1;
    return low + (targetMs - datesMs[low]) / span;
}

// 관측치 날짜 범위와 겹치는 경기침체 구간만 [x1, x2] 좌표 띠로 만든다.
// xAt(소수 인덱스) → 좌표, 최소 폭보다 좁으면 가운데를 유지하고 minWidth 로 넓힌다.
function recessionBands(datesMs, xAt, minWidth, bounds) {
    const out = [];
    const count = datesMs.length;
    if (count < 2) return out;

    const firstMs = datesMs[0];
    const lastMs = datesMs[count - 1];
    const list = getRecessions();

    for (let index = 0; index < list.length; index++) {
        const band = list[index];
        if (!Array.isArray(band) || band.length < 2) continue;
        const startMs = recessionMonthStartMs(band[0]);
        const endMs = recessionMonthNextMs(band[1]);
        if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) continue;
        if (endMs <= firstMs || startMs >= lastMs) continue;

        const fromFrac = dateFractionIndex(datesMs, Math.max(startMs, firstMs));
        const toFrac = dateFractionIndex(datesMs, Math.min(endMs, lastMs));
        if (fromFrac === null || toFrac === null) continue;

        let x1 = xAt(fromFrac);
        let x2 = xAt(toFrac);
        if (x2 < x1) {
            const swap = x1;
            x1 = x2;
            x2 = swap;
        }
        if (x2 - x1 < minWidth) {
            const center = (x1 + x2) / 2;
            x1 = center - minWidth / 2;
            x2 = center + minWidth / 2;
        }
        if (bounds) {
            if (x1 < bounds[0]) x1 = bounds[0];
            if (x2 > bounds[1]) x2 = bounds[1];
        }
        if (x2 <= x1) continue;
        out.push({ x1, x2, start: band[0], end: band[1] });
    }

    return out;
}

function recessionBandRectsHTML(bands, top, height, opacity) {
    return bands.map(band =>
        `<rect class="recession-band" x="${band.x1.toFixed(1)}" y="${top}" width="${(band.x2 - band.x1).toFixed(1)}" height="${height}" fill="#b4c2d6" fill-opacity="${opacity}" pointer-events="none" data-rec="${band.start}~${band.end}"/>`
    ).join("");
}


/* =========================
   그래프
========================= */

function createChart(
    observations,
    indicator,
    chartId
) {

    if (!observations.length) {

        return `
            <div class="chart-empty">
                데이터 없음
            </div>
        `;
    }

    const data =
        downsample(observations);

    const width = 700;
    const baseHeight = 300;

    const paddingLeft = 8;
    const paddingRight = 8;
    const paddingTop = 12;
    const paddingBottom = 12;

    const chartWidth =
        width -
        paddingLeft -
        paddingRight;

    const chartHeight =
        baseHeight -
        paddingTop -
        paddingBottom;

    const values =
        data.map(
            item =>
                Number(item.value)
        );

    let min =
        Math.min(...values);

    let max =
        Math.max(...values);

    if (min === max) {
        min -= 1;
        max += 1;
    }

    const range =
        max - min;

    min -= range * 0.005;
    max += range * 0.005;


    function x(index) {

        if (data.length === 1) {
            return width / 2;
        }

        return (
            paddingLeft +
            index *
            chartWidth /
            (data.length - 1)
        );
    }


    function y(value) {

        return (
            paddingTop +
            (max - value) *
            chartHeight /
            (max - min)
        );
    }


    const points =
        data
            .map(
                (item, index) =>
                    `${x(index)},${y(
                        Number(item.value)
                    )}`
            )
            .join(" ");


    const last =
        data[data.length - 1];

    const lastX =
        x(data.length - 1);

    const lastY =
        y(
            Number(last.value)
        );


    // 경기침체 음영 (배경 레이어 — 선·축선보다 먼저 그려 데이터 아래에 깔린다)
    const datesMs =
        data.map(
            item =>
                Date.parse(
                    `${item.date}T00:00:00Z`
                )
        );

    function xFraction(fraction) {
        if (data.length === 1) {
            return width / 2;
        }
        return (
            paddingLeft +
            fraction *
            chartWidth /
            (data.length - 1)
        );
    }

    const recessionBandsHTML =
        recessionBandRectsHTML(
            recessionBands(
                datesMs,
                xFraction,
                2,
                [paddingLeft, width - paddingRight]
            ),
            paddingTop,
            chartHeight,
            0.32
        );


    return `
        <div
            class="chart-wrapper"
            data-chart-id="${chartId}"
        >

            <svg
                class="chart chart-touch-area"
                id="${chartId}"
                viewBox="0 0 ${width} ${baseHeight}"
                preserveAspectRatio="none"
                data-chart-height="${baseHeight}"
            >

                <g class="chart-content">

                    ${recessionBandsHTML}

                    <line
                        x1="${paddingLeft}"
                        y1="${paddingTop}"
                        x2="${width - paddingRight}"
                        y2="${paddingTop}"
                        stroke="#263b59"
                        stroke-width="1"
                    />

                    <line
                        x1="${paddingLeft}"
                        y1="${baseHeight - paddingBottom}"
                        x2="${width - paddingRight}"
                        y2="${baseHeight - paddingBottom}"
                        stroke="#263b59"
                        stroke-width="1"
                    />

                    <polyline
                        points="${points}"
                        fill="none"
                        stroke="#45a9ff"
                        stroke-width="1.25"
                        vector-effect="non-scaling-stroke"
                        stroke-linejoin="round"
                        stroke-linecap="round"
                    />

                    <circle
                        cx="${lastX}"
                        cy="${lastY}"
                        r="3.5"
                        fill="#ffffff"
                        stroke="#45a9ff"
                        stroke-width="2"
                    />

                    <text
                        x="${paddingLeft}"
                        y="${baseHeight - 4}"
                        fill="#7187a5"
                        font-size="8"
                        font-family="Arial, sans-serif"
                    >
                        ${formatDate(
                            data[0].date
                        )}
                    </text>

                    <text
                        x="${width - paddingRight}"
                        y="${baseHeight - 4}"
                        text-anchor="end"
                        fill="#7187a5"
                        font-size="8"
                        font-family="Arial, sans-serif"
                    >
                        ${formatDate(
                            data[data.length - 1].date
                        )}
                    </text>

                    <rect
                        class="chart-interaction-area"
                        x="0"
                        y="0"
                        width="${width}"
                        height="${baseHeight}"
                        fill="transparent"
                    />

                    <g
                        class="chart-touch-label-bg"
                        id="${chartId}-label"
                        visibility="hidden"
                    >

                        <rect
                            id="${chartId}-label-bg"
                            x="0"
                            y="0"
                            width="190"
                            height="40"
                            rx="7"
                            fill="#07101f"
                            fill-opacity="0.97"
                            stroke="#3a9aff"
                            stroke-width="1"
                        />

                        <text
                            class="chart-touch-date"
                            id="${chartId}-date"
                            x="95"
                            y="15"
                            text-anchor="middle"
                            fill="#dcecff"
                            font-family="Arial, sans-serif"
                            font-size="13"
                            font-weight="700"
                            textLength="135"
                            lengthAdjust="spacingAndGlyphs"
                        >
                            ${formatDate(
                                last.date
                            )}
                        </text>

                        <text
                            class="chart-touch-value"
                            id="${chartId}-value"
                            x="95"
                            y="33"
                            text-anchor="middle"
                            fill="#ffffff"
                            font-family="Arial, sans-serif"
                            font-size="16"
                            font-weight="800"
                            textLength="72"
                            lengthAdjust="spacingAndGlyphs"
                        >
                            ${formatValue(
                                last.value,
                                indicator
                            )}
                        </text>

                    </g>

                    <line
                        class="chart-touch-line"
                        id="${chartId}-line"
                        x1="${lastX}"
                        y1="${paddingTop}"
                        x2="${lastX}"
                        y2="${baseHeight - paddingBottom}"
                        stroke="#8ecbff"
                        stroke-width="1"
                        stroke-dasharray="4 4"
                        visibility="hidden"
                    />

                    <circle
                        class="chart-touch-point"
                        id="${chartId}-point"
                        cx="${lastX}"
                        cy="${lastY}"
                        r="6"
                        fill="#ffffff"
                        stroke="#45a9ff"
                        stroke-width="2.5"
                        visibility="hidden"
                    />

                </g>

            </svg>

        </div>
    `;
}


/* =========================
   그래프 터치
========================= */

function setupChartTouchEvents(
    chartId,
    data,
    indicator
) {

    const svg =
        document.getElementById(
            chartId
        );

    if (
        !svg ||
        !data.length
    ) {
        return;
    }

    const label =
        document.getElementById(
            `${chartId}-label`
        );

    const labelBg =
        document.getElementById(
            `${chartId}-label-bg`
        );

    const line =
        document.getElementById(
            `${chartId}-line`
        );

    const point =
        document.getElementById(
            `${chartId}-point`
        );

    const dateText =
        document.getElementById(
            `${chartId}-date`
        );

    const valueText =
        document.getElementById(
            `${chartId}-value`
        );

    const width = 700;
    const height = 300;

    const paddingLeft = 8;
    const paddingRight = 8;
    const paddingTop = 12;
    const paddingBottom = 12;

    const chartWidth =
        width -
        paddingLeft -
        paddingRight;

    const chartHeight =
        height -
        paddingTop -
        paddingBottom;

    const values =
        data.map(
            item =>
                Number(item.value)
        );

    let min =
        Math.min(...values);

    let max =
        Math.max(...values);

    if (min === max) {
        min -= 1;
        max += 1;
    }

    const range =
        max - min;

    min -= range * 0.005;
    max += range * 0.005;


    function y(value) {

        return (
            paddingTop +
            (max - value) *
            chartHeight /
            (max - min)
        );
    }


    function getClientX(event) {

        if (
            event.touches &&
            event.touches.length
        ) {
            return event.touches[0].clientX;
        }

        if (
            event.changedTouches &&
            event.changedTouches.length
        ) {
            return event.changedTouches[0].clientX;
        }

        if (
            event.clientX !== undefined
        ) {
            return event.clientX;
        }

        return null;
    }


    function showTouch(clientX) {

        if (
            clientX === null ||
            clientX === undefined
        ) {
            return;
        }

        const rect =
            svg.getBoundingClientRect();

        if (
            !rect.width ||
            !rect.height
        ) {
            return;
        }

        let relativeX =
            clientX -
            rect.left;

        relativeX =
            Math.max(
                0,
                Math.min(
                    rect.width,
                    relativeX
                )
            );

        const svgX =
            relativeX /
            rect.width *
            width;

        let index;

        if (data.length === 1) {

            index = 0;

        } else {

            index =
                Math.round(
                    (svgX -
                        paddingLeft) /
                    chartWidth *
                    (data.length - 1)
                );

            index =
                Math.max(
                    0,
                    Math.min(
                        data.length - 1,
                        index
                    )
                );
        }

        const item =
            data[index];

        if (!item) {
            return;
        }

        const pointX =
            data.length === 1
                ? width / 2
                : paddingLeft +
                  index *
                  chartWidth /
                  (data.length - 1);

        const pointY =
            y(
                Number(
                    item.value
                )
            );


        const dateString =
            formatDate(
                item.date
            );

        const inRecession =
            isRecessionDate(
                item.date
            );

        const valueString =
            formatValue(
                item.value,
                indicator
            );


        dateText.textContent =
            inRecession
                ? `${dateString} (경기침체)`
                : dateString;

        valueText.textContent =
            valueString;

        dateText.setAttribute(
            "textLength",
            inRecession ? "190" : "135"
        );

        dateText.setAttribute(
            "lengthAdjust",
            "spacingAndGlyphs"
        );

        valueText.setAttribute(
            "textLength",
            "72"
        );

        valueText.setAttribute(
            "lengthAdjust",
            "spacingAndGlyphs"
        );


        line.setAttribute(
            "x1",
            pointX
        );

        line.setAttribute(
            "x2",
            pointX
        );

        line.setAttribute(
            "y1",
            paddingTop
        );

        line.setAttribute(
            "y2",
            height - paddingBottom
        );

        line.setAttribute(
            "visibility",
            "visible"
        );


        point.setAttribute(
            "cx",
            pointX
        );

        point.setAttribute(
            "cy",
            pointY
        );

        point.setAttribute(
            "visibility",
            "visible"
        );


        const labelWidth = inRecession ? 220 : 190;
        const labelHeight = 40;

        labelBg.setAttribute(
            "width",
            labelWidth
        );

        labelBg.setAttribute(
            "height",
            labelHeight
        );

        dateText.setAttribute(
            "x",
            labelWidth / 2
        );

        valueText.setAttribute(
            "x",
            labelWidth / 2
        );


        let labelX =
            pointX -
            labelWidth / 2;

        if (labelX < 4) {
            labelX = 4;
        }

        if (
            labelX +
                labelWidth >
            width - 4
        ) {
            labelX =
                width -
                labelWidth -
                4;
        }


        let labelY = 5;

        if (
            pointY <
            height * 0.30
        ) {

            labelY =
                height -
                labelHeight -
                5;
        }


        label.setAttribute(
            "transform",
            `translate(${labelX},${labelY})`
        );

        label.setAttribute(
            "visibility",
            "visible"
        );
    }


    svg.addEventListener(
        "pointerdown",
        event => {

            event.preventDefault();

            try {
                svg.setPointerCapture(
                    event.pointerId
                );
            } catch (error) {}

            showTouch(
                event.clientX
            );
        }
    );


    svg.addEventListener(
        "pointermove",
        event => {

            showTouch(
                event.clientX
            );
        }
    );


    svg.addEventListener(
        "pointerup",
        event => {

            try {

                if (
                    svg.hasPointerCapture(
                        event.pointerId
                    )
                ) {
                    svg.releasePointerCapture(
                        event.pointerId
                    );
                }

            } catch (error) {}
        }
    );


    svg.addEventListener(
        "touchstart",
        event => {

            event.preventDefault();

            showTouch(
                getClientX(event)
            );
        },
        {
            passive: false
        }
    );


    svg.addEventListener(
        "touchmove",
        event => {

            event.preventDefault();

            showTouch(
                getClientX(event)
            );
        },
        {
            passive: false
        }
    );


    svg.addEventListener(
        "click",
        event => {

            showTouch(
                event.clientX
            );
        }
    );
}


/* =========================
   상단 메뉴
========================= */

function createTopMenu() {

    return `
        <div class="top-menu-row">

            <div class="top-menu">

                <button
                    class="top-menu-button ${
                        currentPage === "dashboard"
                            ? "active"
                            : ""
                    }"
                    data-page="dashboard"
                >
                    대시보드
                </button>

                <button
                    class="top-menu-button ${
                        currentPage === "risk"
                            ? "active"
                            : ""
                    }"
                    data-page="risk"
                >
                    위험도
                </button>

                <button
                    class="top-menu-button ${
                        currentPage === "trend"
                            ? "active"
                            : ""
                    }"
                    data-page="trend"
                >
                    추세
                </button>

            </div>

        </div>
    `;
}


function formatUpdateTime() {

    if (
        !window.marketDataUpdatedAt
    ) {
        return "—";
    }

    const date =
        new Date(
            window.marketDataUpdatedAt
        );

    if (
        Number.isNaN(
            date.getTime()
        )
    ) {
        return "—";
    }

    return date.toLocaleString(
        "ko-KR",
        {
            timeZone: "Asia/Seoul",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        }
    );
}


function setupTopMenu() {

    document
        .querySelectorAll(
            ".top-menu-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        currentPage =
                            button.dataset.page;

                        render();
                    }
                );
            }
        );
}


/* =========================
   위험도 점수
========================= */

function createRiskScoreHTML() {
    const details = calculateRiskDetails();
    const score = details.score;
    const percentage = score === null ? 0 : score;
    const status = overallStatus(score);

    return `
        <div class="overall-right">
            <div class="risk-score-box">
                <div class="risk-score-label">위험지수</div>
                <div class="risk-score-number">
                    ${score === null ? "—" : score}
                    <span>/ 100</span>
                </div>
                <div class="risk-score-bar">
                    <div class="risk-score-fill ${status}" style="width:${percentage}%"></div>
                </div>
                <div class="risk-score-foot">
                    ${details.availableCount}/${INDICATORS.length}개 지표 사용
                </div>
            </div>
            <div class="top-update">데이터 갱신 ${formatUpdateTime()}</div>
        </div>
    `;
}


function createGroupSummaryHTML() {
    const details = calculateRiskDetails();
    if (!details.groups || !Object.keys(details.groups).length) return "";

    const ordered = [
        ["credit", "신용"],
        ["market", "시장"],
        ["financial", "금융여건"],
        ["recession", "경기침체"]
    ];

    return `
        <div class="group-summary">
            ${ordered.map(([key, label]) => {
                const group = details.groups[key];
                const status = overallStatus(group.score);
                return `
                    <div class="group-score ${status}">
                        <span>${label}</span>
                        <strong>${formatGroupScore(group.score)}<small>/100</small></strong>
                    </div>
                `;
            }).join("")}
        </div>
    `;
}


/* =========================
   전체 위험도
========================= */

function createOverallHTML() {
    const score = calculateRisk();
    const status = overallStatus(score);

    return `
        <section class="overall ${status}">
            <div class="overall-top">
                <div class="overall-left">
                    <div class="overall-label">미국 증시 폭락 위험</div>
                    <div class="overall-value">${overallStatusText(status)}</div>
                    ${createTopMenu()}
                </div>
                ${createRiskScoreHTML()}
            </div>
            ${createGroupSummaryHTML()}
        </section>
    `;
}


/* =========================
   대시보드 카드
========================= */

function createCard(
    indicator,
    periodKey
) {

    const latest =
        getLatestObservation(
            indicator.id
        );

    if (!latest) {

        return `
            <div class="card">

                <div class="card-title">
                    ${indicator.name}
                </div>

                <div class="chart-empty">
                    데이터 없음
                </div>

            </div>
        `;
    }

    const status =
        getStatus(
            latest.value,
            indicator
        );

    const change5 =
        getChange(
            indicator.id,
            5
        );

    const change20 =
        getChange(
            indicator.id,
            20
        );

    const observations =
        filterByPeriod(
            getObservations(
                indicator.id
            ),
            periodKey
        );

    const chartId =
        `chart-${indicator.id.replace(
            /[^a-zA-Z0-9]/g,
            ""
        )}`;

    const chart =
        createChart(
            observations,
            indicator,
            chartId
        );

    return `
        <article class="card">

            <div class="card-main">

                <div class="card-info">

                    <div class="card-header">

                        <div>

                            <div class="card-title">
                                ${indicator.name}
                            </div>

                            <div class="ticker">
                                ${indicator.source || "FRED"} · ${indicator.id}
                            </div>

                        </div>

                        <div
                            class="status ${status}"
                        >
                            ${statusText(
                                status
                            )}
                        </div>

                    </div>

                    <div class="description">
                        ${indicator.description}
                    </div>

                    <div class="value">
                        ${formatValue(
                            latest.value,
                            indicator
                        )}
                    </div>

                    <div class="changes">

                        <div class="change-box">

                            <div class="change-label">
                                최근 5개 관측치
                            </div>

                            <div
                                class="${getChangeClass(
                                    change5
                                )}"
                            >
                                ${
                                    change5 !== null &&
                                    change5 > 0
                                        ? "▲ "
                                        : change5 !== null &&
                                          change5 < 0
                                        ? "▼ "
                                        : ""
                                }

                                ${formatChange(
                                    change5,
                                    indicator
                                )}
                            </div>

                        </div>

                        <div class="change-box">

                            <div class="change-label">
                                최근 20개 관측치
                            </div>

                            <div
                                class="${getChangeClass(
                                    change20
                                )}"
                            >
                                ${
                                    change20 !== null &&
                                    change20 > 0
                                        ? "▲ "
                                        : change20 !== null &&
                                          change20 < 0
                                        ? "▼ "
                                        : ""
                                }

                                ${formatChange(
                                    change20,
                                    indicator
                                )}
                            </div>

                        </div>

                    </div>

                </div>

                <div class="card-chart">
                    ${chart}
                </div>

            </div>

            <div class="card-bottom">

                <div class="period-buttons">

                    ${PERIODS.map(
                        period => `
                            <button
                                class="period-button ${
                                    period.key ===
                                    periodKey
                                        ? "active"
                                        : ""
                                }"
                                data-indicator="${indicator.id}"
                                data-period="${period.key}"
                            >
                                ${period.label}
                            </button>
                        `
                    ).join("")}

                </div>

                <div class="date">
                    최근 데이터:
                    ${formatDate(
                        latest.date
                    )}
                </div>

                <div class="chart-legend">
                    회색 음영: 미국 경기침체(NBER·USREC)
                </div>

            </div>

        </article>
    `;
}



/* =========================
   전체 위험지수 기록 (data.json 이력으로 계산)
========================= */
let riskHistoryCache = null;


// 과거 위험지수를 다시 계산하는 동안(computeRiskHistory)에는 그 시점까지 알려진 관측치로 만든
// 보정값(분위·변화 표준편차)을 쓴다. 평소(null)에는 data.json 의 오늘 기준 보정값을 쓴다.
let riskHistoryCalibration = null;

const HISTORY_CAL_QUANTILE_POINTS = [0.01, 0.05, 0.10, 0.25, 0.50, 0.75, 0.90, 0.95, 0.99];
const HISTORY_CAL_MIN_COUNT = 30;
const HISTORY_CAL_STEPS = [5, 20];


// 각 지표에서 "해당 날짜까지 알려진 마지막 값"의 인덱스(최신순 배열 기준).
function computeAsOfOffsets(gridDates, observations) {
    const offsets = new Array(gridDates.length).fill(null);
    if (!observations.length) return offsets;

    let pointer = observations.length - 1;

    for (let index = gridDates.length - 1; index >= 0; index--) {
        const day = gridDates[index];
        while (pointer > 0 && observations[pointer - 1].date <= day) {
            pointer--;
        }
        offsets[index] = observations[pointer].date <= day ? pointer : null;
    }

    return offsets;
}


function insertSortedValue(sortedValues, value) {
    let low = 0;
    let high = sortedValues.length;
    while (low < high) {
        const mid = (low + high) >> 1;
        if (sortedValues[mid] < value) low = mid + 1;
        else high = mid;
    }
    sortedValues.splice(low, 0, value);
}


// collect.py 의 quantile() 과 같은 보간식((n-1)×p 위치를 선형보간).
function quantileOfSortedValues(sortedValues, probability) {
    if (!sortedValues.length) return null;
    if (sortedValues.length === 1) return sortedValues[0];
    const position = probability * (sortedValues.length - 1);
    const lower = Math.floor(position);
    const upper = Math.min(lower + 1, sortedValues.length - 1);
    const weight = position - lower;
    return sortedValues[lower] * (1 - weight) + sortedValues[upper] * weight;
}


// 지표 하나의 "그 시점까지의(expanding)" 보정값을 하루씩 늘려 가며 만든다.
function createHistoryCalibrationTracker(indicator) {
    const observations = getObservations(indicator.id);
    const changes = {};
    for (const step of HISTORY_CAL_STEPS) changes[step] = { sum: 0, squares: 0, count: 0 };
    return { observations, nextIndex: observations.length - 1, sortedValues: [], changes };
}


// offset(최신순 배열 기준)에 이르기까지, 그날 이미 알려진 관측치를 모두 더한다.
function addHistoryCalibrationObservations(tracker, offset) {
    while (tracker.nextIndex >= offset && tracker.nextIndex >= 0) {
        const index = tracker.nextIndex;
        tracker.nextIndex -= 1;
        const value = Number(tracker.observations[index].value);
        if (!Number.isFinite(value)) continue;
        insertSortedValue(tracker.sortedValues, value);
        for (const step of HISTORY_CAL_STEPS) {
            const previous = tracker.observations[index + step];
            if (!previous) continue;
            const previousValue = Number(previous.value);
            if (!Number.isFinite(previousValue)) continue;
            const diff = value - previousValue;
            const stats = tracker.changes[step];
            stats.sum += diff;
            stats.squares += diff * diff;
            stats.count += 1;
        }
    }
}


function historyCalibrationFromTracker(tracker) {
    const count = tracker.sortedValues.length;
    if (count < HISTORY_CAL_MIN_COUNT) return null;
    const quantiles = HISTORY_CAL_QUANTILE_POINTS.map(probability => [
        probability,
        quantileOfSortedValues(tracker.sortedValues, probability)
    ]);
    const change = {};
    for (const step of HISTORY_CAL_STEPS) {
        const stats = tracker.changes[step];
        if (stats.count <= HISTORY_CAL_MIN_COUNT) continue;
        const mean = stats.sum / stats.count;
        const variance = Math.max(0, stats.squares / stats.count - mean * mean);
        change[String(step)] = { mean, std: Math.sqrt(variance) };
    }
    return { quantiles, change, count };
}


// 과거 10년의 위험지수를 매일 같은 규칙으로 다시 계산한다.
// 기기 저장소에 의존하지 않으므로 설치 직후에도 7일·30일 변화가 나온다.
// 2027-01-01 알파팀 2단계(미래 정보 누수 제거): 과거 날짜의 점수는 오늘의 전체 표본 보정값이 아니라
// 그날까지 알려진 관측치만으로 다시 계산한 보정값을 쓴다(expanding). 관측치가 30개 미만인 초기 구간은
// 백분위·속도 없이 절대 임계 구간 점수만 반영한다.
function computeRiskHistory() {
    if (riskHistoryCache) return riskHistoryCache;

    const grid = getObservations("VIXCLS").length
        ? getObservations("VIXCLS")
        : INDICATORS.length ? getObservations(INDICATORS[0].id) : [];

    if (!grid.length) {
        riskHistoryCache = [];
        return riskHistoryCache;
    }

    const gridDates = grid.map(item => item.date);
    const offsets = {};
    const trackers = {};
    for (const indicator of INDICATORS) {
        offsets[indicator.id] = computeAsOfOffsets(gridDates, getObservations(indicator.id));
        trackers[indicator.id] = createHistoryCalibrationTracker(indicator);
    }

    const history = [];

    for (let index = gridDates.length - 1; index >= 0; index--) {
        const dayCalibration = {};
        for (const indicator of INDICATORS) {
            const offset = offsets[indicator.id][index];
            if (offset === null || offset === undefined) {
                dayCalibration[indicator.id] = null;
                continue;
            }
            addHistoryCalibrationObservations(trackers[indicator.id], offset);
            dayCalibration[indicator.id] = historyCalibrationFromTracker(trackers[indicator.id]);
        }
        let state;
        try {
            riskHistoryCalibration = dayCalibration;
            state = buildRiskState(indicator => offsets[indicator.id][index]);
        } finally {
            riskHistoryCalibration = null;
        }
        if (!state || state.score === null) continue;
        history.push({ date: gridDates[index], score: state.score });
    }

    riskHistoryCache = history;
    return history;
}


// 과거 이력에서 지표가 빠져 있던 구간 — data.json 에 실제로 있는 첫 관측일로 계산한다.
function getRiskHistoryCoverage() {
    const firstObserved = indicator => {
        const observations = getObservations(indicator.id);
        return observations.length ? observations[observations.length - 1].date : null;
    };
    const startsOf = filter => INDICATORS
        .filter(filter)
        .map(indicator => ({ name: indicator.name, date: firstObserved(indicator) }))
        .filter(item => item.date)
        .sort((a, b) => a.date.localeCompare(b.date));
    const credit = startsOf(indicator => indicator.group === "credit");
    const options = startsOf(indicator => indicator.id.indexOf("OPT_") === 0);
    return {
        creditSingleName: credit.length ? credit[0].name : null,
        creditSingleBefore: credit.length > 1 ? credit[1].date : null,
        creditAllFrom: credit.length ? credit[credit.length - 1].date : null,
        creditAllName: credit.length ? credit[credit.length - 1].name : null,
        optionsFrom: options.length ? options[options.length - 1].date : null,
        optionsCount: options.length
    };
}


function riskHistoryCoverageNoteHTML() {
    const coverage = getRiskHistoryCoverage();
    const parts = [];
    if (coverage.creditSingleBefore) {
        parts.push(`${formatDate(coverage.creditSingleBefore)} 이전 구간은 신용 그룹(가중 38%)이 ${coverage.creditSingleName} 1개 지표만으로 계산됐고`);
    }
    if (coverage.creditAllFrom && coverage.creditAllName && coverage.creditAllFrom !== coverage.creditSingleBefore) {
        parts.push(`${formatDate(coverage.creditAllFrom)} 이전에는 ${coverage.creditAllName}도 빠져 있었으며`);
    }
    if (coverage.optionsFrom) {
        parts.push(`${formatDate(coverage.optionsFrom)} 이전 구간은 옵션 ${coverage.optionsCount}종(풋/콜 비율·IV 스큐)이 시장 그룹에서 빠져 있습니다`);
    }
    if (!parts.length) return "";
    const sentence = parts.length === 1 ? parts[0] : parts.slice(0, -1).join(", ") + ", " + parts[parts.length - 1];
    return `단, ${sentence}. 이 구간의 점수는 오늘과 지표 구성이 달라 단순 비교할 수 없습니다.`;
}


function getHistoryChange(history, days) {
    if (history.length < 2) return null;
    const latest = history[history.length - 1];
    const target = new Date(`${latest.date}T12:00:00Z`);
    target.setUTCDate(target.getUTCDate() - days);
    const targetString = target.toISOString().slice(0, 10);
    const previous = [...history].reverse().find(item => item.date <= targetString);
    if (!previous || previous.date === latest.date) return null;
    const elapsed = (new Date(`${latest.date}T12:00:00Z`) - new Date(`${previous.date}T12:00:00Z`)) / 86400000;
    if (elapsed < Math.max(1, days - 3)) return null;
    return { delta: Number(latest.score) - Number(previous.score), fromDate: previous.date, toDate: latest.date };
}

function formatRiskDelta(change) {
    if (!change) return "기록 축적 중";
    const sign = change.delta > 0 ? "+" : "";
    const label = change.delta > 0 ? "위험 상승" : change.delta < 0 ? "위험 하락" : "변화 없음";
    return `${sign}${change.delta}점 · ${label}`;
}

function renderRiskHistoryHTML(score) {
    const history = computeRiskHistory();
    const last = history[history.length - 1];
    const c7 = getHistoryChange(history, 7);
    const c30 = getHistoryChange(history, 30);
    let sparkline = "";
    if (history.length >= 2) {
        const points = history.slice(-90);
        const vals = points.map(p => Number(p.score));
        const min = Math.min(...vals), max = Math.max(...vals);
        const range = Math.max(1, max - min);
        const coords = vals.map((v,i) => `${8 + i * (284 / Math.max(1, vals.length-1))},${48 - ((v-min)/range)*38}`).join(" ");
        const datesMs = points.map(p => Date.parse(`${p.date}T00:00:00Z`));
        const xAt = i => 8 + i * (284 / Math.max(1, vals.length-1));
        const recessionRects = recessionBandRectsHTML(recessionBands(datesMs, xAt, 2, [8, 292]), 10, 38, 0.32);
        sparkline = `<svg class="risk-history-chart" viewBox="0 0 300 56" role="img" aria-label="최근 위험지수 기록 그래프">${recessionRects}<polyline points="${coords}" fill="none" stroke="#f0c75e" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/><line x1="8" y1="49" x2="292" y2="49" stroke="#31435e" stroke-width="1"/></svg>`;
    }
    return `
        <section class="risk-history-card">
            <div class="risk-history-title">전체 위험지수 추적</div>
            <div class="risk-history-scoreline"><strong>${score === null ? "—" : score}</strong><span>/100</span><small>${last ? `기준일 ${formatDate(last.date)}` : "기록 대기"}</small></div>
            ${sparkline || `<p class="risk-history-note">위험지수 추세를 계산할 이력이 부족합니다.</p>`}
            ${sparkline ? `<div class="chart-legend">회색 음영: 미국 경기침체(NBER·USREC)</div>` : ""}
            <div class="risk-history-grid">
                <div><span>최근 7일 변화</span><strong>${formatRiskDelta(c7)}</strong></div>
                <div><span>최근 30일 변화</span><strong>${formatRiskDelta(c30)}</strong></div>
            </div>
            <p class="risk-history-note">이 기록은 data.json의 10년 이력에 지금과 같은 계산 규칙을 적용해 매번 다시 계산합니다. 과거 날짜의 점수는 그날까지 알려진 관측치만으로 분위·변화 표준편차를 다시 계산합니다(미래 정보 미사용). ${riskHistoryCoverageNoteHTML()} 이 점수는 지금의 시장 스트레스를 재는 지표이며, 20년 검증에서 향후 63거래일 수익률과의 상관은 +0.06으로 사실상 0 — 하락을 미리 알려 주는 예측 신호가 아닙니다. 기기와 관계없이 같은 값이 보이며, 변화는 폭락 확률이나 매매 신호가 아닙니다.</p>
        </section>
    `;
}


/* =========================
   크립토 스트레스 (참고 · 점수 미반영) — BTC DVOL
========================= */

// 5단계 구간 경계 45·65·80 은 DVOL 백테스트 구간(<45 / 45~65 / 65~80 / ≥80)과 같다.
const DVOL_ZONES = [
    { level: 1, label: "매우 낮음", range: "<40", color: "#4cc9a4" },
    { level: 2, label: "낮음", range: "40~45", color: "#58a6ff" },
    { level: 3, label: "보통", range: "45~65", color: "#f0c75e" },
    { level: 4, label: "높음", range: "65~80", color: "#f2994a" },
    { level: 5, label: "극단", range: "≥80", color: "#ff5c6c" }
];

function dvolZoneOf(value) {
    if (!Number.isFinite(value)) return null;
    if (value < 40) return DVOL_ZONES[0];
    if (value < 45) return DVOL_ZONES[1];
    if (value < 65) return DVOL_ZONES[2];
    if (value < 80) return DVOL_ZONES[3];
    return DVOL_ZONES[4];
}

function dvolCardHTML() {
    const title = `🌪️ 크립토 스트레스 <span class="dvol-ref">참고 · 점수 미반영</span>`;
    const dv = marketData ? marketData.dvol : null;
    const close = dv ? Number(dv.close) : NaN;

    if (!dv || !Number.isFinite(close)) {
        return `
            <section class="dvol-card">
                <div class="dvol-title">${title}</div>
                <p class="dvol-note">BTC DVOL 데이터를 아직 받지 못했습니다. (표시 전용 · 21지표 위험지수에는 반영하지 않습니다)</p>
            </section>
        `;
    }

    const zone = dvolZoneOf(close);
    const pct1y = Number(dv.pctile1y);
    const chg7 = Number(dv.chg7Pct);
    const surge = Number.isFinite(chg7) && chg7 >= 20;
    const riskScore = calculateRisk();
    const calmHigh = Number.isFinite(riskScore) && riskScore < 35 && close >= 65;

    const segs = DVOL_ZONES.map(z =>
        `<i class="${z.level <= zone.level ? "on" : ""}${z.level === zone.level ? " cur" : ""}"` +
        ` style="background:${z.color};color:${z.color}"></i>`
    ).join("");

    const chgText = Number.isFinite(chg7)
        ? `${chg7 > 0 ? "▲ +" : chg7 < 0 ? "▼ " : "± "}${chg7.toFixed(1)}%`
        : "—";
    const chgClass = Number.isFinite(chg7) && chg7 > 0 ? "change-up" : Number.isFinite(chg7) && chg7 < 0 ? "change-down" : "change-neutral";
    const surgeBadge = surge ? `<span class="dvol-surge">▲ 급등 +${chg7.toFixed(1)}%</span>` : "";

    return `
        <section class="dvol-card">
            <div class="dvol-head">
                <div class="dvol-title">${title}</div>
                <span class="dvol-badge" style="color:${zone.color};border-color:${zone.color}">${zone.label} ${zone.level}/5</span>
            </div>
            <div class="dvol-main">
                <div class="dvol-value" style="color:${zone.color}">${close.toFixed(1)}</div>
                <div class="dvol-meta">
                    <div><span>최근 1년 백분위</span><strong>${Number.isFinite(pct1y) ? pct1y.toFixed(1) + "%" : "—"}</strong></div>
                    <div><span>7일 변화</span><strong class="${chgClass}">${chgText}</strong></div>
                    ${surgeBadge ? `<div class="dvol-surge-box">${surgeBadge}</div>` : ""}
                </div>
            </div>
            <div class="dvol-gauge" role="img" aria-label="DVOL 5단계 게이지 ${zone.level}/5 ${zone.label}">${segs}</div>
            <div class="dvol-scale"><span>매우 낮음 &lt;40</span><span>낮음 40~45</span><span>보통 45~65</span><span>높음 65~80</span><span>극단 ≥80</span></div>
            <p class="dvol-note">평온(&lt;35)+DVOL≥65 시 30일 BTC 평균 −7.88%${calmHigh ? ' · <b class="dvol-flag">현재 이 구간에 해당</b>' : ""} · BTC 전용 지표라 21지표 위험지수에는 넣지 않습니다(상관 0.41) · 기준일 ${dv.date || "—"} · 데이터 Deribit DVOL</p>
        </section>
    `;
}


/* =========================
   선행 비중 게이지 (Shadow v2) · 참고 · 점수 미반영
========================= */

// 5단계 구간 경계 25·45·65·80 은 백테스트의 p80 경보(≥80)와 맞춘 표시용 구간이다.
const SHADOW_V2_ZONES = [
    { level: 1, label: "매우 안정", range: "<25", color: "#4cc9a4" },
    { level: 2, label: "안정", range: "25~45", color: "#58a6ff" },
    { level: 3, label: "보통", range: "45~65", color: "#f0c75e" },
    { level: 4, label: "주의", range: "65~80", color: "#f2994a" },
    { level: 5, label: "경보", range: "≥80", color: "#ff5c6c" }
];

const SHADOW_V2_ALLOC_FALLBACK = [
    { level: 2, stock: 75, bond: 15, cash: 10 },
    { level: 3, stock: 65, bond: 20, cash: 15 },
    { level: 4, stock: 55, bond: 20, cash: 25 },
    { level: 5, stock: 45, bond: 25, cash: 30 }
];

function shadowV2ZoneOf(score) {
    if (!Number.isFinite(score)) return null;
    if (score < 25) return SHADOW_V2_ZONES[0];
    if (score < 45) return SHADOW_V2_ZONES[1];
    if (score < 65) return SHADOW_V2_ZONES[2];
    if (score < 80) return SHADOW_V2_ZONES[3];
    return SHADOW_V2_ZONES[4];
}

function shadowV2AllocOf(level) {
    return SHADOW_V2_ALLOC_FALLBACK.find(item => level <= item.level) ||
        SHADOW_V2_ALLOC_FALLBACK[SHADOW_V2_ALLOC_FALLBACK.length - 1];
}

// 유동성 참고 1줄 — data.json shadowV2.liquidityNote 우선(매 수집마다 FRED로 갱신).
// 없을 때만 2026-12-28 백테스트 기준값(work/shadow-v2-liquidity-backtest/out/badge.json)으로 폴백.
// 표시 전용 — Shadow v2 점수·등급·알림·21지표 위험지수 어디에도 반영하지 않는다.
const LIQUIDITY_NOTE_FALLBACK = {
    sofrIorBMa5Bp: 3.6, sofrDate: "2026-12-24",
    netLiq4wB: 65.6, netLiqDate: "2026-12-16",
    m2YoyPct: 6.16, m2Date: "2026-11-01",
    asOf: "2026-12-28"
};

function liquidityNoteHTML(sv) {
    const raw = sv && sv.liquidityNote && typeof sv.liquidityNote === "object" ? sv.liquidityNote : null;
    const ln = raw || LIQUIDITY_NOTE_FALLBACK;
    const toNum = v => (v === null || v === undefined || v === "" ? NaN : Number(v));
    const sofr = toNum(ln.sofrIorBMa5Bp);
    const nl4 = toNum(ln.netLiq4wB);
    const m2 = toNum(ln.m2YoyPct);
    if (!Number.isFinite(sofr) && !Number.isFinite(nl4) && !Number.isFinite(m2)) return "";

    const signed = (v, digits, unit) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(digits)}${unit}`;
    const sofrText = Number.isFinite(sofr)
        ? `SOFR−IORB MA5 ${signed(sofr, 1, "bp")}${sofr < 0 ? "(완화)" : sofr < 10 ? "(보통)" : "(긴축)"}`
        : "SOFR−IORB MA5 —";
    const nlText = Number.isFinite(nl4)
        ? `NET_LIQ 4주 ${nl4 > 0 ? "+" : nl4 < 0 ? "−" : ""}$${Math.abs(nl4).toFixed(0)}B(${nl4 > 0 ? "유입" : nl4 < 0 ? "유출" : "변동 없음"})`
        : "NET_LIQ 4주 —";
    const m2Text = Number.isFinite(m2) ? `M2 YoY ${signed(m2, 1, "%")}` : "M2 YoY —";

    const md = d => (d ? String(d).slice(5, 10) : "—");
    const m2md = d => (d ? String(d).slice(5, 7).replace(/^0/, "") + "월" : "—");
    const stamp = raw
        ? `기준 ${md(ln.sofrDate)}·${md(ln.netLiqDate)}·${m2md(ln.m2Date)} · FRED`
        : "2026-12-28 백테스트 기준(폴백) · FRED";
    const tip = `SOFR−IORB MA5 ${ln.sofrDate || "—"} · NET_LIQ 4주 변화 ${ln.netLiqDate || "—"} · M2 YoY ${ln.m2Date || "—"} — 표시 전용(점수·등급·알림 미반영)`;
    return `\n            <p class="sv2-note" title="${tip}">유동성 참고(점수 미반영): ${sofrText} · ${nlText} · ${m2Text} · ${stamp}</p>`;
}

function shadowV2CardHTML() {
    const title = `🔭 선행 비중 게이지 (Shadow v2) <span class="sv2-ref">참고 · 점수 미반영</span>`;
    const sv = marketData ? marketData.shadowV2 : null;
    const score = sv ? Number(sv.score) : NaN;

    if (!sv || !Number.isFinite(score)) {
        return `
            <section class="sv2-card">
                <div class="sv2-title">${title}</div>
                <p class="sv2-note">Shadow v2 데이터를 아직 받지 못했습니다. (표시 전용 · 21지표 위험지수에는 반영하지 않습니다)</p>
            </section>
        `;
    }

    const zone = shadowV2ZoneOf(score);
    const guide = sv.allocationGuide || {};
    const fallback = shadowV2AllocOf(zone.level);
    const stock = Number.isFinite(Number(guide.stock)) ? Number(guide.stock) : fallback.stock;
    const bond = Number.isFinite(Number(guide.bond)) ? Number(guide.bond) : fallback.bond;
    const cash = Number.isFinite(Number(guide.cash)) ? Number(guide.cash) : fallback.cash;
    const allocLabel = guide.label || "예시 참고 가이드";

    const dfiiBp = Number(sv.dfii10Chg63bp);
    const dfiiPct = Number(sv.dfiiPct);
    const liqChg = Number(sv.netLiqChg13Pct);
    const liqPct = Number(sv.liqPct);
    const backtest = sv.backtest || {};
    const alertProb = Number(backtest.alertDropProb63d);
    const baseProb = Number(backtest.baseDropProb63d);

    const segs = SHADOW_V2_ZONES.map(z =>
        `<i class="${z.level <= zone.level ? "on" : ""}${z.level === zone.level ? " cur" : ""}"` +
        ` style="background:${z.color};color:${z.color}"></i>`
    ).join("");

    // 실질금리 상승 = 위험↑(빨강), 순유동성 하락 = 위험↑(빨강).
    const dfiiText = Number.isFinite(dfiiBp)
        ? `${dfiiBp > 0 ? "▲ +" : dfiiBp < 0 ? "▼ " : "± "}${dfiiBp.toFixed(1)}bp`
        : "—";
    const dfiiClass = Number.isFinite(dfiiBp) && dfiiBp > 0 ? "change-up" : Number.isFinite(dfiiBp) && dfiiBp < 0 ? "change-down" : "change-neutral";
    const liqText = Number.isFinite(liqChg)
        ? `${liqChg > 0 ? "▲ +" : liqChg < 0 ? "▼ " : "± "}${liqChg.toFixed(2)}%`
        : "—";
    const liqClass = Number.isFinite(liqChg) && liqChg < 0 ? "change-up" : Number.isFinite(liqChg) && liqChg > 0 ? "change-down" : "change-neutral";

    const scaleLabels = SHADOW_V2_ZONES.map(z => `<span>${z.label} ${z.range}</span>`).join("");

    return `
        <section class="sv2-card">
            <div class="sv2-head">
                <div class="sv2-title">${title}</div>
                <span class="sv2-badge" style="color:${zone.color};border-color:${zone.color}">${zone.label} ${zone.level}/5</span>
            </div>
            <div class="sv2-main">
                <div class="sv2-score-box">
                    <div class="sv2-score" style="color:${zone.color}">${score.toFixed(1)}</div>
                    <div class="sv2-score-max">/ 100</div>
                </div>
                <div class="sv2-alloc">
                    <div class="sv2-alloc-head"><span>주식 · 채권 · 현금 비중 예시</span><b>${allocLabel}</b></div>
                    <div class="sv2-alloc-bar" role="img" aria-label="주식 ${stock}% · 채권 ${bond}% · 현금 ${cash}%">
                        <i class="sv2-stock" style="flex:${Math.max(stock, 0.01)} 1 0"></i>
                        <i class="sv2-bond" style="flex:${Math.max(bond, 0.01)} 1 0"></i>
                        <i class="sv2-cash" style="flex:${Math.max(cash, 0.01)} 1 0"></i>
                    </div>
                    <div class="sv2-alloc-legend">
                        <span><i class="sv2-dot sv2-stock"></i>주식 <strong>${stock}%</strong></span>
                        <span><i class="sv2-dot sv2-bond"></i>채권 <strong>${bond}%</strong></span>
                        <span><i class="sv2-dot sv2-cash"></i>현금 <strong>${cash}%</strong></span>
                    </div>
                </div>
            </div>
            <div class="sv2-gauge" role="img" aria-label="Shadow v2 5단계 게이지 ${zone.level}/5 ${zone.label}">${segs}</div>
            <div class="sv2-scale">${scaleLabels}</div>
            <div class="sv2-grid">
                <div class="sv2-mini">
                    <span>10년 실질금리 3M 변화</span>
                    <strong class="${dfiiClass}">${dfiiText}</strong>
                    <em>백분위 ${Number.isFinite(dfiiPct) ? dfiiPct.toFixed(1) + "%" : "—"} · ${sv.dfii10Date || "—"}</em>
                </div>
                <div class="sv2-mini">
                    <span>연준 순유동성 13주 변화</span>
                    <strong class="${liqClass}">${liqText}</strong>
                    <em>백분위 ${Number.isFinite(liqPct) ? liqPct.toFixed(1) + "%" : "—"} · ${sv.netLiqDate || "—"}</em>
                </div>
            </div>
            <p class="sv2-alloc-note">${guide.note || "예시 참고 가이드(점수 미반영·절대 공식 아님)"}</p>
            <p class="sv2-note">20년 검증 통과 2지표 조합 · p80↑ 경보 시 63일 내 −5% 확률 ${Number.isFinite(alertProb) ? alertProb.toFixed(1) : "55.4"}% vs 평상시 ${Number.isFinite(baseProb) ? baseProb.toFixed(1) : "24.0"}% (예시 가이드 · 본 점수 미반영)${sv.carriedOver ? " · 이전 값 유지" : ""} · 기준일 ${sv.asOf || "—"} · 데이터 FRED</p>${liquidityNoteHTML(sv)}
        </section>
    `;
}


/* =========================
   CBOE 일일 거래량 PCR · 참고 · 점수 미반영
========================= */

// 5단계 구간 경계 0.73·0.82·0.94·1.03 은 2026년 247거래일 TOTAL 분포의 분위수(p5·p25·p75·p95).
// 방향: 1 극단 공포(풋 쏠림·바닥 체크) ↔ 3 중립 ↔ 5 극단 낙관(콜 쏠림·과열).
const PCR_ZONES = [
    { level: 1, label: "극단 공포", range: "≥1.03", color: "#4cc9a4" },
    { level: 2, label: "공포", range: "0.94~1.03", color: "#58a6ff" },
    { level: 3, label: "중립", range: "0.82~0.94", color: "#f0c75e" },
    { level: 4, label: "낙관", range: "0.73~0.82", color: "#f2994a" },
    { level: 5, label: "극단 낙관", range: "<0.73", color: "#ff5c6c" }
];

function pcrZoneOfLevel(level) {
    return PCR_ZONES.find(z => z.level === level) || PCR_ZONES[2];
}

function pcrCardHTML() {
    const title = `📊 CBOE 일일 PCR (참고) <span class="pcr-ref">점수 미반영</span>`;
    const pcr = marketData ? marketData.cboePcr : null;
    const total = pcr ? Number(pcr.total) : NaN;

    if (!pcr || !Number.isFinite(total)) {
        return `
            <section class="pcr-card">
                <div class="pcr-title">${title}</div>
                <p class="pcr-note">CBOE 일일 거래량 PCR 데이터를 아직 받지 못했습니다. (표시 전용 · 21지표 위험지수에는 반영하지 않습니다)</p>
            </section>
        `;
    }

    const level = Number(pcr.zoneLevel) || 3;
    const zone = pcrZoneOfLevel(level);
    const pct1y = Number(pcr.pctile1y);
    const prev = Number(pcr.prevTotal);
    const delta = Number.isFinite(prev) ? total - prev : NaN;
    const index = Number(pcr.index);
    const equity = Number(pcr.equity);
    const prevDate = pcr.prevDate ? String(pcr.prevDate).slice(5) : "—";

    const deltaText = Number.isFinite(delta)
        ? `${delta > 0 ? "▲ +" : delta < 0 ? "▼ " : "± "}${delta.toFixed(2)}`
        : "—";

    const segs = PCR_ZONES.map(z =>
        `<i class="${z.level === level ? "on cur" : ""}"` +
        ` style="background:${z.color};color:${z.color}"></i>`
    ).join("");
    const scaleLabels = PCR_ZONES.map(z => `<span>${z.label} ${z.range}</span>`).join("");

    return `
        <section class="pcr-card">
            <div class="pcr-head">
                <div class="pcr-title">${title}</div>
                <span class="pcr-badge" style="color:${zone.color};border-color:${zone.color}">${pcr.zone || zone.label} ${level}/5</span>
            </div>
            <div class="pcr-main">
                <div class="pcr-value" style="color:${zone.color}">${total.toFixed(2)}</div>
                <div class="pcr-meta">
                    <div><span>1년 백분위</span><strong>${Number.isFinite(pct1y) ? pct1y.toFixed(1) + "%" : "—"}</strong></div>
                    <div><span>전일 (${prevDate})</span><strong>${Number.isFinite(prev) ? prev.toFixed(2) : "—"}</strong></div>
                    <div><span>전일 대비</span><strong class="change-neutral">${deltaText}</strong></div>
                    <div><span>INDEX PCR</span><strong>${Number.isFinite(index) ? index.toFixed(2) : "—"}</strong></div>
                    <div><span>EQUITY PCR</span><strong>${Number.isFinite(equity) ? equity.toFixed(2) : "—"}</strong></div>
                </div>
            </div>
            <div class="pcr-gauge" role="img" aria-label="CBOE 거래량 PCR 5단계 신호등 ${level}/5 ${pcr.zone || zone.label}">${segs}</div>
            <div class="pcr-scale">${scaleLabels}</div>
            <p class="pcr-note">거래량 기준 TOTAL · INDEX · EQUITY (OI 기준 PCR 제외) · 1 극단 공포(풋 쏠림·바닥 체크) ↔ 5 극단 낙관(콜 쏠림·과열) · 구간 경계 = 2026년 247거래일 분위수(p5 0.73 / p25 0.82 / p75 0.94 / p95 1.03) · 점수 미반영 · 조기폐장일 노이즈 유의${pcr.carriedOver ? " · 이전 값 유지" : ""} · 기준일 ${pcr.date || "—"} · 데이터 CBOE Daily Market Statistics</p>
        </section>
    `;
}


/* =========================
   대시보드
========================= */

function renderDashboard() {

    const cards =
        INDICATORS.map(
            indicator => {

                if (
                    !selectedPeriods[
                        indicator.id
                    ]
                ) {
                    selectedPeriods[
                        indicator.id
                    ] = "1Y";
                }

                return createCard(
                    indicator,
                    selectedPeriods[
                        indicator.id
                    ]
                );
            }
        ).join("");

    const overallScore = calculateRisk();
    const historyPanel = renderRiskHistoryHTML(overallScore);

    return `
        <div class="dashboard">

            ${historyPanel}

            ${dvolCardHTML()}

            ${shadowV2CardHTML()}

            ${pcrCardHTML()}

            ${cards}

            <div class="source">
                Source: Federal Reserve Bank of St. Louis · FRED · CBOE · Yahoo Finance · MarketData.app
            </div>

        </div>
    `;
}


/* =========================
   위험도 상세
========================= */

function createTrendSummaryHTML() {
    const metrics = INDICATORS.map(indicator => {
        const latest = getLatestObservation(indicator.id);
        if (!latest) return null;
        return { indicator, ...getTrendMetrics(indicator) };
    }).filter(Boolean);

    const worsening = metrics.filter(item => item.delta !== null && item.delta >= 1);
    const fastWorsening = metrics.filter(item => item.delta !== null && item.delta >= 2);
    const persistent = metrics.filter(item => item.persistentCount >= 3);
    const headline = fastWorsening.length
        ? `${fastWorsening.length}개 지표에서 위험등급이 빠르게 악화`
        : worsening.length
            ? `${worsening.length}개 지표에서 위험등급 악화`
            : "위험등급의 뚜렷한 상승 신호 없음";

    return `
        <section class="trend-summary">
            <div class="trend-summary-title">위험 가속도 · 지속성</div>
            <div class="trend-summary-headline">${headline}</div>
            <div class="trend-summary-grid">
                <div><span>최근 5개 관측치 기준 악화</span><strong>${worsening.length}/${INDICATORS.length}개</strong></div>
                <div><span>위험등급 3/5 이상 3회 연속</span><strong>${persistent.length}/${INDICATORS.length}개</strong></div>
            </div>
            <p>변화는 최신 점수와 5개 관측치 전 점수의 차이로 계산합니다. 지속성은 각 지표의 발표 주기를 기준으로 연속 관측치를 셉니다. 이는 보조 신호이며 폭락 확률이나 매매 신호가 아닙니다.</p>
        </section>
    `;
}


function renderRiskPanel() {
    const details = calculateRiskDetails();
    const historyPanel = renderRiskHistoryHTML(details.score);
    const overallBand = getOverallRiskBand(details.score);
    const overallRangeRows = OVERALL_RISK_BANDS.map(band => {
        const current = overallBand === band;
        return `
            <div class="band-row ${current ? "current" : ""}">
                <div class="band-row-main">
                    <span class="band-label">${band.label}</span>
                    <span class="band-range">${band.min} ~ ${band.max}점</span>
                </div>
                <p>${band.meaning}</p>
                ${current ? `<div class="band-current">현재 위치 · ${details.score}점</div>` : ""}
            </div>
        `;
    }).join("");

    const rows = INDICATORS.map(indicator => {
        const latest = getLatestObservation(indicator.id);
        if (!latest) {
            return `
                <article class="risk-row">
                    <div class="risk-name">${indicator.name}</div>
                    <div class="risk-description">데이터를 사용할 수 없습니다.</div>
                </article>
            `;
        }

        const band = getRiskBand(latest.value, indicator);
        const score = getIndicatorRiskScore(indicator, latest.value);
        const freshness = getFreshness(indicator, latest.date);
        const trendMetrics = getTrendMetrics(indicator);
        const change5 = getChange(indicator.id, 5);
        const change20 = getChange(indicator.id, 20);
        const detailId = `range-${indicator.id.replace(/[^a-zA-Z0-9]/g, "")}`;

        const rangeRows = indicator.bands.map(item => {
            const current = band === item;
            return `
                <div class="band-row ${current ? "current" : ""}">
                    <div class="band-row-main">
                        <span class="band-label">${item.label}</span>
                        <span class="band-range">${item.range}</span>
                    </div>
                    <p>${item.meaning}</p>
                    ${current ? `<div class="band-current">현재 위치 · ${formatValue(latest.value, indicator)}</div>` : ""}
                </div>
            `;
        }).join("");

        const trendLabel = indicator.id === "T10Y2Y"
            ? (change20 !== null && change20 >= 0.50 ? "역전 해소 가속 주의" : "수준과 변화 속도를 함께 확인")
            : (change20 !== null && change20 > 0 ? "최근 20개 관측치 상승" :
               change20 !== null && change20 < 0 ? "최근 20개 관측치 하락" : "변화 판단 자료 제한");

        return `
            <article class="risk-row">
                <div class="risk-row-top">
                    <div class="risk-heading">
                        <div class="risk-name">${indicator.name}</div>
                        <div class="risk-description">${indicator.description}</div>
                        <div class="risk-ticker">${indicator.source || "FRED"} · ${indicator.id} · ${indicator.frequency}</div>
                    </div>
                    <div class="risk-status-stack">
                        <div class="status ${band ? band.status : "unknown"}">${band ? band.label : "데이터 없음"}</div>
                        <div class="indicator-score">${score === null ? "—" : `${score}/5`}</div>
                    </div>
                </div>

                <div class="risk-current-line">
                    <div class="risk-current-value">${formatValue(latest.value, indicator)}</div>
                    <div class="risk-current-date">관측일 ${formatDate(latest.date)}</div>
                </div>

                <div class="risk-metrics">
                    <div class="risk-metric">
                        <span>최근 5개 관측치 변화</span>
                        <strong>${formatChange(change5, indicator)}</strong>
                    </div>
                    <div class="risk-metric">
                        <span>최근 20개 관측치 변화</span>
                        <strong>${formatChange(change20, indicator)}</strong>
                    </div>
                </div>
                <div class="risk-trend-note">${trendLabel}</div>
                <div class="trend-persistence">
                    <div><span>위험 변화</span><strong class="trend-direction ${trendMetrics.delta !== null && trendMetrics.delta > 0 ? "worsening" : trendMetrics.delta !== null && trendMetrics.delta < 0 ? "improving" : "stable"}">${trendMetrics.direction}</strong></div>
                    <div><span>위험 지속성</span><strong>${getPersistenceLabel(indicator, trendMetrics.persistentCount)}</strong></div>
                </div>

                <div class="freshness ${freshness.status}">
                    데이터 상태: ${freshness.label} · ${indicator.frequency} 지표
                </div>

                <button
                    class="range-toggle"
                    type="button"
                    data-target="${detailId}"
                    aria-expanded="false"
                >구간 설명 보기 <span aria-hidden="true">＋</span></button>

                <div class="range-panel" id="${detailId}" hidden>
                    <div class="range-intro">${indicator.sourceMeaning}</div>
                    <div class="range-current-summary">
                        현재 점수 <strong>${score === null ? "—" : `${score}/5`}</strong>
                        · 현재 구간 <strong>${band ? band.label : "판단 불가"}</strong>
                    </div>
                    <div class="band-list">${rangeRows}</div>
                    <div class="range-caveat">
                        구간은 조기경보용 휴리스틱 기준이며 공식 경기침체 판정이나 매매 신호가 아닙니다.
                        지표의 발표 주기와 수정 가능성을 고려해 다른 지표와 함께 해석하세요.
                    </div>
                </div>
            </article>
        `;
    }).join("");

    return `
        <div class="risk-panel">
            ${historyPanel}
            <div class="risk-panel-intro">
                <div class="panel-title">위험도 상세 분석</div>
                <div class="panel-subtitle">
                    전체 위험지수는 0~100점입니다. 지표별 점수는 0~5점이며,
                    서로 다른 발표 주기를 고려해 최신 관측일을 함께 표시합니다.
                </div>
                <div class="risk-method-note">
                    전체 가중치: 신용 38% · 시장 스트레스 37% · 금융여건 15% · 경기침체 신호 10%.
                    지표별 점수는 절대 임계 구간의 0~5점이며, 전체 위험지수는 여기에
                    지표별 가용 이력(최대 20년 · 신용 3년 · 옵션 1년) 백분위를 45% 비중으로 더한 기본 점수에
                    5·20관측치 변화 속도로 최대 ±45%를 가감해 만듭니다.
                    과거 데이터로 정식 백테스트한 예측모형이 아닌 휴리스틱 조기경보 점수이며,
                    20년 검증에서 이 점수와 이후 63거래일 수익률의 상관은 +0.06으로 사실상 0이었습니다.
                    즉 앞으로의 하락을 미리 알려 주는 예측 신호가 아니라 지금 스트레스가 얼마나 큰지 재는 지표이고,
                    62점 이상 '긴급 경보'도 확률 검증을 거친 기준이 아닌 화면 표시용 임계값입니다.
                </div>
                <button
                    class="range-toggle"
                    type="button"
                    data-target="overall-risk-range"
                    data-collapsed-label="전체 위험지수 구간 설명 보기 "
                    data-expanded-label="전체 위험지수 구간 설명 접기 "
                    aria-expanded="false"
                >전체 위험지수 구간 설명 보기 <span aria-hidden="true">＋</span></button>
                <div class="range-panel" id="overall-risk-range" hidden>
                    <div class="range-intro">전체 위험지수 0~100점을 10단계 구간으로 나눈 설명입니다. 현재 점수가 속한 구간을 강조해 표시합니다.</div>
                    <div class="range-current-summary">
                        현재 점수 <strong>${details.score === null ? "—" : `${details.score}점`}</strong>
                        · 현재 구간 <strong>${overallBand ? overallBand.label : "판단 보류"}</strong>
                    </div>
                    <div class="band-list">${overallRangeRows}</div>
                    <div class="range-caveat">
                        구간은 조기경보용 휴리스틱 기준이며 공식 경기침체 판정이나 매매 신호가 아닙니다.
                    </div>
                </div>
            </div>
            ${createTrendSummaryHTML()}
            ${rows}
            <div class="source">
                Source: Federal Reserve Bank of St. Louis · FRED · CBOE · Yahoo Finance · MarketData.app.
                공식 경기침체 판정이 아닌 위험 모니터링 도구입니다.
            </div>
        </div>
    `;
}


function setupRiskRangeButtons() {
    document.querySelectorAll(".range-toggle").forEach(button => {
        button.addEventListener("click", () => {
            const targetId = button.dataset.target;
            const panel = document.getElementById(targetId);
            if (!panel) return;

            const isOpen = button.getAttribute("aria-expanded") === "true";
            button.setAttribute("aria-expanded", String(!isOpen));
            panel.hidden = isOpen;

            const symbol = button.querySelector("span");
            const collapsedLabel = button.dataset.collapsedLabel;
            const expandedLabel = button.dataset.expandedLabel;
            if (collapsedLabel && expandedLabel) {
                button.firstChild.textContent = isOpen ? collapsedLabel : expandedLabel;
            } else {
                button.firstChild.textContent = isOpen ? "구간 설명 보기 " : "구간 설명 접기 ";
            }
            if (symbol) symbol.textContent = isOpen ? "＋" : "－";
        });
    });
}


/* =========================
   추세 화면
========================= */

function renderTrendPanel() {

    const cards =
        INDICATORS.map(
            indicator => {

                const observations =
                    getObservations(
                        indicator.id
                    );

                if (
                    !observations.length
                ) {
                    return "";
                }

                const latest =
                    observations[0];

                const old =
                    observations[
                        Math.min(
                            observations.length - 1,
                            20
                        )
                    ];

                const change =
                    Number(
                        latest.value
                    ) -
                    Number(
                        old.value
                    );

                const trendObservations =
                    filterByPeriod(
                        observations,
                        "1Y"
                    );

                const chartId =
                    `trend-chart-${indicator.id.replace(
                        /[^a-zA-Z0-9]/g,
                        ""
                    )}`;

                const chart =
                    createChart(
                        trendObservations,
                        indicator,
                        chartId
                    );

                return `
                    <div class="trend-card">

                        <div class="trend-card-main">

                            <div class="trend-info">

                                <div class="trend-header">

                                    <div>

                                        <div class="trend-name">
                                            ${indicator.name}
                                        </div>

                                        <div class="trend-ticker">
                                            ${indicator.id}
                                        </div>

                                    </div>

                                    <div
                                        class="status ${
                                            getStatus(
                                                latest.value,
                                                indicator
                                            )
                                        }"
                                    >
                                        ${statusText(
                                            getStatus(
                                                latest.value,
                                                indicator
                                            )
                                        )}
                                    </div>

                                </div>

                                <div class="trend-value">
                                    ${formatValue(
                                        latest.value,
                                        indicator
                                    )}
                                </div>

                                <div
                                    class="${getChangeClass(
                                        change
                                    )}"
                                >
                                    ${
                                        change > 0
                                            ? "▲ "
                                            : change < 0
                                            ? "▼ "
                                            : ""
                                    }

                                    ${formatChange(
                                        change,
                                        indicator
                                    )}

                                    <span
                                        class="trend-change-label"
                                    >
                                        · 최근 20개 관측치
                                    </span>

                                </div>

                            </div>

                            <div class="trend-chart">
                                ${chart}
                            </div>

                        </div>

                        <div class="chart-legend">
                            회색 음영: 미국 경기침체(NBER·USREC)
                        </div>

                    </div>
                `;
            }
        ).join("");

    return `
        <div class="trend-panel">

            <div class="trend-card">

                <div class="panel-title">
                    지표 추세
                </div>

                <div class="panel-subtitle">
                    각 지표의 최근 변화 방향을 확인합니다.
                </div>

            </div>

            ${cards}

        </div>
    `;
}


/* =========================
   기간 버튼 이벤트
========================= */

function setupPeriodButtons() {

    document
        .querySelectorAll(
            ".period-button"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const indicatorId =
                            button.dataset
                                .indicator;

                        const period =
                            button.dataset
                                .period;

                        selectedPeriods[
                            indicatorId
                        ] = period;

                        render();
                    }
                );
            }
        );
}


/* =========================
   그래프 이벤트
========================= */

function setupAllChartEvents() {

    /*
       대시보드 그래프
    */

    for (
        const indicator of
        INDICATORS
    ) {

        const periodKey =
            selectedPeriods[
                indicator.id
            ] || "1Y";

        const observations =
            filterByPeriod(
                getObservations(
                    indicator.id
                ),
                periodKey
            );

        const data =
            downsample(
                observations
            );

        const chartId =
            `chart-${indicator.id.replace(
                /[^a-zA-Z0-9]/g,
                ""
            )}`;

        setupChartTouchEvents(
            chartId,
            data,
            indicator
        );
    }


    /*
       추세 화면 그래프
       항상 1년 데이터
    */

    if (
        currentPage === "trend"
    ) {

        for (
            const indicator of
            INDICATORS
        ) {

            const observations =
                filterByPeriod(
                    getObservations(
                        indicator.id
                    ),
                    "1Y"
                );

            const data =
                downsample(
                    observations
                );

            const chartId =
                `trend-chart-${indicator.id.replace(
                    /[^a-zA-Z0-9]/g,
                    ""
                )}`;

            setupChartTouchEvents(
                chartId,
                data,
                indicator
            );
        }
    }
}


/* =========================
   전체 렌더링
========================= */

function render() {

    const app =
        document.getElementById(
            "app"
        );

    if (
        !app ||
        !marketData
    ) {
        return;
    }

    let content = "";

    if (
        currentPage ===
        "dashboard"
    ) {

        content =
            renderDashboard();

    } else if (
        currentPage ===
        "risk"
    ) {

        content =
            renderRiskPanel();

    } else if (
        currentPage ===
        "trend"
    ) {

        content =
            renderTrendPanel();
    }

    app.innerHTML =
        createOverallHTML() +
        content;

    setupTopMenu();
    setupPeriodButtons();
    setupAllChartEvents();
    setupRiskRangeButtons();
}


/* =========================
   데이터 불러오기
========================= */

async function loadData() {

    const app =
        document.getElementById(
            "app"
        );

    try {

        let payload =
            normalizeMarketData(
                await fetchJson("./data.json")
            );

        if (!hasAllSeries(payload)) {
            try {
                const snapshot =
                    normalizeMarketData(
                        await fetchJson("./data-snapshot.json")
                    );
                payload = mergePayload(payload, snapshot);
            } catch (error) {
                console.warn("스냅숏 데이터를 읽지 못했습니다:", error);
            }
        }

        marketData = payload;

        window.marketDataUpdatedAt =
            marketData.updated_at;

        riskHistoryCache = null;

        render();

    } catch (error) {

        console.error(
            "데이터 로딩 오류:",
            error
        );

        app.innerHTML = `
            <div class="error">

                데이터를 불러오지 못했습니다.

                <br><br>

                ${error.message}

            </div>
        `;
    }
}


/* =========================
   데이터 형식 정규화
========================= */

async function fetchJson(url) {

    const response =
        await fetch(
            url,
            {
                cache: "no-store"
            }
        );

    if (!response.ok) {

        throw new Error(
            `HTTP ${response.status}`
        );
    }

    return response.json();
}


// 모든 지표(관측치·백분위 보정값)가 들어 있는지 확인한다.
function hasAllSeries(payload) {

    if (!payload || !payload.data) return false;

    return INDICATORS.every(indicator => {

        const block = payload.data[indicator.id];
        const observations = block && block.observations;

        if (!Array.isArray(observations) || observations.length < 30) {
            return false;
        }

        return Boolean(block.calibration && Array.isArray(block.calibration.quantiles));
    });
}


// 기본 데이터에 빠진 지표는 마지막 완전 수집분(data-snapshot.json)으로 메운다.
function mergePayload(primary, snapshot) {

    if (!snapshot || !snapshot.data) return primary;

    const merged = Object.assign({}, snapshot, primary);

    merged.data = Object.assign({}, snapshot.data);

    for (const [id, block] of Object.entries(primary.data || {})) {
        const fallback = snapshot.data[id];
        if (!fallback) {
            merged.data[id] = block;
            continue;
        }
        merged.data[id] = Object.assign({}, fallback, block);
        if (!block.calibration && fallback.calibration) {
            merged.data[id].calibration = fallback.calibration;
        }
    }

    return merged;
}


/*
   data.json v2는 관측치를 ["YYYY-MM-DD", 값] 배열로 저장한다(전송량 절감).
   예전 형식({"date":…,"value":…})도 그대로 읽을 수 있게 맞춰 준다.
*/
function normalizeMarketData(payload) {

    if (!payload || typeof payload !== "object") {
        return payload;
    }

    const data = payload.data || {};

    for (const id of Object.keys(data)) {

        const block = data[id];
        if (!block || !Array.isArray(block.observations)) continue;

        block.observations = block.observations
            .map(item => {
                if (Array.isArray(item)) {
                    return { date: item[0], value: Number(item[1]) };
                }
                if (item && typeof item === "object") {
                    return { date: item.date, value: Number(item.value) };
                }
                return null;
            })
            .filter(item => item && item.date && Number.isFinite(item.value))
            .sort((a, b) => b.date.localeCompare(a.date));
    }

    return payload;
}


/* =========================
   시작
========================= */

document.addEventListener(
    "DOMContentLoaded",
    () => {
        loadData();
    }
);
