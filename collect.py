#!/usr/bin/env python3
"""market-crash-alert 데이터 수집기 (data.json schema 2).

수집 대상
  - FRED 6종 (HY OAS, CCC OAS, VIX, NFCI, 10Y-2Y, Sahm Rule) + 10Y-3M
  - FRED 단기 유동성 3종 (SOFR, IORB, IOER) — SOFR-IORB 스프레드 재료
  - CBOE 공식 CSV (VIX, VIX3M) — FRED보다 하루 빠른 종가
  - Yahoo Finance chart (^VIX, ^VIX3M) — 당일 종가 보강
  - Yahoo Finance chart (^MOVE) — 채권 변동성 지수 20년 일간 종가
  - Yahoo Finance chart (^VVIX) — VIX 변동성 지수(변동성의 변동성) 일간 종가
  - FRED 연준 순유동성 3종 (WALCL, WTREGEN, RRPONTSYD) — 13주 변화율 재료
  - FRED 투자등급 OAS(BAMLC0A0CM), 10년 실질금리(DFII10)
  - FRED USREC — NBER 공식 미국 경기침체 구간(최상위 recessions, 그래프 회색 음영 표시 전용·점수 미반영)
  - Yahoo Finance chart (^GSPC, KRE) — S&P 500 200일선 이격률, 지역은행 20일 변화율 재료
  - Yahoo Finance chart (HYG) — 하이일드 채권 ETF 20관측치 변화율(신용 시차 보완)
  - 파생: HY OAS 20관측치 변화, CCC-HY 격차, VIX 기간구조(VIX3M/VIX),
    SOFR-IORB 스프레드(bp)와 그 5관측치 이동평균,
    연준 순유동성(WALCL − TGA − ON RRP) 13관측치 변화율,
    S&P 500 200관측치 이격률(%), KRE 20관측치 변화율(%),
    HYG 20관측치 변화율(%), 10년 실질금리(DFII10) 20관측치 변화폭(%p)
  - MarketData.app 옵션 체인 (SPY·QQQ·HYG, 약 30일 월물):
    가중 풋/콜 비율(OPT_PCR)과 가중 25델타 풋/콜 IV 스큐(OPT_SKEW).
    과거 확정 세션만 조회한다(1크레딧/1,000 종목). MARKETDATA_API_KEY는
    환경변수로만 읽고 로그·URL·파일에 남기지 않는다.
  - Deribit BTC 변동성 지수(DVOL, 1D) — 표시 전용 참고(최상위 dvol, 위험지수·가중치 미반영).
    data 시리즈(payload_series)에 넣지 않는다.
  - Shadow v2 선행 비중 게이지 — 표시 전용 참고(최상위 shadowV2, 위험지수·가중치·알림 미반영).
    DFII10 63거래일 변화 + 연준 순유동성 13주 변화율을 2014년~ 분포 백분위로 바꿔 60:40 가중.
    data 시리즈(payload_series)에 넣지 않는다.
  - CBOE 일일 시장 통계(거래량 기준 Put/Call Ratio) — 표시 전용 참고(최상위 cboePcr, 위험지수·가중치 미반영).
    직전 수집일 다음 날부터 어제(ET)까지 평일 하루 1파일. 거래량 기준 TOTAL·INDEX·EQUITY 만 쓰고
    OI 기준 PCR 은 제외한다. 콜드 스타트 씨앗은 cboe_pcr_seed.json(2026년 247거래일).
    data 시리즈(payload_series)에 넣지 않는다.

설계 원칙
  - 지표 값이 실제로 바뀌지 않으면 data.json을 쓰지 않는다 (updated_at만 바뀌는 커밋 방지).
  - 한 소스가 실패하면 그 시리즈만 기존 data.json 값을 유지한다.
  - 백분위 보정값(calibration)은 긴 이력으로 먼저 계산하고, 저장 이력은 10년으로 자른다.

진단용 환경 변수 (기본값은 배포 동작을 바꾸지 않는다)
  - FRED_HISTORY_START=YYYY-MM-DD: 모든 FRED 시리즈를 그 날짜부터 받는다.
  - HISTORY_KEEP_YEARS=N: 저장 이력을 N년으로 늘린다(장기 백테스트용).
  - DATA_JSON_PATH=경로: 결과를 다른 파일에 쓴다(스냅숏은 쓰지 않는다).
  - OPTIONS_HISTORY_FILE=경로: 옵션 하방 헤지 지표의 과거 시드(백필) JSON을
    한 번 읽어 합친다. {"YYYY-MM-DD": {"pcr": 값, "skew": 값}} 형식.
"""

import bisect
import csv
import io
import json
import math
import os
import statistics
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

SCHEMA = 2
HISTORY_KEEP_YEARS = 10
CALIBRATION_YEARS = 20
TIMEOUT = 60
RETRIES = 3
USER_AGENT = "market-crash-alert/2.0 (+https://github.com/tommyoon007/market-crash-alert)"
QUANTILE_POINTS = [0.01, 0.05, 0.10, 0.25, 0.50, 0.75, 0.90, 0.95, 0.99]
MOMENTUM_STEPS = (5, 20)

# 이름, FRED ID, 그룹, 발표 주기(검증용 최대 지연일)
FRED_SERIES = [
    ("HY OAS", "BAMLH0A0HYM2", "credit", 6),
    ("CCC OAS", "BAMLH0A3HYC", "credit", 6),
    ("VIX", "VIXCLS", "market", 6),
    ("NFCI", "NFCI", "financial", 12),
    ("10Y - 2Y", "T10Y2Y", "recession", 6),
    ("Sahm Rule", "SAHMREALTIME", "recession", 75),
    ("10Y - 3M", "T10Y3M", "recession", 6),
    ("IG OAS", "BAMLC0A0CM", "credit", 6),
    ("10Y 실질금리", "DFII10", "financial", 6),
]

# 새로 넣은 지표는 가능한 한 긴 이력으로 받아 보정 구간을 넓힌다.
# (ICE BofA OAS는 FRED가 최근 3년만 제공하므로 IG OAS는 3년으로 잘린다.)
FRED_LONG_START = {
    "BAMLC0A0CM": "1996-01-01",
    "DFII10": "2003-01-01",
}

# 단기 유동성 스프레드 재료: (FRED ID, 요구 최소 관측치)
# IORB는 2021-07-29부터, IOER는 2021-07-28까지 제공되므로 둘을 이어 붙인다.
LIQUIDITY_SERIES = [
    ("SOFR", 100),
    ("IORB", 100),
    ("IOER", 100),
]
LIQUIDITY_SPREAD_MA = 5

CBOE_CSV = {
    "VIX": "https://cdn.cboe.com/api/global/us_indices/daily_prices/VIX_History.csv",
    "VIX3M": "https://cdn.cboe.com/api/global/us_indices/daily_prices/VIX3M_History.csv",
}

YAHOO_SYMBOLS = {
    "VIX": "%5EVIX",
    "VIX3M": "%5EVIX3M",
    "MOVE": "%5EMOVE",
    "VVIX": "%5EVVIX",
    "SP500": "%5EGSPC",
    "KRE": "KRE",
    "HYG": "HYG",
}
# MOVE는 2002년부터 일간 이력이 있으므로 보정에 쓸 만큼 긴 구간을 받는다.
MOVE_RANGE = "25y"
MOVE_MIN_OBSERVATIONS = 2000
# VVIX(VIX 옵션 기반 변동성의 변동성)는 2007년부터 일간 이력이 있으므로 긴 구간을 받는다.
VVIX_RANGE = "25y"
VVIX_MIN_OBSERVATIONS = 2000
# S&P 500은 200일선 계산에 1년치가 더 필요하고, KRE는 2006년 상장 이후 전 구간을 받는다.
SP500_RANGE = "25y"
SP500_200MA_WINDOW = 200
SP500_MIN_OBSERVATIONS = 2000
KRE_RANGE = "25y"
KRE_CHG_STEP = 20
KRE_MIN_OBSERVATIONS = 2000
# HYG(하이일드 채권 ETF)는 2007년 상장 이후 전 구간을 받는다.
# FRED HY OAS가 1~2영업일 늦게 나오는 시차를 당일 종가로 메우는 재료다.
HYG_RANGE = "25y"
HYG_CHG_STEP = 20
HYG_MIN_OBSERVATIONS = 2000

# MarketData.app 옵션 하방 헤지: (심볼, 가중치, IV 스큐 사용 여부). 하루 1회, 약 30일 월물 1개 만기.
# 만기 목록 조회(1크레딧) → 월물 만기 선택 → 그 만기 체인 조회(1크레딧/1,000 종목).
# HYG는 OTM 콜 호가가 비어(매수호가 0) 25델타 콜 IV를 믿기 어려워 스큐에서는 빼고
# PCR에만 반영한다.
OPTION_HEDGE_SYMBOLS = (("SPY", 0.40, True), ("QQQ", 0.35, True), ("HYG", 0.25, False))
OPTION_HEDGE_API = "https://api.marketdata.app/v1"
OPTION_HEDGE_MIN_DTE = 7
OPTION_HEDGE_MAX_DTE = 60
OPTION_HEDGE_TARGET_DTE = 30
OPTION_HEDGE_TARGET_DELTA = 0.25
OPTION_HEDGE_MIN_OI = 100
OPTION_HEDGE_IV_MIN = 0.03
OPTION_HEDGE_IV_MAX = 3.0
OPTION_HEDGE_MAX_CATCHUP = 5
OPTION_HEDGE_STALE_DAYS = 7

# 연준 순유동성 재료: FRED ID, 요구 최소 관측치(백만/십억 달러 단위가 섞여 있다).
# WALCL·WTREGEN은 백만 달러, RRPONTSYD는 십억 달러.
NET_LIQ_SERIES = [
    ("WALCL", 500),
    ("WTREGEN", 500),
    ("RRPONTSYD", 500),
]
NET_LIQ_STEP = 13
# 13관측치가 실제로 13주 간격일 때만 '13주 변화'로 인정한다(주 1회 지표 기준 91일).
# 한 주가 빠지면 98·105일이 될 수 있으므로 그만큼만 허용하고, 수년씩 ln 간격은 버린다.
NET_LIQ_MIN_SPAN_DAYS = 84
NET_LIQ_MAX_SPAN_DAYS = 105
# WALCL 기준일(주간)에 붙일 TGA·ON RRP 값의 허용 간격(일).
# 둘 다 주간 지표라 너무 넓게 잡으면 같은 주 값을 두 번 세게 되므로 짧게 둔다.
NET_LIQ_GAP_DAYS = {"WTREGEN": 3, "RRPONTSYD": 4}

# Deribit BTC 변동성 지수(DVOL, 1D) — 무료·키 불필요, 표시 전용 참고(점수 미반영).
# 45·65·80 경계는 DVOL 백테스트 구간(<45 / 45~65 / 65~80 / ≥80)과 같다.
DVOL_URL = "https://www.deribit.com/api/v2/public/get_volatility_index_data"
DVOL_START = "2021-01-01"   # DVOL 데이터 시작(2021-03-24) 전부터 요청해 전체 이력을 받는다
DVOL_PAGE_LIMIT = 10        # 1회 최대 1000개 → continuation 으로 과거를 이어 받는다 (약 3회)
DVOL_YEAR_DAYS = 365
DVOL_CHG7_DAYS = 7
DVOL_SURGE_PCT = 20.0       # 7일 +20% 이상 = 급등 배지
DVOL_ZONES = [
    {"level": 1, "key": "veryLow", "label": "매우 낮음", "min": None, "max": 40, "range": "<40"},
    {"level": 2, "key": "low", "label": "낮음", "min": 40, "max": 45, "range": "40~45"},
    {"level": 3, "key": "normal", "label": "보통", "min": 45, "max": 65, "range": "45~65"},
    {"level": 4, "key": "high", "label": "높음", "min": 65, "max": 80, "range": "65~80"},
    {"level": 5, "key": "extreme", "label": "극단", "min": 80, "max": None, "range": "≥80"},
]

# Shadow v2 (선행 비중 게이지) — 표시 전용 참고(위험지수·가중치·알림 미반영).
# 20년 백테스트(work/crash-20y-backtest/REPORT.md)에서 전·후반 10년을 모두 통과한 2지표 조합.
SHADOW_V2_START = "2014-01-01"     # 백분위 분포 기준 시작일(NET_LIQ 공식 이력이 2014년부터)
SHADOW_V2_DFII_STEP = 63           # DFII10 63거래일(3개월) 변화
SHADOW_V2_DFII_WEIGHT = 0.60
SHADOW_V2_LIQ_WEIGHT = 0.40
SHADOW_V2_ZONES = [
    {"level": 1, "key": "veryCalm", "label": "매우 안정", "min": None, "max": 25, "range": "<25"},
    {"level": 2, "key": "calm", "label": "안정", "min": 25, "max": 45, "range": "25~45"},
    {"level": 3, "key": "normal", "label": "보통", "min": 45, "max": 65, "range": "45~65"},
    {"level": 4, "key": "caution", "label": "주의", "min": 65, "max": 80, "range": "65~80"},
    {"level": 5, "key": "alert", "label": "경보", "min": 80, "max": None, "range": "≥80"},
]
# 주식·채권·현금 비중 예시(표시 전용 문구 · 절대 공식 아님).
SHADOW_V2_ALLOCATIONS = [
    {"maxLevel": 2, "label": "기본 공격 비중 유지", "stock": 75, "bond": 15, "cash": 10},
    {"maxLevel": 3, "label": "기본 비중 유지", "stock": 65, "bond": 20, "cash": 15},
    {"maxLevel": 4, "label": "방어 준비 — 현금·단기채 조금 확대", "stock": 55, "bond": 20, "cash": 25},
    {"maxLevel": 5, "label": "경보 — 조정 확률 2.3배 구간, 방어 강화", "stock": 45, "bond": 25, "cash": 30},
]
SHADOW_V2_ALLOCATION_NOTE = "예시 참고 가이드(점수 미반영·절대 공식 아님)"
# 백테스트 근거 수치(2014~2026, 63거래일 전방). 표시 문구·검증용으로만 저장한다.
SHADOW_V2_BACKTEST = {
    "period": "2014~2026",
    "lookaheadDays": 63,
    "corr63d": -0.29,
    "alertThreshold": "p80",
    "alertDropProb63d": 55.4,
    "baseDropProb63d": 24.0,
    "dropMultiple": 2.3,
    "alertFwd63d": 0.39,
    "baseFwd63d": 3.67,
    "falsePositivePct": 14.5,
}

# Shadow v2 카드 하단 '유동성 참고' 1줄 — 표시 전용(점수·등급·알림 미반영).
# 2014~2026 백테스트(work/shadow-v2-liquidity-backtest/REPORT.md)에서 유동성 4종이
# Shadow v2 적중률을 유의하게 올리지 못해(p≥0.13) 점수 가중치는 0% 그대로 두고 표시만 한다.
LIQUIDITY_NOTE_M2_SERIES = "M2SL"       # FRED M2 통화량(월간) → 전년 동월 대비 YoY(%)
LIQUIDITY_NOTE_NET_LIQ_STEP = 4         # 순유동성 4주(관측치 4개) 변화 ($B)
LIQUIDITY_NOTE_NET_LIQ_MIN_SPAN = 21    # 4관측치 간격 허용 범위(일)
LIQUIDITY_NOTE_NET_LIQ_MAX_SPAN = 42

# CBOE 일일 시장 통계(거래량 기준 Put/Call Ratio) — 무료·키 불필요, 표시 전용 참고(점수 미반영).
#   URL: https://cdn.cboe.com/data/us/options/market_statistics/daily/{YYYY-MM-DD}_daily_options
#   거래일 200(JSON, 4~8KB) · 주말·휴장일·미게시 403(AccessDenied). 미국장 마감 뒤 다음 날
#   02:20~02:35 UTC경 게시. OI 기준 PCR 은 2026년 내내 0.72~0.79로 거의 움직이지 않아 제외하고
#   거래량 기준 TOTAL · INDEX · EQUITY 3개만 쓴다.
#   구간은 2026년 247거래일 TOTAL 분포의 분위수(p5 0.73 / p25 0.82 / p75 0.94 / p95 1.03).
#   방향: 1 극단 공포(풋 쏠림 · 바닥 체크) ↔ 3 중립 ↔ 5 극단 납관(콜 쏠림 · 과열).
CBOE_PCR_URL = "https://cdn.cboe.com/data/us/options/market_statistics/daily/{date}_daily_options"
CBOE_PCR_TIMEOUT = 20
CBOE_PCR_HISTORY_KEEP = 300      # data.json 에 보관할 최근 거래일 수
CBOE_PCR_SEED_FILE = "cboe_pcr_seed.json"   # 콜드 스타트 씨앗(2026년 247거래일)
CBOE_PCR_LOOKBACK_DAYS = 14      # 직전 수집일 다음 날부터 훑어볼 최대 일수
CBOE_PCR_PCTILE_DAYS = 252       # 1년 백분위 분포(거래일 기준)
CBOE_PCR_ZONES = [
    {"level": 1, "key": "extremeFear", "label": "극단 공포", "min": 1.03, "max": None, "range": "≥1.03"},
    {"level": 2, "key": "fear", "label": "공포", "min": 0.94, "max": 1.03, "range": "0.94~1.03"},
    {"level": 3, "key": "neutral", "label": "중립", "min": 0.82, "max": 0.94, "range": "0.82~0.94"},
    {"level": 4, "key": "greed", "label": "낙관", "min": 0.73, "max": 0.82, "range": "0.73~0.82"},
    {"level": 5, "key": "extremeGreed", "label": "극단 낙관", "min": None, "max": 0.73, "range": "<0.73"},
]
CBOE_PCR_ZONE_SCALE = "극단 공포 ≥1.03 / 공포 0.94~1.03 / 중립 0.82~0.94 / 낙관 0.73~0.82 / 극단 낙관 <0.73"

# NBER 공식 미국 경기침체 구간 (FRED USREC 월간 0/1 → 연속 1 구간 [시작 YYYY-MM, 끝 YYYY-MM]).
# 그래프 배경 회색 음영·툴팁 표시 전용 — 점수식·가중치·등급·알림에 일절 반영하지 않는다.
# USREC 조회가 실패하면 data.json 의 직전 recessions, 그것도 없으면 아래 2026-12-30 기준
# 공식 구간(liquidity-radar/data/liquidity.json 과 동일)을 그대로 쓴다.
USREC_SERIES = "USREC"
USREC_FALLBACK = [
    ["1854-12", "1854-12"],
    ["1857-07", "1858-12"],
    ["1860-11", "1861-06"],
    ["1865-05", "1867-12"],
    ["1869-07", "1870-12"],
    ["1873-11", "1879-03"],
    ["1882-04", "1885-05"],
    ["1887-04", "1888-04"],
    ["1890-08", "1891-05"],
    ["1893-02", "1894-06"],
    ["1896-01", "1897-06"],
    ["1899-07", "1900-12"],
    ["1902-10", "1904-08"],
    ["1907-06", "1908-06"],
    ["1910-02", "1912-01"],
    ["1913-02", "1914-12"],
    ["1918-09", "1919-03"],
    ["1920-02", "1921-07"],
    ["1923-06", "1924-07"],
    ["1926-11", "1927-11"],
    ["1929-09", "1933-03"],
    ["1937-06", "1938-06"],
    ["1945-03", "1945-10"],
    ["1948-12", "1949-10"],
    ["1953-08", "1954-05"],
    ["1957-09", "1958-04"],
    ["1960-05", "1961-02"],
    ["1970-01", "1970-11"],
    ["1973-12", "1975-03"],
    ["1980-02", "1980-07"],
    ["1981-08", "1982-11"],
    ["1990-08", "1991-03"],
    ["2001-04", "2001-11"],
    ["2008-01", "2009-06"],
    ["2020-03", "2020-04"],
]


# --------------------------------------------------------------------------
# HTTP
# --------------------------------------------------------------------------

def http_get(url, headers=None, tries=RETRIES):
    last_error = None
    for attempt in range(tries):
        try:
            request = urllib.request.Request(
                url,
                headers={"User-Agent": USER_AGENT, **(headers or {})},
            )
            with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
                return response.read()
        except Exception as error:  # noqa: BLE001 - 소스별 실패를 모아서 처리한다
            last_error = error
            if attempt < tries - 1:
                time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"GET {url} 실패: {last_error}")


def to_float(raw):
    try:
        value = float(raw)
    except (TypeError, ValueError):
        return None
    if math.isnan(value) or math.isinf(value):
        return None
    return value


# --------------------------------------------------------------------------
# 소스별 수집: {date(ISO): value}
# --------------------------------------------------------------------------

def fetch_fred_api(series_id, api_key, start=None):
    query = {
        "series_id": series_id,
        "api_key": api_key,
        "file_type": "json",
        "sort_order": "asc",
    }
    if start:
        query["observation_start"] = start
    params = urllib.parse.urlencode(query)
    raw = http_get("https://api.stlouisfed.org/fred/series/observations?" + params)
    payload = json.loads(raw.decode("utf-8"))
    if not isinstance(payload, dict) or "observations" not in payload:
        raise RuntimeError(f"{series_id}: FRED 응답 형식 오류")
    series = {}
    for item in payload["observations"]:
        value = to_float(item.get("value"))
        if value is None:
            continue
        series[item["date"]] = value
    return series, "FRED API"


def fetch_fred(series_id, api_key, start=None):
    if api_key:
        try:
            return fetch_fred_api(series_id, api_key, start)
        except Exception as error:  # noqa: BLE001 - API 실패 시 공개 CSV로 대체
            print(f"[WARN] FRED API 실패({series_id}): {error} → fredgraph CSV로 재시도")

    url = f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={series_id}"
    if start:
        url += f"&cosd={start}"
    raw = http_get(url)
    text = raw.decode("utf-8-sig")
    reader = csv.reader(io.StringIO(text))
    rows = list(reader)
    if len(rows) < 2:
        raise RuntimeError(f"{series_id}: fredgraph CSV 형식 오류")
    value_column = 1
    header = rows[0]
    for index, column in enumerate(header):
        if column.strip() == series_id:
            value_column = index
            break
    series = {}
    for row in rows[1:]:
        if len(row) <= value_column:
            continue
        day = row[0].strip()
        value = to_float(row[value_column].strip())
        if not day or value is None:
            continue
        series[day] = value
    return series, "FRED fredgraph CSV"


def fetch_cboe(name):
    raw = http_get(CBOE_CSV[name])
    text = raw.decode("utf-8-sig")
    reader = csv.reader(io.StringIO(text))
    rows = list(reader)
    if not rows:
        raise RuntimeError(f"CBOE {name}: 빈 CSV")
    header = [cell.strip().upper() for cell in rows[0]]
    try:
        close_index = header.index("CLOSE")
    except ValueError:
        close_index = 4
    series = {}
    for row in rows[1:]:
        if len(row) <= close_index:
            continue
        try:
            day = datetime.strptime(row[0].strip(), "%m/%d/%Y").date().isoformat()
        except ValueError:
            continue
        value = to_float(row[close_index].strip())
        if value is None:
            continue
        series[day] = value
    return series, "CBOE CSV"


def fetch_yahoo(name, rng="3mo"):
    symbol = YAHOO_SYMBOLS[name]
    url = (
        f"https://query1.finance.yahoo.com/v8/finance/chart/{symbol}"
        f"?range={rng}&interval=1d"
    )
    payload = json.loads(http_get(url).decode("utf-8"))
    result = (payload.get("chart") or {}).get("result") or []
    if not result:
        raise RuntimeError(f"Yahoo {name}: 결과 없음")
    block = result[0]
    timestamps = block.get("timestamp") or []
    quote = ((block.get("indicators") or {}).get("quote") or [{}])[0]
    closes = quote.get("close") or []
    series = {}
    for stamp, close in zip(timestamps, closes):
        value = to_float(close)
        if value is None:
            continue
        moment = datetime.fromtimestamp(int(stamp), tz=timezone.utc)
        if not session_closed(moment):
            continue
        series[moment.date().isoformat()] = value
    return series, f"Yahoo {symbol}"


def session_closed(moment):
    """그 날짜의 미국장이 끝난 뒤인가.

    Yahoo 일봉의 마지막 봉은 장중에 현재가로 계속 바뀝니다. 확정 종가가 아닌
    값을 종가처럼 저장하지 않도록, 같은 날짜 21:30 UTC(16:00 EST, 서머타임이면
    그보다 1시간 이르게 마감) 이후에만 그 봉을 인정합니다.
    """
    day = moment.date()
    close_time = datetime(day.year, day.month, day.day, 21, 30, tzinfo=timezone.utc)
    return datetime.now(timezone.utc) >= close_time


# --------------------------------------------------------------------------
# MarketData.app 옵션 체인 (SPY·QQQ·HYG 하방 헤지)
# --------------------------------------------------------------------------

def marketdata_get(path, api_key, tries=3):
    """MarketData.app GET → (status, payload). 키는 Authorization 헤더에만 싣는다.

    상태 203은 지연 데이터 정상 응답이다. 402(아직 미공개·기간 제한)는 그대로 돌려준다.
    """
    url = OPTION_HEDGE_API + path
    last_error = None
    for attempt in range(tries):
        try:
            request = urllib.request.Request(
                url,
                headers={
                    "Authorization": "Bearer " + api_key,
                    "Accept": "application/json",
                    "User-Agent": USER_AGENT,
                },
            )
            with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
                payload = json.loads(response.read().decode("utf-8"))
                return response.status, payload
        except urllib.error.HTTPError as error:
            body = error.read()
            try:
                payload = json.loads(body.decode("utf-8"))
            except ValueError:
                payload = {"s": "error", "errmsg": body[:200].decode("utf-8", "replace")}
            if error.code == 429:
                wait = error.headers.get("Retry-After")
                try:
                    wait = float(wait)
                except (TypeError, ValueError):
                    wait = 2.0 * (attempt + 1)
                last_error = RuntimeError(f"429 {payload.get('errmsg')}")
                time.sleep(min(max(wait, 1.0), 30.0))
                continue
            return error.code, payload
        except Exception as error:  # noqa: BLE001 - 소스별 실패를 모아서 처리한다
            last_error = error
            if attempt < tries - 1:
                time.sleep(1.5 * (attempt + 1))
    return 0, {"s": "error", "errmsg": str(last_error)}


def is_monthly_expiration(day):
    """셋째 주 목/금(휴장일이면 목요일) 만기를 월물로 본다."""
    try:
        moment = date.fromisoformat(str(day))
    except ValueError:
        return False
    return 15 <= moment.day <= 21 and moment.weekday() in (3, 4)


def select_option_expiration(expirations, day):
    """약 30일(7~60일) 뒤 월물 만기를 고른다. 0DTE·당일 만기는 아예 제외한다."""
    reference = date.fromisoformat(day)
    candidates = []
    for item in expirations or []:
        try:
            moment = date.fromisoformat(str(item))
        except ValueError:
            continue
        dte = (moment - reference).days
        if OPTION_HEDGE_MIN_DTE <= dte <= OPTION_HEDGE_MAX_DTE:
            candidates.append((str(item), dte, is_monthly_expiration(item)))
    if not candidates:
        return None
    monthly = [item for item in candidates if item[2]]
    pool = monthly or candidates
    pool.sort(key=lambda item: (abs(item[1] - OPTION_HEDGE_TARGET_DTE), item[1]))
    return pool[0][0], pool[0][1]


def option_chain_stats(chain):
    """한 종목·한 만기 체인 → 풋/콜 비율(PCR, OI 기준)과 25델타 IV 스큐(%p).

    스큐 = (25델타 풋 IV − 25델타 콜 IV) × 100. 풋이 더 비싸게 거래될수록
    하방 헤지 수요가 크다는 뜻이다. 유동성이 얇은 행사가의 이상 IV를 거르기 위해
    IV 범위(3~300%), 매수호가 존재, 미결제약정(OI) 100 이상인 계약만 먼저 쓰고
    없으면 OI 1 이상으로 한 번만 완화한다. HYG는 호출부에서 스큐 계산에 쓰지 않는다.
    """
    if not isinstance(chain, dict) or not isinstance(chain.get("optionSymbol"), list):
        raise RuntimeError("체인 응답 형식 오류")
    count = len(chain["optionSymbol"])
    column = lambda key: chain.get(key) or [None] * count  # noqa: E731
    sides = chain.get("side") or [None] * count
    strikes = column("strike")
    open_interest = column("openInterest")
    ivs = column("iv")
    deltas = column("delta")
    bids = column("bid")
    asks = column("ask")
    spot = to_float((column("underlyingPrice") or [None])[0])
    if not spot or spot <= 0:
        raise RuntimeError("기초자산 가격 없음")

    legs = []
    for index in range(count):
        strike = to_float(strikes[index])
        oi = to_float(open_interest[index]) or 0.0
        iv = to_float(ivs[index])
        bid = to_float(bids[index]) or 0.0
        ask = to_float(asks[index]) or 0.0
        delta = to_float(deltas[index])
        legs.append({
            "side": str(sides[index]).lower(),
            "strike": strike,
            "oi": oi,
            "iv": iv,
            "bid": bid,
            "ask": ask,
            "delta": delta,
            "spot": spot,
        })

    call_oi = sum(leg["oi"] for leg in legs if leg["side"] == "call")
    put_oi = sum(leg["oi"] for leg in legs if leg["side"] == "put")
    pcr = put_oi / call_oi if call_oi > 0 else None

    def usable(leg, min_oi):
        if leg["strike"] is None or leg["iv"] is None:
            return False
        if not (OPTION_HEDGE_IV_MIN <= leg["iv"] <= OPTION_HEDGE_IV_MAX):
            return False
        if leg["oi"] < min_oi:
            return False
        return leg["bid"] > 0 and leg["ask"] >= leg["bid"]

    def wing(side, want_delta, moneyness_limit, min_oi):
        pool = [
            leg for leg in legs
            if leg["side"] == side
            and usable(leg, min_oi)
            and leg["delta"] is not None
            and 0.08 <= abs(leg["delta"]) <= 0.45
            and ((side == "put" and leg["strike"] < spot * moneyness_limit)
                 or (side == "call" and leg["strike"] > spot * moneyness_limit))
        ]
        if not pool:
            return None
        return min(pool, key=lambda leg: (abs(abs(leg["delta"]) - want_delta), abs(leg["strike"] - spot)))

    put_leg = wing("put", OPTION_HEDGE_TARGET_DELTA, 0.995, OPTION_HEDGE_MIN_OI) or wing(
        "put", OPTION_HEDGE_TARGET_DELTA, 0.995, 1
    )
    call_leg = wing("call", OPTION_HEDGE_TARGET_DELTA, 1.005, OPTION_HEDGE_MIN_OI) or wing(
        "call", OPTION_HEDGE_TARGET_DELTA, 1.005, 1
    )

    skew = None
    if put_leg and call_leg:
        skew = (put_leg["iv"] - call_leg["iv"]) * 100.0
        # 비정상 IV(데이터 오류)는 스큐로 쓰지 않는다.
        if abs(skew) > 25.0:
            skew = None

    return {
        "spot": spot,
        "pcr": pcr,
        "skew": skew,
        "put_oi": put_oi,
        "call_oi": call_oi,
        "put_leg": put_leg,
        "call_leg": call_leg,
    }


def fetch_option_hedge_for_day(day, api_key, delay=0.25):
    """하루치(SPY·QQQ·HYG) 옵션 하방 헤지 지표 → {"pcr", "skew", "detail"} 또는 None.

    만기 목록 조회(1크레딧) → 월물 만기 선택 → 그 만기 체인 조회(1크레딧/1,000 종목).
    아직 공개되지 않은 세션은 402(0크레딧)이므로 None을 돌려준다.
    """
    per_symbol = []
    errors = []
    for symbol, weight, use_skew in OPTION_HEDGE_SYMBOLS:
        status, payload = marketdata_get(
            f"/options/expirations/{symbol}/?date={day}", api_key
        )
        if status not in (200, 203):
            message = str((payload or {}).get("errmsg") or payload)[:160]
            if status == 402 and "fully-closed" in message:
                print(f"[INFO] 옵션 체인 {day} 아직 공개 전: {message}")
                return None
            errors.append(f"{symbol} 만기 조회 {status}: {message}")
            continue
        expirations = (payload or {}).get("expirations") or []
        selected = select_option_expiration(expirations, day)
        if not selected:
            errors.append(f"{symbol}: {day} 기준 7~60일 만기 없음")
            continue
        expiration, dte = selected
        time.sleep(delay)
        status, chain = marketdata_get(
            f"/options/chain/{symbol}/?date={day}&expiration={expiration}", api_key
        )
        time.sleep(delay)
        if status not in (200, 203):
            message = str((chain or {}).get("errmsg") or chain)[:160]
            if status == 402 and "fully-closed" in message:
                print(f"[INFO] 옵션 체인 {day} 아직 공개 전: {message}")
                return None
            errors.append(f"{symbol} 체인 조회 {status}: {message}")
            continue
        try:
            stats = option_chain_stats(chain)
        except Exception as error:  # noqa: BLE001
            errors.append(f"{symbol} 체인 계산 실패: {error}")
            continue
        if stats["pcr"] is None and stats["skew"] is None:
            errors.append(f"{symbol}: 유효한 옵션 값 없음")
            continue
        per_symbol.append({
            "symbol": symbol,
            "weight": weight,
            "use_skew": use_skew,
            "expiration": expiration,
            "dte": dte,
            "pcr": stats["pcr"],
            "skew": stats["skew"] if use_skew else None,
        })

    if not per_symbol:
        if errors:
            print(f"[WARN] 옵션 하방 헤지 {day} 실패: {'; '.join(errors)}")
        return None

    pcr_items = [item for item in per_symbol if item["pcr"] is not None]
    skew_items = [item for item in per_symbol if item["use_skew"] and item["skew"] is not None]
    pcr = None
    skew = None
    if pcr_items:
        weight_sum = sum(item["weight"] for item in pcr_items)
        pcr = sum(item["weight"] * item["pcr"] for item in pcr_items) / weight_sum
    if skew_items:
        weight_sum = sum(item["weight"] for item in skew_items)
        skew = sum(item["weight"] * item["skew"] for item in skew_items) / weight_sum

    detail = ", ".join(
        f"{item['symbol']} PCR {item['pcr']:.2f}·스큐 {item['skew']:.1f}%p({item['expiration']}, {item['dte']}일)"
        if item["pcr"] is not None and item["skew"] is not None
        else (
            f"{item['symbol']} PCR {item['pcr']:.2f}({item['expiration']}, {item['dte']}일)"
            if item["pcr"] is not None and not item["use_skew"]
            else f"{item['symbol']} 일부 값 누락"
        )
        for item in per_symbol
    )
    if pcr is not None and skew is not None:
        print(
            f"[옵션] {day}: 가중 PCR {pcr:.3f}, 가중 스큐 {skew:.2f}%p "
            f"({len(per_symbol)}종목) — {detail}"
        )
    else:
        print(f"[옵션] {day}: 일부 지표만 계산됨 — {detail}")
    if errors:
        print(f"[WARN] 옵션 일부 실패 {day}: {'; '.join(errors)}")
    return {"pcr": pcr, "skew": skew, "detail": per_symbol}


def load_option_seed(path):
    if not path:
        return {}
    try:
        with open(path, encoding="utf-8") as handle:
            payload = json.load(handle)
    except (OSError, ValueError) as error:
        print(f"[WARN] 옵션 시드 파일을 읽지 못했습니다({path}): {error}")
        return {}
    if not isinstance(payload, dict):
        return {}
    seed = {}
    for day, item in payload.items():
        if not isinstance(item, dict):
            continue
        pcr = to_float(item.get("pcr"))
        skew = to_float(item.get("skew"))
        if pcr is None and skew is None:
            continue
        seed[str(day)] = {"pcr": pcr, "skew": skew}
    return seed


def collect_option_hedge(existing, collected, sources, warnings, api_key, seed):
    """옵션 하방 헤지 지표(OPT_PCR·OPT_SKEW)를 모아 collected에 넣는다.

    - 기존 data.json 값과 시드(백필)를 바탕으로, 마지막 관측일 뒤에 빠진 거래일만
      다시 받는다(최대 OPTION_HEDGE_MAX_CATCHUP일).
    - 키가 없거나 API가 실패하면 기존 값을 그대로 유지하고 경고만 남긴다.
    """
    pcr_series = dict(existing_series(existing, "OPT_PCR"))
    skew_series = dict(existing_series(existing, "OPT_SKEW"))
    seeded = 0
    for day, item in (seed or {}).items():
        if item.get("pcr") is not None and day not in pcr_series:
            pcr_series[day] = item["pcr"]
            seeded += 1
        if item.get("skew") is not None and day not in skew_series:
            skew_series[day] = item["skew"]
    if seeded:
        print(f"[옵션] 백필 시드 {seeded}일치를 합쳤습니다.")

    if not api_key:
        warnings.append("MARKETDATA_API_KEY 없음: 옵션 하방 헤지 지표는 기존 값 유지")
        print("[WARN] MARKETDATA_API_KEY 없음 → 옵션 하방 헤지 지표는 기존 값 유지")
    else:
        calendar = sorted(set(collected.get("SP500") or {}) | set(collected.get("KRE") or {}))
        if not calendar:
            calendar = sorted(collected.get("HYG") or collected.get("VIXCLS") or {})
        today = datetime.now(timezone.utc).date().isoformat()
        calendar = [day for day in calendar if day <= today]
        latest_option = max(pcr_series) if pcr_series else None
        if latest_option:
            targets = [day for day in calendar if day > latest_option][-OPTION_HEDGE_MAX_CATCHUP:]
        else:
            targets = calendar[-1:]
        if not targets:
            print(f"[옵션] 새로 받을 거래일 없음 (최신 옵션 관측일 {latest_option})")
        for day in targets:
            try:
                result = fetch_option_hedge_for_day(day, api_key)
            except Exception as error:  # noqa: BLE001
                warnings.append(f"옵션 하방 헤지 {day} 수집 실패({error})")
                print(f"[WARN] 옵션 하방 헤지 {day} 수집 실패: {error}")
                continue
            if not result:
                continue
            if result["pcr"] is not None:
                pcr_series[day] = result["pcr"]
            if result["skew"] is not None:
                skew_series[day] = result["skew"]

    if pcr_series:
        collected["OPT_PCR"] = pcr_series
        sources["OPT_PCR"] = (
            "MarketData.app 파생 (SPY·QQQ·HYG 가중 풋/콜 OI 비율, 약 30일 월물)"
        )
    if skew_series:
        collected["OPT_SKEW"] = skew_series
        sources["OPT_SKEW"] = (
            "MarketData.app 파생 (SPY·QQQ·HYG 가중 25델타 풋−콜 IV 스큐, %p)"
        )
    if not pcr_series:
        warnings.append("OPT_PCR 값 없음")
    if not skew_series:
        warnings.append("OPT_SKEW 값 없음")
    return pcr_series, skew_series


# --------------------------------------------------------------------------
# 보정 통계
# --------------------------------------------------------------------------

def quantile(sorted_values, probability):
    if not sorted_values:
        return None
    if len(sorted_values) == 1:
        return sorted_values[0]
    position = probability * (len(sorted_values) - 1)
    lower = int(math.floor(position))
    upper = min(lower + 1, len(sorted_values) - 1)
    weight = position - lower
    return sorted_values[lower] * (1 - weight) + sorted_values[upper] * weight


def build_calibration(series, label):
    """긴 이력(최대 20년)으로 백분위·변화량 통계를 만든다."""
    if not series:
        return None
    days = sorted(series)
    cutoff = None
    if len(days) > 1:
        last = date.fromisoformat(days[-1])
        cutoff = (last - timedelta(days=int(365.25 * CALIBRATION_YEARS))).isoformat()
    window = [day for day in days if cutoff is None or day >= cutoff]
    values = [series[day] for day in window]
    if len(values) < 30:
        return None
    ordered = sorted(values)
    quantiles = [
        [probability, round(quantile(ordered, probability), 4)]
        for probability in QUANTILE_POINTS
    ]
    changes = {}
    for step in MOMENTUM_STEPS:
        if len(window) <= step + 30:
            continue
        diffs = [
            series[window[index]] - series[window[index - step]]
            for index in range(step, len(window))
        ]
        changes[str(step)] = {
            "mean": round(statistics.fmean(diffs), 4),
            "std": round(statistics.pstdev(diffs), 4),
        }
    return {
        "window_start": window[0],
        "window_end": window[-1],
        "count": len(window),
        "min": round(ordered[0], 4),
        "max": round(ordered[-1], 4),
        "quantiles": quantiles,
        "change": changes,
        "note": None if len(window) >= 2500 else f"{label}: {len(window)}개 관측치로 보정",
    }


# --------------------------------------------------------------------------
# 파생 지표
# --------------------------------------------------------------------------

def derived_change(series, step):
    days = sorted(series)
    if len(days) <= step:
        return {}
    return {
        days[index]: series[days[index]] - series[days[index - step]]
        for index in range(step, len(days))
    }


def derived_spread(left, right):
    return {
        day: left[day] - right[day]
        for day in sorted(set(left) & set(right))
    }


def derived_ratio(top, bottom):
    result = {}
    for day in sorted(set(top) & set(bottom)):
        if bottom[day]:
            result[day] = top[day] / bottom[day]
    return result


def derived_spread_bp(left, right, scale=100):
    """두 금리(%)의 차이를 bp 단위로. 공통 거래일에만 만든다."""
    return {
        day: (left[day] - right[day]) * scale
        for day in sorted(set(left) & set(right))
    }


def value_on_or_before(days, series, day, max_gap_days):
    """day 당일 또는 그 이전 max_gap_days 이내의 최신 관측치 날짜를 찾는다."""
    index = bisect.bisect_right(days, day) - 1
    if index < 0:
        return None
    found = days[index]
    if (date.fromisoformat(day) - date.fromisoformat(found)).days > max_gap_days:
        return None
    return found


def derived_net_liquidity(walcl, tga, rrp):
    """연준 순유동성($B)과 그 13관측치 변화율(%)을 만든다.

    WALCL(백만 달러)·WTREGEN(백만 달러)은 1000으로 나눠 십억 달러로 맞추고,
    RRPONTSYD(십억 달러)를 그대로 뺀다. 주간 지표(WALCL) 날짜를 기준으로
    TGA는 3일, ON RRP는 4일 이내의 값을 붙인다.
    """
    tga_days = sorted(tga)
    rrp_days = sorted(rrp)
    levels = {}
    for day in sorted(walcl):
        tga_day = value_on_or_before(tga_days, tga, day, NET_LIQ_GAP_DAYS["WTREGEN"])
        rrp_day = value_on_or_before(rrp_days, rrp, day, NET_LIQ_GAP_DAYS["RRPONTSYD"])
        if not tga_day or not rrp_day:
            continue
        levels[day] = (walcl[day] - tga[tga_day]) / 1000.0 - rrp[rrp_day]

    days = sorted(levels)
    changes = {}
    for index in range(NET_LIQ_STEP, len(days)):
        base_day = days[index - NET_LIQ_STEP]
        span = (date.fromisoformat(days[index]) - date.fromisoformat(base_day)).days
        if span < NET_LIQ_MIN_SPAN_DAYS or span > NET_LIQ_MAX_SPAN_DAYS:
            continue
        base = levels[base_day]
        # 기준값이 0에 가까우면 변화율이 폭주하므로 계산하지 않는다.
        if abs(base) < 1.0:
            continue
        changes[days[index]] = (levels[days[index]] - base) / abs(base) * 100.0
    return levels, changes


def derived_moving_average(series, window):
    """관측치 기준 최근 window개 이동평균. 달력일이 아니라 거래일 순서로 센다."""
    days = sorted(series)
    if len(days) < window:
        return {}
    return {
        days[index]: statistics.fmean(
            series[days[order]]
            for order in range(index - window + 1, index + 1)
        )
        for index in range(window - 1, len(days))
    }


def derived_gap_to_average(series, window):
    """종가가 window개 이동평균에서 몇 % 떨어져 있는지. (종가/이평선 - 1) * 100.

    이평선 아래로 깊게 빠질수록 큰 음수가 된다.
    """
    days = sorted(series)
    if len(days) < window:
        return {}
    result = {}
    for index in range(window - 1, len(days)):
        average = statistics.fmean(
            series[days[order]]
            for order in range(index - window + 1, index + 1)
        )
        if average:
            result[days[index]] = (series[days[index]] / average - 1) * 100.0
    return result


def derived_pct_change(series, step):
    """관측치 step개 전 대비 변화율(%). 주가처럼 단위가 큰 시계열에 쓴다."""
    days = sorted(series)
    if len(days) <= step:
        return {}
    result = {}
    for index in range(step, len(days)):
        base = series[days[index - step]]
        if base:
            result[days[index]] = (series[days[index]] / base - 1) * 100.0
    return result


# --------------------------------------------------------------------------
# 조립
# --------------------------------------------------------------------------

def load_existing(path):
    try:
        with open(path, encoding="utf-8") as handle:
            payload = json.load(handle)
    except (OSError, ValueError):
        return None
    if not isinstance(payload, dict) or not isinstance(payload.get("data"), dict):
        return None
    return payload


def existing_series(existing, series_id):
    if not existing:
        return {}
    block = existing.get("data", {}).get(series_id)
    if not isinstance(block, dict):
        return {}
    observations = block.get("observations") or []
    result = {}
    for item in observations:
        if isinstance(item, list) and len(item) == 2:
            day, value = item
        elif isinstance(item, dict):
            day, value = item.get("date"), item.get("value")
        else:
            continue
        number = to_float(value)
        if day and number is not None:
            result[day] = number
    return result


def trim(series, cutoff):
    return {day: value for day, value in series.items() if day >= cutoff}


# --------------------------------------------------------------------------
# BTC 변동성 지수 (Deribit DVOL) — 표시 전용 참고(위험지수·가중치 미반영)
# --------------------------------------------------------------------------

def fetch_dvol_history():
    """Deribit DVOL 일별 종가 전체 이력. [[date, close], ...] (오래된 순)."""
    start_ms = int(datetime.fromisoformat(DVOL_START).replace(tzinfo=timezone.utc).timestamp() * 1000)
    end_ms = int(time.time() * 1000)
    by_date = {}

    for _ in range(DVOL_PAGE_LIMIT):
        query = urllib.parse.urlencode({
            "currency": "BTC",
            "resolution": "1D",
            "start_timestamp": start_ms,
            "end_timestamp": end_ms,
        })
        payload = json.loads(http_get(DVOL_URL + "?" + query).decode("utf-8"))
        if payload.get("error"):
            raise RuntimeError(f"Deribit error: {payload.get('error')}")

        result = payload.get("result") or {}
        rows = result.get("data") or []
        for row in rows:
            try:
                stamp, close = int(row[0]), float(row[4])
            except (TypeError, ValueError, IndexError):
                continue
            if close <= 0:
                continue
            day = datetime.fromtimestamp(stamp / 1000, timezone.utc).date().isoformat()
            by_date[day] = close

        continuation = result.get("continuation")
        if not rows or not continuation:
            break
        # Deribit 의 continuation 은 다음(과거) 페이지의 end_timestamp 로 그대로 넘긴다.
        end_ms = int(continuation)
        if end_ms <= start_ms:
            break
        time.sleep(0.3)

    if len(by_date) < 30:
        raise RuntimeError(f"DVOL 행이 너무 적습니다: {len(by_date)}")
    return [[day, by_date[day]] for day in sorted(by_date)]


def dvol_zone(value):
    """DVOL 값을 5단계 구간(매우 낮음 <40 / 낮음 40~45 / 보통 45~65 / 높음 65~80 / 극단 ≥80)에 맞춘다."""
    for zone in DVOL_ZONES:
        low, high = zone["min"], zone["max"]
        if (low is None or value >= low) and (high is None or value < high):
            return zone
    return DVOL_ZONES[-1]


def build_dvol():
    """Deribit DVOL 로 표시 전용 dvol 객체를 만든다. 실패하면 None."""
    rows = None
    last_error = None
    for attempt in range(1, RETRIES + 1):
        try:
            rows = fetch_dvol_history()
            break
        except Exception as error:  # noqa: BLE001 - DVOL 실패가 전체 수집을 막지 않는다
            last_error = error
            print(f"[WARN] DVOL 수집 실패 ({attempt}/{RETRIES}): {error}")
            time.sleep(1.5 * attempt)
    if not rows:
        print(f"[WARN] DVOL 수집 실패: {last_error}")
        return None

    latest_date = rows[-1][0]
    close = float(rows[-1][1])
    closes = [float(value) for _, value in rows]

    # 7일 전: 기준일보다 7일 이상 앞선 날 중 가장 가까운 날(그 날짜의 종가)
    anchor = (date.fromisoformat(latest_date) - timedelta(days=DVOL_CHG7_DAYS)).isoformat()
    ref = None
    for day, value in rows:
        if day <= anchor:
            ref = (day, float(value))
        else:
            break
    chg7 = ((close / ref[1] - 1.0) * 100.0) if (ref and ref[1] > 0) else None

    def percentile(values):
        if not values:
            return None
        return round(sum(1 for v in values if v <= close) / len(values) * 100.0, 1)

    zone = dvol_zone(close)
    year_values = closes[-DVOL_YEAR_DAYS:]
    prev = (rows[-2][0], float(rows[-2][1])) if len(rows) > 1 else None

    return {
        "date": latest_date,
        "close": round(close, 1),
        "chg7Pct": round(chg7, 1) if chg7 is not None else None,
        "chg7From": ({"date": ref[0], "close": round(ref[1], 1)} if ref else None),
        "pctile1y": percentile(year_values),
        "pctileAll": percentile(closes),
        "zone": zone["label"],
        "zoneLevel": zone["level"],
        "zoneKey": zone["key"],
        "zoneRange": zone["range"],
        "zoneScale": "매우 낮음 <40 / 낮음 40~45 / 보통 45~65 / 높음 65~80 / 극단 ≥80",
        "prevDate": prev[0] if prev else None,
        "prevClose": round(prev[1], 1) if prev else None,
        "historyDays": len(rows),
        "historyFrom": rows[0][0],
        "yearHigh": round(max(year_values), 1),
        "yearLow": round(min(year_values), 1),
        "surge": bool(chg7 is not None and chg7 >= DVOL_SURGE_PCT),
        "source": "Deribit BTC Volatility Index (DVOL, 1D)",
        "updatedAt": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
    }


def dvol_comparable(obj):
    """updatedAt·carriedOver 를 뺀 비교용 사본(값이 같으면 파일을 다시 쓰지 않는다)."""
    if not isinstance(obj, dict):
        return obj
    return {key: value for key, value in obj.items() if key not in ("updatedAt", "carriedOver")}


def shadow_v2_zone(score):
    """Shadow v2 점수를 5단계 구간(1 매우 안정 ~ 5 경보)에 맞춘다."""
    for zone in SHADOW_V2_ZONES:
        low, high = zone["min"], zone["max"]
        if (low is None or score >= low) and (high is None or score < high):
            return zone
    return SHADOW_V2_ZONES[-1]


def shadow_v2_allocation(level):
    for guide in SHADOW_V2_ALLOCATIONS:
        if level <= guide["maxLevel"]:
            return guide
    return SHADOW_V2_ALLOCATIONS[-1]


def percentile_rank(values, current):
    """분포에서 current 이하 값의 비율(0~100)."""
    if not values or current is None:
        return None
    below = sum(1 for value in values if value <= current)
    return round(below / len(values) * 100.0, 1)


def shadow_v2_comparable(obj):
    """updatedAt·carriedOver 를 뺀 비교용 사본(값이 같으면 파일을 다시 쓰지 않는다)."""
    if not isinstance(obj, dict):
        return obj
    return {key: value for key, value in obj.items() if key not in ("updatedAt", "carriedOver")}


def derived_m2_yoy(series):
    """월간 M2SL → 최신월 전년 동월 대비 YoY(%). 실패하면 None."""
    if not series:
        return None
    months = {}
    for day, value in series.items():
        try:
            parsed = date.fromisoformat(day)
        except (TypeError, ValueError):
            continue
        months[(parsed.year, parsed.month)] = (day, value)
    if not months:
        return None
    year, month = max(months)
    base = months.get((year - 1, month))
    latest_day, latest_value = months[(year, month)]
    if not base or not base[1]:
        return None
    return {"m2Date": latest_day, "m2YoyPct": round((latest_value / base[1] - 1.0) * 100.0, 2)}


def build_liquidity_note(sofr_ma5, net_liq_levels, m2_series, previous=None):
    """Shadow v2 카드 하단 '유동성 참고' 1줄 — 표시 전용(점수·등급·알림 미반영).

    SOFR−IORB MA5(bp) · NET_LIQ 4주 변화($B) · M2 YoY(%) 세 값만 담는다.
    score·zone·allocationGuide 를 다 만든 뒤 따로 붙이는 필드라 점수 계산에는 쓰이지 않는다.
    이번 실행에서 못 만든 값은 직전 liquidityNote 값을 그대로 이어 쓴다.
    """
    previous = previous if isinstance(previous, dict) else {}
    note = {}
    if sofr_ma5:
        day = max(sofr_ma5)
        note["sofrDate"] = day
        note["sofrIorBMa5Bp"] = round(sofr_ma5[day], 1)
    elif previous.get("sofrIorBMa5Bp") is not None:
        note["sofrDate"] = previous.get("sofrDate")
        note["sofrIorBMa5Bp"] = previous.get("sofrIorBMa5Bp")
        note["sofrCarriedOver"] = True

    if net_liq_levels:
        days = sorted(net_liq_levels)
        if len(days) > LIQUIDITY_NOTE_NET_LIQ_STEP:
            last_day = days[-1]
            base_day = days[-1 - LIQUIDITY_NOTE_NET_LIQ_STEP]
            span = (date.fromisoformat(last_day) - date.fromisoformat(base_day)).days
            if LIQUIDITY_NOTE_NET_LIQ_MIN_SPAN <= span <= LIQUIDITY_NOTE_NET_LIQ_MAX_SPAN:
                note["netLiqDate"] = last_day
                note["netLiq4wB"] = round(net_liq_levels[last_day] - net_liq_levels[base_day], 1)
    if "netLiq4wB" not in note and previous.get("netLiq4wB") is not None:
        note["netLiqDate"] = previous.get("netLiqDate")
        note["netLiq4wB"] = previous.get("netLiq4wB")
        note["netLiqCarriedOver"] = True

    m2 = derived_m2_yoy(m2_series) if m2_series else None
    if m2:
        note.update(m2)
    elif previous.get("m2YoyPct") is not None:
        note["m2Date"] = previous.get("m2Date")
        note["m2YoyPct"] = previous.get("m2YoyPct")
        note["m2CarriedOver"] = True

    if not any(key in note for key in ("sofrIorBMa5Bp", "netLiq4wB", "m2YoyPct")):
        return None
    dates = [note.get("sofrDate"), note.get("netLiqDate"), note.get("m2Date")]
    note["asOf"] = max(d for d in dates if d)
    note["source"] = "FRED (SOFR−IORB 5관측치 평균 · WALCL−WTREGEN−RRPONTSYD 4주 변화 · M2SL 전년 동월 대비)"
    note["note"] = "표시 전용 유동성 참고 — Shadow v2 점수·등급·알림에 반영하지 않음"
    return note


# --------------------------------------------------------------------------
# 미국 경기침체 구간 (FRED USREC) — 그래프 배경 음영 표시 전용(점수 미반영)
# --------------------------------------------------------------------------

def build_recessions(usrec, previous=None):
    """USREC 월간 0/1 → 연속 1 구간 [[YYYY-MM, YYYY-MM], ...].

    조회 실패(빈 값)면 직전 data.json 의 recessions → 없으면 공식 폴백 순으로 쓴다.
    """
    out = []
    cur = None
    for day in sorted(usrec or {}):
        value = usrec[day]
        ym = str(day)[:7]
        if value >= 0.5:
            if cur is None:
                cur = [ym, ym]
            else:
                cur[1] = ym
        elif cur is not None:
            out.append(cur)
            cur = None
    if cur is not None:
        out.append(cur)
    if out:
        return out
    if isinstance(previous, list) and previous:
        return [list(item) for item in previous if isinstance(item, list) and len(item) == 2]
    return [list(item) for item in USREC_FALLBACK]


# --------------------------------------------------------------------------
# CBOE 일일 거래량 Put/Call Ratio — 표시 전용 참고(위험지수·가중치 미반영)
# --------------------------------------------------------------------------

def cboe_pcr_zone(total):
    """거래량 PCR TOTAL 을 5단계 구간에 맞춘다 (1 극단 공포 ~ 3 중립 ~ 5 극단 낙관)."""
    for zone in CBOE_PCR_ZONES:
        low, high = zone["min"], zone["max"]
        if (low is None or total >= low) and (high is None or total < high):
            return zone
    return CBOE_PCR_ZONES[-1]


def cboe_pcr_comparable(obj):
    """updatedAt·carriedOver 를 뺀 비교용 사본(값이 같으면 파일을 다시 쓰지 않는다)."""
    if not isinstance(obj, dict):
        return obj
    return {key: value for key, value in obj.items() if key not in ("updatedAt", "carriedOver")}


def fetch_cboe_pcr_day(day):
    """CBOE daily_options 한 날치. 200 이면 {date,total,index,equity}, 휴장일·미게시(403/404)면 None."""
    url = CBOE_PCR_URL.format(date=day)
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=CBOE_PCR_TIMEOUT) as response:
            raw = response.read()
    except urllib.error.HTTPError as error:
        if error.code in (403, 404):
            return None
        raise

    payload = json.loads(raw.decode("utf-8"))
    ratios = {}
    for item in payload.get("ratios") or []:
        name = str(item.get("name") or "").upper()
        value = to_float(item.get("value"))
        if name and value is not None:
            ratios[name] = value

    total = ratios.get("TOTAL PUT/CALL RATIO")
    if total is None or total <= 0:
        raise RuntimeError(f"CBOE daily_options {day}: TOTAL PUT/CALL RATIO 없음")
    index = ratios.get("INDEX PUT/CALL RATIO")
    equity = ratios.get("EQUITY PUT/CALL RATIO")
    return {
        "date": day,
        "total": round(total, 2),
        "index": round(index, 2) if index is not None else None,
        "equity": round(equity, 2) if equity is not None else None,
    }


def load_cboe_pcr_seed(repo_root):
    """콜드 스타트 씨앗: 2026년 247거래일 CBOE 거래량 PCR ([[date, total, index, equity], ...])."""
    path = os.path.join(repo_root, CBOE_PCR_SEED_FILE)
    try:
        with open(path, encoding="utf-8") as handle:
            rows = json.load(handle)
    except (OSError, ValueError) as error:
        print(f"[WARN] CBOE PCR 씨앗을 읽지 못했습니다: {error}")
        return {}

    history = {}
    for row in rows if isinstance(rows, list) else []:
        try:
            day = str(row[0])
            total = float(row[1])
            index = float(row[2]) if row[2] is not None else None
            equity = float(row[3]) if row[3] is not None else None
        except (TypeError, ValueError, IndexError):
            continue
        if day and total > 0:
            history[day] = {
                "total": round(total, 2),
                "index": round(index, 2) if index is not None else None,
                "equity": round(equity, 2) if equity is not None else None,
            }
    return history


def build_cboe_pcr(existing, repo_root, warnings):
    """CBOE 일일 거래량 PCR 블록. 직전 수집일(없으면 씨앗 마지막 날) 다음 날부터 어제(ET)까지
    평일만 확인해 200 인 날을 더한다. 실패하면 직전 블록을 그대로 돌려주고 warnings 에 남긴다.
    아무 이력도 없으면 None.
    """
    previous = existing.get("cboePcr") if isinstance(existing, dict) else None
    history = {}
    if isinstance(previous, dict):
        for item in previous.get("history") or []:
            try:
                day = str(item[0])
                total = float(item[1])
            except (TypeError, ValueError, IndexError):
                continue
            if day and total > 0:
                history[day] = {"total": round(total, 2), "index": None, "equity": None}
        # history 에는 TOTAL 만 있어서, 직전 블록의 기준일 INDEX·EQUITY 는 따로 보존한다.
        prev_date = previous.get("date")
        if prev_date in history:
            history[prev_date]["index"] = previous.get("index")
            history[prev_date]["equity"] = previous.get("equity")
    if len(history) < 30:
        for day, row in load_cboe_pcr_seed(repo_root).items():
            history.setdefault(day, dict(row))

    if not history:
        if isinstance(previous, dict) and previous.get("total") is not None:
            return dict(previous, carriedOver=True)
        warnings.append("CBOE PCR: 씨앗·기존 이력이 모두 없어 계산할 수 없음")
        return None

    latest_known = date.fromisoformat(max(history))
    yesterday_et = datetime.now(timezone.utc).astimezone(ZoneInfo("America/New_York")).date() - timedelta(days=1)
    loop_end = min(yesterday_et, latest_known + timedelta(days=CBOE_PCR_LOOKBACK_DAYS))
    day = latest_known + timedelta(days=1)
    added = 0
    failed = None
    while day <= loop_end:
        if day.weekday() < 5:   # CBOE 는 주말 파일이 없다 (평일 휴장일은 403 → skip)
            try:
                row = fetch_cboe_pcr_day(day.isoformat())
            except Exception as error:  # noqa: BLE001 - 이 날은 건너뛰고 기존 블록 유지
                failed = error
                warnings.append(f"CBOE PCR {day.isoformat()} 수집 실패({error}); 기존 값 유지")
                print(f"[WARN] CBOE PCR {day.isoformat()} 수집 실패: {error}")
                break
            if row:
                history[row["date"]] = {
                    "total": row["total"],
                    "index": row["index"],
                    "equity": row["equity"],
                }
                added += 1
        day += timedelta(days=1)

    if added == 0 and failed is not None and isinstance(previous, dict) and previous.get("total") is not None:
        return dict(previous, carriedOver=True)

    days = sorted(history)
    latest_day = days[-1]
    latest_row = history[latest_day]
    total = float(latest_row["total"])
    year_days = days[-CBOE_PCR_PCTILE_DAYS:]
    year_values = [float(history[item]["total"]) for item in year_days]
    pctile1y = percentile_rank(year_values, total)
    zone = cboe_pcr_zone(total)
    prev_day = days[-2] if len(days) > 1 else None
    tail = days[-CBOE_PCR_HISTORY_KEEP:]

    return {
        "date": latest_day,
        "total": round(total, 2),
        "index": latest_row.get("index"),
        "equity": latest_row.get("equity"),
        "pctile1y": pctile1y,
        "zone": zone["label"],
        "zoneLevel": zone["level"],
        "zoneKey": zone["key"],
        "zoneRange": zone["range"],
        "zoneScale": CBOE_PCR_ZONE_SCALE,
        "prevDate": prev_day,
        "prevTotal": round(float(history[prev_day]["total"]), 2) if prev_day else None,
        "historyDays": len(days),
        "historyFrom": days[0],
        "yearHigh": round(max(year_values), 2),
        "yearLow": round(min(year_values), 2),
        "history": [[item, float(history[item]["total"])] for item in tail],
        "source": "CBOE Daily Market Statistics (volume put/call ratio)",
        "updatedAt": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
    }


def build_shadow_v2(dfii_series, net_liq_changes):
    """Shadow v2 (선행 비중 게이지, 표시 전용) 객체. 입력이 모자라면 None.

    - DFII10 63거래일(3개월) 변화(%p): 값 ↑ = 위험 ↑
    - NET_LIQ_CHG13 13주 변화율(%): 값 ↓ = 위험 ↑ 이므로 부호를 뒤집어 위험 방향으로 쓴다.
    - 각각 2014-01-01 이후 분포의 백분위(0~100)로 바꿔 0.60·0.40 가중평균이 score.
    """
    if not dfii_series or not net_liq_changes:
        return None

    dfii_change = derived_change(dfii_series, SHADOW_V2_DFII_STEP)
    dfii_risk = {
        day: value for day, value in dfii_change.items()
        if day >= SHADOW_V2_START
    }
    liq_risk = {
        day: -value for day, value in net_liq_changes.items()
        if day >= SHADOW_V2_START
    }
    if not dfii_risk or not liq_risk:
        return None

    dfii_date = max(dfii_risk)
    liq_date = max(liq_risk)
    dfii_value = dfii_risk[dfii_date]
    dfii_pct = percentile_rank(list(dfii_risk.values()), dfii_value)
    liq_pct = percentile_rank(list(liq_risk.values()), liq_risk[liq_date])
    if dfii_pct is None or liq_pct is None:
        return None

    score = round(SHADOW_V2_DFII_WEIGHT * dfii_pct + SHADOW_V2_LIQ_WEIGHT * liq_pct, 1)
    zone = shadow_v2_zone(score)
    guide = shadow_v2_allocation(zone["level"])

    return {
        "asOf": max(dfii_date, liq_date),
        "dfii10Date": dfii_date,
        "dfii10Close": round(dfii_series[dfii_date], 2),
        "dfii10Chg63bp": round(dfii_value * 100.0, 1),
        "dfiiPct": dfii_pct,
        "netLiqDate": liq_date,
        "netLiqChg13Pct": round(net_liq_changes[liq_date], 2),
        "liqPct": liq_pct,
        "score": score,
        "zone": zone["label"],
        "zoneLevel": zone["level"],
        "zoneKey": zone["key"],
        "zoneRange": zone["range"],
        "zoneScale": "매우 안정 <25 / 안정 25~45 / 보통 45~65 / 주의 65~80 / 경보 ≥80",
        "allocationGuide": {
            "label": guide["label"],
            "stock": guide["stock"],
            "bond": guide["bond"],
            "cash": guide["cash"],
            "note": SHADOW_V2_ALLOCATION_NOTE,
        },
        "weights": {"dfii10": SHADOW_V2_DFII_WEIGHT, "netLiq": SHADOW_V2_LIQ_WEIGHT},
        "percentileFrom": SHADOW_V2_START,
        "percentileSamples": {"dfii10": len(dfii_risk), "netLiq": len(liq_risk)},
        "backtest": SHADOW_V2_BACKTEST,
        "source": "FRED (DFII10 63거래일 변화 · WALCL−WTREGEN−RRPONTSYD 13주 변화율, 2014년~ 분포 백분위)",
        "updatedAt": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
    }


def main():
    repo_root = os.path.dirname(os.path.abspath(__file__))
    output_override = (os.environ.get("DATA_JSON_PATH") or "").strip()
    data_path = output_override or os.path.join(repo_root, "data.json")
    existing = load_existing(data_path)
    api_key = (os.environ.get("FRED_API_KEY") or "").strip()
    marketdata_key = (os.environ.get("MARKETDATA_API_KEY") or "").strip()
    option_seed = load_option_seed((os.environ.get("OPTIONS_HISTORY_FILE") or "").strip())

    history_years = HISTORY_KEEP_YEARS
    override_years = (os.environ.get("HISTORY_KEEP_YEARS") or "").strip()
    if override_years.isdigit() and int(override_years) > 0:
        history_years = int(override_years)
    fred_start_override = (os.environ.get("FRED_HISTORY_START") or "").strip()

    collected = {}
    sources = {}
    warnings = []
    fresh_fred = set()   # 이번 실행에서 FRED로 새로 받은 시리즈(Shadow v2 계산 자격)

    # 1) FRED
    for name, series_id, group, max_delay in FRED_SERIES:
        time.sleep(0.4)
        start = fred_start_override or FRED_LONG_START.get(series_id)
        try:
            series, source = fetch_fred(series_id, api_key, start)
            if len(series) < 100:
                raise RuntimeError(f"{series_id}: 관측치 {len(series)}개로 너무 적음")
            collected[series_id] = series
            sources[series_id] = source
            fresh_fred.add(series_id)
            print(
                f"[FRED] {name} ({series_id}): {len(series)}건, "
                f"{min(series)}~{max(series)}"
            )
        except Exception as error:  # noqa: BLE001
            fallback = existing_series(existing, series_id)
            if fallback:
                collected[series_id] = fallback
                sources[series_id] = "기존 data.json 유지"
                warnings.append(f"{name} 신규 수집 실패({error}); 기존 값 유지")
                print(f"[WARN] {name} ({series_id}) 수집 실패 → 기존 값 유지: {error}")
            else:
                warnings.append(f"{name} 수집 실패({error}); 값 없음")
                print(f"[WARN] {name} ({series_id}) 수집 실패, 기존 값도 없음: {error}")

    # 1-2) 단기 유동성: SOFR / IORB(+IOER). 저장하지 않고 스프레드 재료로만 쓴다.
    liquidity = {}
    for fred_id, minimum in LIQUIDITY_SERIES:
        time.sleep(0.4)
        try:
            series, _ = fetch_fred(fred_id, api_key)
            if len(series) < minimum:
                raise RuntimeError(f"{fred_id}: 관측치 {len(series)}개로 너무 적음")
            liquidity[fred_id] = series
            print(f"[FRED] {fred_id}: {len(series)}건, 최신 {max(series)}")
        except Exception as error:  # noqa: BLE001
            warnings.append(f"{fred_id} 수집 실패({error})")
            print(f"[WARN] {fred_id} 수집 실패: {error}")

    # 1-3) 연준 순유동성 재료: WALCL / WTREGEN / RRPONTSYD.
    # 저장하지 않고 NET_LIQ_CHG13 계산 재료로만 쓴다.
    net_liq_inputs = {}
    for fred_id, minimum in NET_LIQ_SERIES:
        time.sleep(0.4)
        try:
            series, _ = fetch_fred(fred_id, api_key)
            if len(series) < minimum:
                raise RuntimeError(f"{fred_id}: 관측치 {len(series)}개로 너무 적음")
            net_liq_inputs[fred_id] = series
            print(f"[FRED] {fred_id}: {len(series)}건, 최신 {max(series)}")
        except Exception as error:  # noqa: BLE001
            warnings.append(f"{fred_id} 수집 실패({error})")
            print(f"[WARN] {fred_id} 수집 실패: {error}")

    # 1-4) M2 통화량(월간, FRED M2SL) — Shadow v2 카드 하단 '유동성 참고' 1줄 표시 전용(점수 미반영).
    m2_series = {}
    time.sleep(0.4)
    try:
        m2_series, _ = fetch_fred(LIQUIDITY_NOTE_M2_SERIES, api_key)
        if not m2_series:
            raise RuntimeError(f"{LIQUIDITY_NOTE_M2_SERIES}: 관측치 없음")
        print(f"[FRED] {LIQUIDITY_NOTE_M2_SERIES}: {len(m2_series)}건, 최신 {max(m2_series)}")
    except Exception as error:  # noqa: BLE001
        m2_series = {}
        warnings.append(f"M2SL 수집 실패({error})")
        print(f"[WARN] M2SL 수집 실패 → 유동성 참고는 직전 값 유지: {error}")

    # 1-5) FRED USREC(월간 0/1) — 그래프 배경 경기침체 회색 음영·툴팁 표시 전용(점수 미반영).
    # 실패해도 상태를 degraded 로 바꾸지 않고 직전 recessions / 공식 폴백을 그대로 쓴다.
    usrec_raw = {}
    time.sleep(0.4)
    try:
        usrec_raw, _ = fetch_fred(USREC_SERIES, api_key)
        if len(usrec_raw) < 12:
            raise RuntimeError(f"{USREC_SERIES}: 관측치 {len(usrec_raw)}개로 너무 적음")
        print(f"[FRED] {USREC_SERIES}: {len(usrec_raw)}건, 최신 {max(usrec_raw)}")
    except Exception as error:  # noqa: BLE001
        usrec_raw = {}
        print(f"[WARN] {USREC_SERIES} 수집 실패 → 직전 경기침체 구간 유지: {error}")
    recessions = build_recessions(
        usrec_raw,
        existing.get("recessions") if isinstance(existing, dict) else None,
    )
    print(f"[USREC] 경기침체 {len(recessions)}구간 (마지막 {recessions[-1][0]}~{recessions[-1][1]})")

    # 2) VIX / VIX3M: FRED 이력 + CBOE 종가 + Yahoo 최신 종가
    for name, fred_id in (("VIX", "VIXCLS"),):
        base = dict(collected.get(fred_id, {}))
        layers = []
        try:
            cboe, _ = fetch_cboe(name)
            base.update(cboe)
            layers.append(f"CBOE {max(cboe)}")
            print(f"[CBOE] {name}: {len(cboe)}건, 최신 {max(cboe)}")
        except Exception as error:  # noqa: BLE001
            warnings.append(f"CBOE {name} CSV 실패({error}); FRED 값만 사용")
            print(f"[WARN] CBOE {name} 실패: {error}")
        try:
            yahoo, _ = fetch_yahoo(name)
            newest_known = max(base) if base else ""
            added = {day: value for day, value in yahoo.items() if day > newest_known}
            if added:
                base.update(added)
                layers.append(f"Yahoo {max(added)}")
            print(f"[Yahoo] {name}: {len(yahoo)}건, 추가 {len(added)}건")
        except Exception as error:  # noqa: BLE001
            warnings.append(f"Yahoo {name} 실패({error}); CBOE/FRED 값만 사용")
            print(f"[WARN] Yahoo {name} 실패: {error}")
        if base:
            collected[fred_id] = base
            sources[fred_id] = "FRED/CBOE/Yahoo" if layers else "FRED"

    vix3m = {}
    try:
        vix3m, _ = fetch_cboe("VIX3M")
        print(f"[CBOE] VIX3M: {len(vix3m)}건, 최신 {max(vix3m)}")
    except Exception as error:  # noqa: BLE001
        warnings.append(f"CBOE VIX3M CSV 실패({error})")
        print(f"[WARN] CBOE VIX3M 실패: {error}")
    try:
        yahoo3m, _ = fetch_yahoo("VIX3M")
        newest_known = max(vix3m) if vix3m else ""
        added = {day: value for day, value in yahoo3m.items() if day > newest_known}
        if added:
            vix3m.update(added)
        print(f"[Yahoo] VIX3M: {len(yahoo3m)}건, 추가 {len(added)}건")
    except Exception as error:  # noqa: BLE001
        warnings.append(f"Yahoo VIX3M 실패({error})")
        print(f"[WARN] Yahoo VIX3M 실패: {error}")

    # 2-2) MOVE: 미국 국채 옵션 기반 채권 변동성 지수 (Yahoo 장기 일간 종가)
    time.sleep(0.4)
    try:
        move, _ = fetch_yahoo("MOVE", rng=MOVE_RANGE)
        if len(move) < MOVE_MIN_OBSERVATIONS:
            raise RuntimeError(f"MOVE: 관측치 {len(move)}개로 너무 적음")
        collected["MOVE"] = move
        sources["MOVE"] = "Yahoo (^MOVE)"
        print(f"[Yahoo] MOVE: {len(move)}건, 최신 {max(move)}")
    except Exception as error:  # noqa: BLE001
        fallback = existing_series(existing, "MOVE")
        if fallback:
            collected["MOVE"] = fallback
            sources["MOVE"] = "기존 data.json 유지"
            warnings.append(f"MOVE 신규 수집 실패({error}); 기존 값 유지")
            print(f"[WARN] MOVE 수집 실패 → 기존 값 유지: {error}")
        else:
            warnings.append(f"MOVE 수집 실패({error}); 값 없음")
            print(f"[WARN] MOVE 수집 실패, 기존 값도 없음: {error}")

    # 2-3) S&P 500·지역은행 ETF(KRE)·VVIX: 주가·변동성 기반 선행 지표 재료
    yahoo_price_sources = (
        ("SP500", SP500_RANGE, SP500_MIN_OBSERVATIONS),
        ("KRE", KRE_RANGE, KRE_MIN_OBSERVATIONS),
        ("HYG", HYG_RANGE, HYG_MIN_OBSERVATIONS),
        ("VVIX", VVIX_RANGE, VVIX_MIN_OBSERVATIONS),
    )
    for name, rng, minimum in yahoo_price_sources:
        time.sleep(0.4)
        try:
            series, _ = fetch_yahoo(name, rng=rng)
            if len(series) < minimum:
                raise RuntimeError(f"{name}: 관측치 {len(series)}개로 너무 적음")
            collected[name] = series
            sources[name] = f"Yahoo ({YAHOO_SYMBOLS[name]})"
            print(f"[Yahoo] {name}: {len(series)}건, {min(series)}~{max(series)}")
        except Exception as error:  # noqa: BLE001
            fallback = existing_series(existing, name)
            if fallback:
                collected[name] = fallback
                sources[name] = "기존 data.json 유지"
                warnings.append(f"{name} 신규 수집 실패({error}); 기존 값 유지")
                print(f"[WARN] {name} 수집 실패 → 기존 값 유지: {error}")
            else:
                warnings.append(f"{name} 수집 실패({error}); 값 없음")
                print(f"[WARN] {name} 수집 실패, 기존 값도 없음: {error}")

    # 2-4) MarketData.app 옵션 하방 헤지: SPY·QQQ·HYG 약 30일 월물 1개 만기
    # 키가 없거나 API가 실패하면 기존 data.json 값을 유지한다.
    collect_option_hedge(existing, collected, sources, warnings, marketdata_key, option_seed)

    # 3) 파생 지표
    hy = collected.get("BAMLH0A0HYM2", {})
    ccc = collected.get("BAMLH0A3HYC", {})
    vix = collected.get("VIXCLS", {})

    if hy:
        collected["HY_OAS_CHG20"] = derived_change(hy, 20)
        sources["HY_OAS_CHG20"] = "FRED 파생 (BAMLH0A0HYM2 20관측치 변화)"
    if hy and ccc:
        collected["CCC_HY_GAP"] = derived_spread(ccc, hy)
        sources["CCC_HY_GAP"] = "FRED 파생 (BAMLH0A3HYC - BAMLH0A0HYM2)"
    if vix and vix3m:
        collected["VIX_TERM"] = derived_ratio(vix3m, vix)
        sources["VIX_TERM"] = "CBOE/Yahoo 파생 (VIX3M / VIX)"

    sp500 = collected.get("SP500", {})
    kre = collected.get("KRE", {})
    if sp500:
        collected["SP500_200MA_GAP"] = derived_gap_to_average(sp500, SP500_200MA_WINDOW)
        sources["SP500_200MA_GAP"] = (
            f"Yahoo 파생 (^GSPC 종가 / {SP500_200MA_WINDOW}관측치 이평선 - 1)"
        )
    if kre:
        collected["KRE_CHG20"] = derived_pct_change(kre, KRE_CHG_STEP)
        sources["KRE_CHG20"] = f"Yahoo 파생 (KRE {KRE_CHG_STEP}관측치 변화율)"

    # HYG는 FRED 신용스프레드보다 1~2영업일 빠른 당일 종가 흐름을 준다.
    hyg = collected.get("HYG", {})
    if hyg:
        collected["HYG_CHG20"] = derived_pct_change(hyg, HYG_CHG_STEP)
        sources["HYG_CHG20"] = f"Yahoo 파생 (HYG {HYG_CHG_STEP}관측치 변화율)"

    # 10년 실질금리는 절대 수준(2%대 이상)이 몇 년째 이어져 수준만 보면 매일
    # 극단 위험에 붙는다. 그래서 수준 대신 20관측치 전 대비 급등폭(%p)을 쓴다.
    real_yield = collected.get("DFII10", {})
    if real_yield:
        collected["DFII10_CHG20"] = derived_change(real_yield, 20)
        sources["DFII10_CHG20"] = "FRED 파생 (DFII10 20관측치 변화, %p)"

    # SOFR - IORB: 정책금리(IORB) 대비 익일물 자금조달 금리(SOFR)의 격차.
    # 양수로 벌어지면 자금시장에 유동성 수요가 몰린다는 뜻이다. 월말·분기말
    # 하루 이틀짜리 튐을 걸러내도록 5관측치 이동평균도 함께 만든다.
    sofr = liquidity.get("SOFR", {})
    policy_rate = dict(liquidity.get("IOER", {}))
    policy_rate.update(liquidity.get("IORB", {}))
    # IORB가 없으면 스프레드가 2021-07에서 끊겨 이력이 짧아지므로, 새로 계산하지 않고
    # 아래 3)에서 기존 data.json 값을 그대로 유지한다(지표가 사라지지 않게).
    if sofr and policy_rate and liquidity.get("IORB"):
        spread = derived_spread_bp(sofr, policy_rate)
        collected["SOFR_IORB"] = spread
        sources["SOFR_IORB"] = "FRED 파생 (SOFR - IORB, 2021-07-28 이전은 IOER)"
        collected["SOFR_IORB_MA5"] = derived_moving_average(spread, LIQUIDITY_SPREAD_MA)
        sources["SOFR_IORB_MA5"] = f"FRED 파생 (SOFR - IORB {LIQUIDITY_SPREAD_MA}관측치 평균)"

    # 연준 순유동성 13주 변화율. 세 소스가 모두 온전히 수집됐을 때만 새로 계산하고,
    # 하나라도 실패하거나 이력이 짧아지면 기존 data.json 값을 그대로 유지한다.
    net_liq_levels = {}
    net_liq_changes = {}
    if len(net_liq_inputs) == len(NET_LIQ_SERIES):
        try:
            net_liq_levels, net_liq_changes = derived_net_liquidity(
                net_liq_inputs["WALCL"],
                net_liq_inputs["WTREGEN"],
                net_liq_inputs["RRPONTSYD"],
            )
        except Exception as error:  # noqa: BLE001
            warnings.append(f"NET_LIQ_CHG13 계산 실패({error})")
            print(f"[WARN] NET_LIQ_CHG13 계산 실패: {error}")
    else:
        warnings.append("NET_LIQ_CHG13: 순유동성 소스 일부 실패 → 기존 값 유지")
        print("[WARN] 순유동성 소스 일부 실패 → NET_LIQ_CHG13은 기존 값 유지")

    if net_liq_changes:
        previous_changes = existing_series(existing, "NET_LIQ_CHG13")
        new_first = min(net_liq_changes)
        new_latest = max(net_liq_changes)
        old_first = min(previous_changes) if previous_changes else ""
        old_latest = max(previous_changes) if previous_changes else ""
        truncated = bool(previous_changes) and (
            new_latest < old_latest or (bool(old_first) and new_first > old_first)
        )
        if truncated:
            warnings.append(
                f"NET_LIQ_CHG13: 수집 구간이 기존보다 짧음({new_first}~{new_latest}) → 기존 값 유지"
            )
            print("[WARN] NET_LIQ_CHG13 구간이 잘려 기존 값을 유지합니다.")
        else:
            collected["NET_LIQ_CHG13"] = net_liq_changes
            sources["NET_LIQ_CHG13"] = "FRED 파생 (WALCL − WTREGEN − RRPONTSYD, 13관측치 변화율)"
            print(
                f"[파생] NET_LIQ_CHG13: {len(net_liq_changes)}건, 최신 {new_latest} "
                f"({net_liq_changes[new_latest]:.2f}%, 순유동성 ${net_liq_levels[new_latest]:.1f}B)"
            )

    for derived_id in (
        "HY_OAS_CHG20",
        "CCC_HY_GAP",
        "VIX_TERM",
        "SOFR_IORB",
        "SOFR_IORB_MA5",
        "NET_LIQ_CHG13",
        "SP500_200MA_GAP",
        "KRE_CHG20",
        "HYG_CHG20",
        "DFII10_CHG20",
    ):
        series = collected.get(derived_id) or existing_series(existing, derived_id)
        if series:
            collected[derived_id] = series
            print(f"[파생] {derived_id}: {len(series)}건, 최신 {max(series)}")
        else:
            warnings.append(f"{derived_id} 계산 불가")

    for option_id, option_label in (("OPT_PCR", "옵션 풋/콜 비율"), ("OPT_SKEW", "옵션 IV 스큐")):
        series = collected.get(option_id) or {}
        if series:
            print(f"[옵션] {option_id}: {len(series)}건, 최신 {max(series)}")

    collected = {key: value for key, value in collected.items() if value}
    if not collected:
        print("[FATAL] 수집된 시리즈가 없습니다. data.json을 변경하지 않습니다.")
        return 1

    # 4) 기준일·보정·절단
    latest_day = max(max(series) for series in collected.values())
    cutoff = (date.fromisoformat(latest_day) - timedelta(days=int(365.25 * history_years))).isoformat()

    payload_series = {}
    for series_id, series in collected.items():
        calibration = build_calibration(series, series_id)
        trimmed = trim(series, cutoff)
        if not trimmed:
            warnings.append(f"{series_id}: {history_years}년 구간에 값 없음")
            continue
        observations = [[day, round(value, 4)] for day, value in sorted(trimmed.items(), reverse=True)]
        payload_series[series_id] = {
            "observations": observations,
            "calibration": calibration,
        }

    if not payload_series:
        print("[FATAL] 저장할 시리즈가 없습니다. data.json을 변경하지 않습니다.")
        return 1

    # 4-2) BTC 변동성 지수(Deribit DVOL) — 표시 전용 참고(위험지수·가중치 미반영)
    # data 시리즈(payload_series)에 넣지 않고 최상위 dvol 필드로만 저장한다.
    print("[DVOL] BTC 변동성 지수(Deribit DVOL) 수집...")
    dvol = build_dvol()
    previous_dvol = existing.get("dvol") if isinstance(existing, dict) else None
    if dvol is None:
        # 일시적인 API 장애로 카드가 비지 않도록 마지막 정상값을 그대로 쓴다.
        if isinstance(previous_dvol, dict) and previous_dvol.get("close") is not None:
            dvol = dict(previous_dvol, carriedOver=True)
            print("[WARN] DVOL 수집 실패 → 기존 data.json 의 dvol 값 유지")
    else:
        # 값이 그대로면 updatedAt 도 그대로 둬서 무의미한 변경 판정을 막는다.
        if isinstance(previous_dvol, dict) and dvol_comparable(previous_dvol) == dvol_comparable(dvol):
            dvol["updatedAt"] = previous_dvol.get("updatedAt") or dvol["updatedAt"]
        print(
            f"[DVOL] {dvol['date']} {dvol['close']} ({dvol['zone']} {dvol['zoneLevel']}/5) · "
            f"1년 백분위 {dvol['pctile1y']}% · 전체 {dvol['pctileAll']}% · 7일 {dvol['chg7Pct']}% · "
            f"{dvol['historyDays']}일 ({dvol['historyFrom']}~)"
        )

    # 4-3) Shadow v2 (선행 비중 게이지) — 표시 전용 참고(위험지수·가중치·알림 미반영)
    # data 시리즈(payload_series)에 넣지 않고 최상위 shadowV2 필드로만 저장한다.
    # DFII10·순유동성 원자료를 이번 실행에서 FRED로 새로 받았을 때만 다시 계산한다
    # (기존 data.json 폴백은 10년으로 잘린 값이라 2014년~ 백분위 분포로 쓸 수 없다).
    print("[SHADOW_V2] 선행 비중 게이지(Shadow v2) 계산...")
    previous_shadow_v2 = existing.get("shadowV2") if isinstance(existing, dict) else None
    shadow_v2 = None
    if "DFII10" in fresh_fred and len(net_liq_inputs) == len(NET_LIQ_SERIES) and net_liq_changes:
        shadow_v2 = build_shadow_v2(collected.get("DFII10"), net_liq_changes)
        if shadow_v2 is not None:
            # 표시 전용 1줄 — score·zone·allocationGuide 를 만든 뒤에 따로 붙인다(점수 계산에 관여하지 않음).
            liquidity_note = build_liquidity_note(
                collected.get("SOFR_IORB_MA5"),
                net_liq_levels,
                m2_series,
                (previous_shadow_v2 or {}).get("liquidityNote") if isinstance(previous_shadow_v2, dict) else None,
            )
            if liquidity_note:
                shadow_v2["liquidityNote"] = liquidity_note
    if shadow_v2 is not None:
        # 값이 그대로면 updatedAt 도 그대로 둬서 무의미한 변경 판정을 막는다.
        if isinstance(previous_shadow_v2, dict) and shadow_v2_comparable(previous_shadow_v2) == shadow_v2_comparable(shadow_v2):
            shadow_v2["updatedAt"] = previous_shadow_v2.get("updatedAt") or shadow_v2["updatedAt"]
        print(
            f"[SHADOW_V2] {shadow_v2['asOf']} score {shadow_v2['score']} "
            f"({shadow_v2['zone']} {shadow_v2['zoneLevel']}/5) · "
            f"실질금리 3M {shadow_v2['dfii10Chg63bp']}bp 백분위 {shadow_v2['dfiiPct']}% · "
            f"순유동성 13주 {shadow_v2['netLiqChg13Pct']}% 백분위 {shadow_v2['liqPct']}% · "
            f"주식 {shadow_v2['allocationGuide']['stock']} · 채권 {shadow_v2['allocationGuide']['bond']} · 현금 {shadow_v2['allocationGuide']['cash']}"
        )
        if shadow_v2.get("liquidityNote"):
            print(f"[SHADOW_V2] 유동성 참고(점수 미반영): {shadow_v2['liquidityNote']}")
    elif isinstance(previous_shadow_v2, dict) and previous_shadow_v2.get("score") is not None:
        shadow_v2 = dict(previous_shadow_v2, carriedOver=True)
        print("[WARN] Shadow v2 계산 실패(FRED) → 기존 data.json 의 shadowV2 값 유지")

    # 4-4) CBOE 일일 거래량 PCR — 표시 전용 참고(위험지수·가중치·알림 미반영)
    # data 시리즈(payload_series)에 넣지 않고 최상위 cboePcr 필드로만 저장한다.
    print("[CBOE_PCR] CBOE 일일 거래량 PCR 수집...")
    previous_pcr = existing.get("cboePcr") if isinstance(existing, dict) else None
    cboe_pcr = build_cboe_pcr(existing, repo_root, warnings)
    if cboe_pcr is not None:
        # 값이 그대로면 updatedAt 도 그대로 둬서 무의미한 변경 판정을 막는다.
        if isinstance(previous_pcr, dict) and cboe_pcr_comparable(previous_pcr) == cboe_pcr_comparable(cboe_pcr):
            cboe_pcr["updatedAt"] = previous_pcr.get("updatedAt") or cboe_pcr["updatedAt"]
        print(
            f"[CBOE_PCR] {cboe_pcr['date']} TOTAL {cboe_pcr['total']} "
            f"(INDEX {cboe_pcr['index']} · EQUITY {cboe_pcr['equity']}) · "
            f"{cboe_pcr['zone']} {cboe_pcr['zoneLevel']}/5 · 1년 백분위 {cboe_pcr['pctile1y']}% · "
            f"전일 {cboe_pcr['prevDate']} {cboe_pcr['prevTotal']} · "
            f"{cboe_pcr['historyDays']}거래일 ({cboe_pcr['historyFrom']}~)" +
            (" [이전 값 유지]" if cboe_pcr.get("carriedOver") else "")
        )
    else:
        print("[WARN] CBOE PCR 이력이 없어 cboePcr 블록을 넣지 않습니다.")

    # 5) 값 변화 검사 — 실제 지표가 바뀌지 않았으면 쓰지 않는다
    changed = existing is None or existing.get("schema") != SCHEMA
    if not changed:
        previous = existing.get("data", {})
        if set(previous) != set(payload_series):
            changed = True
        else:
            for series_id, block in payload_series.items():
                old_block = previous.get(series_id) or {}
                if old_block.get("observations") != block["observations"]:
                    changed = True
                    break
                if old_block.get("calibration") != block["calibration"]:
                    changed = True
                    break
        if not changed and (existing.get("dvol") or None) != (dvol or None):
            changed = True
        if not changed and (existing.get("shadowV2") or None) != (shadow_v2 or None):
            changed = True
        if not changed and (existing.get("cboePcr") or None) != (cboe_pcr or None):
            changed = True
        if not changed and (existing.get("recessions") or None) != (recessions or None):
            changed = True

    # 6) 신선도 검증 — 실패시키지 않고 경고만 남긴다
    for name, series_id, group, max_delay in FRED_SERIES:
        series = collected.get(series_id) or {}
        if not series:
            continue
        age = (date.fromisoformat(latest_day) - date.fromisoformat(max(series))).days
        if age > max_delay:
            message = f"{name}: 최신 관측일이 {age}일 전 ({max(series)})"
            warnings.append(message)
            print(f"[WARN] {message}")
    sofr_series = liquidity.get("SOFR") or {}
    if sofr_series:
        age = (date.fromisoformat(latest_day) - date.fromisoformat(max(sofr_series))).days
        if age > 6:
            message = f"SOFR: 최신 관측일이 {age}일 전 ({max(sofr_series)})"
            warnings.append(message)
            print(f"[WARN] {message}")
    net_liq_series = collected.get("NET_LIQ_CHG13") or {}
    if net_liq_series:
        age = (date.fromisoformat(latest_day) - date.fromisoformat(max(net_liq_series))).days
        if age > 14:
            message = f"연준 순유동성 13주 변화: 최신 관측일이 {age}일 전 ({max(net_liq_series)})"
            warnings.append(message)
            print(f"[WARN] {message}")
    for derived_id, label in (("SP500_200MA_GAP", "S&P 500 200일선 이격률"), ("KRE_CHG20", "KRE 20일 변화율"), ("HYG_CHG20", "HYG 20일 변화율")):
        price_series = collected.get(derived_id) or {}
        if not price_series:
            continue
        age = (date.fromisoformat(latest_day) - date.fromisoformat(max(price_series))).days
        if age > 6:
            message = f"{label}: 최신 관측일이 {age}일 전 ({max(price_series)})"
            warnings.append(message)
            print(f"[WARN] {message}")
    for option_id, option_label in (("OPT_PCR", "옵션 풋/콜 비율"), ("OPT_SKEW", "옵션 IV 스큐")):
        option_series = collected.get(option_id) or {}
        if not option_series:
            continue
        age = (date.fromisoformat(latest_day) - date.fromisoformat(max(option_series))).days
        if age > OPTION_HEDGE_STALE_DAYS:
            message = f"{option_label}: 최신 관측일이 {age}일 전 ({max(option_series)})"
            warnings.append(message)
            print(f"[WARN] {message}")
    if all(
        not collected.get(series_id)
        or (date.fromisoformat(latest_day) - date.fromisoformat(max(collected[series_id]))).days > 10
        for _, series_id, _, _ in FRED_SERIES
    ):
        print("[FATAL] 모든 시리즈가 10일 넘게 지연되었습니다. data.json을 변경하지 않습니다.")
        return 1

    payload = {
        "schema": SCHEMA,
        # 값이 바뀌지 않았으면 기존 갱신 시각을 그대로 둔다(무의미한 diff 방지).
        "updated_at": (
            datetime.now(timezone.utc).replace(microsecond=0).isoformat()
            if changed or not existing or not existing.get("updated_at")
            else existing["updated_at"]
        ),
        "status": "ok" if not warnings else "degraded",
        "latest_observation": latest_day,
        "history_start": min(block["observations"][-1][0] for block in payload_series.values()),
        "warnings": warnings,
        "sources": sources,
        "recessions": recessions,
        "data": payload_series,
    }

    if dvol:
        payload["dvol"] = dvol

    if shadow_v2:
        payload["shadowV2"] = shadow_v2

    if cboe_pcr:
        payload["cboePcr"] = cboe_pcr

    serialized = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))

    if changed:
        with open(data_path, "w", encoding="utf-8") as handle:
            handle.write(serialized)
        size = os.path.getsize(data_path)
        print(f"[OK] data.json 갱신: {len(payload_series)}개 시리즈, 최신 관측일 {latest_day}, {size / 1024:.0f}KB")
    else:
        print("[INFO] 지표 값 변화 없음 → data.json을 쓰지 않습니다.")

    # 스냅숏: 마지막으로 완전하게 수집된 페이로드.
    # app.js는 data.json이 불완전할 때 이 파일로 빈 지표를 메운다.
    snapshot_path = os.path.join(repo_root, "data-snapshot.json")
    try:
        with open(snapshot_path, encoding="utf-8") as handle:
            snapshot_same = handle.read() == serialized
    except OSError:
        snapshot_same = False

    # 다른 경로에 쓴 진단용 출력은 배포용 스냅숏을 건드리지 않는다.
    if output_override:
        snapshot_same = True

    if not snapshot_same:
        with open(snapshot_path, "w", encoding="utf-8") as handle:
            handle.write(serialized)
        print(f"[OK] data-snapshot.json 갱신 ({len(payload_series)}개 시리즈)")

    if warnings:
        print("[OK] 경고:", "; ".join(warnings))
    return 0


if __name__ == "__main__":
    sys.exit(main())
