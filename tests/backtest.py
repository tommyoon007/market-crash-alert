#!/usr/bin/env python3
"""market-crash-alert 위험지수 백테스트 (로컬 검증 도구).

app.js의 실제 계산 함수를 그대로 실행해(app.js 단일 기준) 데이터 파일의 전 구간
위험지수 시계열을 만들고, S&P 500 5% 이상 하락 구간과 주요 위기 체크포인트에서
고점·저점 점수를 비교한다.
개편 전 모델(지표 6종·절대 임계 구간만 사용)도 같은 데이터로 다시 계산해
전후를 나란히 보여 준다. 가중치 합계도 함께 검증한다.

준비
    python3 -m pip install --target .local/lib quickjs
실행
    PYTHONPATH=.local/lib python3 tests/backtest.py --spx ../t/src/gspc.json
"""

import argparse
import json
import os
import statistics
import sys

import quickjs

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 주요 위기 시점별 점수 확인용 (데이터에 있는 날짜만 출력한다).
CHECKPOINTS = [
    ("2008-09-15", "리먼 브라더스 파산"),
    ("2008-11-20", "금융위기 급락"),
    ("2009-03-09", "S&P 500 금융위기 저점"),
    ("2020-03-23", "코로나19 저점"),
    ("2022-10-12", "2022 약세장 저점"),
    ("2023-03-13", "SVB 사태"),
    ("2026-12-02", "12월 초"),
    ("2026-12-17", "옵션 지표 최신 관측일"),
    ("2026-12-18", "현재"),
]

OLD_WEIGHTS = {
    "BAMLH0A0HYM2": 17.5,
    "BAMLH0A3HYC": 17.5,
    "VIXCLS": 20.0,
    "NFCI": 20.0,
    "T10Y2Y": 12.5,
    "SAHMREALTIME": 12.5,
}

OLD_MODEL_JS = """
function oldModelScore(offsetFor) {
    let weightSum = 0, total = 0;
    const oldWeights = %s;
    for (const [id, weight] of Object.entries(oldWeights)) {
        const indicator = INDICATORS.find(item => item.id === id);
        const observations = getObservations(id);
        const offset = offsetFor ? offsetFor(indicator) : 0;
        const observation = observations[offset];
        if (!observation) continue;
        const value = Number(observation.value);
        const band = getRiskBand(value, indicator);
        if (!band) continue;
        let score = band.score;
        if (id === "T10Y2Y") {
            const previous = observations[offset + 20];
            if (previous && Number(previous.value) < 0 && value - Number(previous.value) >= 0.5) {
                score = Math.min(5, score + 1);
            }
        }
        weightSum += weight;
        total += weight * (score / 5);
    }
    if (!weightSum) return null;
    return Math.round((total / weightSum) * 100);
}
""" % json.dumps(OLD_WEIGHTS)


def load_engine(data_path):
    source = open(os.path.join(REPO, "app.js"), encoding="utf-8").read()
    payload = open(data_path, encoding="utf-8").read()

    context = quickjs.Context()
    context.eval(
        "var window = {};"
        "var document = {addEventListener(){}, getElementById(){return null},"
        "querySelectorAll(){return []}};"
        "var localStorage = {getItem(){return null}, setItem(){}};"
    )
    context.eval(source)
    context.eval(OLD_MODEL_JS)
    context.set("DATAJSON", payload)
    context.eval("marketData = normalizeMarketData(JSON.parse(DATAJSON));")
    return context


def verify_weights(context):
    """app.js의 그룹·지표 가중치 합계와 실효 비중을 검증한다."""
    script = """
    (function () {
        const groups = {};
        let total = 0;
        for (const [key, config] of Object.entries(GROUP_CONFIG)) {
            total += config.weight;
            groups[key] = { weight: config.weight, items: {} };
        }
        for (const indicator of INDICATORS) {
            if (groups[indicator.group]) groups[indicator.group].items[indicator.id] = indicator.weight;
        }
        const detail = {};
        for (const [key, group] of Object.entries(groups)) {
            const items = Object.entries(group.items);
            detail[key] = {
                weight: group.weight,
                sum: items.reduce((acc, [, w]) => acc + w, 0),
                effective: Object.fromEntries(items.map(([id, w]) => [id, +(group.weight * w / 100).toFixed(2)]))
            };
        }
        return JSON.stringify({ total, count: INDICATORS.length, groups: detail });
    })()
    """
    return json.loads(context.eval(script))


def verify_series(context):
    """모든 지표(백분위 보정 포함)가 데이터에 들어 있는지 검증한다.

    app.js의 hasAllSeries와 같은 기준: 관측치 30개 이상 + calibration.quantiles.
    옵션 하방 헤지 지표(OPT_PCR·OPT_SKEW)는 1년 백필로 보정 구간을 채운다.
    """
    script = """
    (function () {
        const missing = [];
        for (const indicator of INDICATORS) {
            const block = marketData.data && marketData.data[indicator.id];
            const observations = block && block.observations;
            const calibration = block && block.calibration;
            if (!Array.isArray(observations) || observations.length < 30) {
                missing.push(indicator.id + ': observations');
                continue;
            }
            if (!calibration || !Array.isArray(calibration.quantiles)) {
                missing.push(indicator.id + ': calibration');
            }
        }
        return JSON.stringify({ count: INDICATORS.length, missing });
    })()
    """
    return json.loads(context.eval(script))


def score_series(context):
    script = """
    (function () {
        const grid = getObservations("VIXCLS");
        const dates = grid.map(item => item.date);
        const offsets = {};
        for (const indicator of INDICATORS) {
            offsets[indicator.id] = computeAsOfOffsets(dates, getObservations(indicator.id));
        }
        const out = [];
        for (let index = dates.length - 1; index >= 0; index--) {
            const state = buildRiskState(indicator => offsets[indicator.id][index]);
            const oldState = oldModelScore(indicator => offsets[indicator.id][index]);
            out.push({
                date: dates[index],
                score: state.score,
                old: oldState,
                credit: state.groups.credit ? state.groups.credit.score : null,
                market: state.groups.market ? state.groups.market.score : null,
                financial: state.groups.financial ? state.groups.financial.score : null,
                recession: state.groups.recession ? state.groups.recession.score : null
            });
        }
        return JSON.stringify(out);
    })()
    """
    return json.loads(context.eval(script))


def current_state(context):
    script = """
    (function () {
        const details = calculateRiskDetails();
        return JSON.stringify({
            score: details.score,
            base: details.base,
            momentum: details.momentum,
            availableCount: details.availableCount,
            groups: Object.fromEntries(Object.entries(details.groups).map(([key, group]) => [key, group.score])),
            indicators: details.details.map(item => ({
                id: item.indicator.id,
                name: item.indicator.name,
                value: item.value,
                date: item.observation.date,
                band: item.band ? item.band.label : null,
                score: item.score,
                percentile: item.percentile,
                contribution: item.contribution,
                momentum: item.momentum
            }))
        });
    })()
    """
    return json.loads(context.eval(script))


def load_spx(path):
    payload = json.load(open(path, encoding="utf-8"))
    result = payload["chart"]["result"][0]
    import datetime

    days = [
        datetime.datetime.fromtimestamp(stamp, datetime.timezone.utc).date().isoformat()
        for stamp in result["timestamp"]
    ]
    closes = result["indicators"]["quote"][0]["close"]
    series = [(day, close) for day, close in zip(days, closes) if close is not None]
    return series


def drawdowns(series, threshold=0.05):
    """5% 이상 하락 구간(고점→저점)을 뽑는다."""
    episodes = []
    peak_day, peak_value = series[0]
    trough_day, trough_value = series[0]
    in_drawdown = False

    for day, value in series[1:]:
        if value >= peak_value:
            if in_drawdown:
                episodes.append((peak_day, peak_value, trough_day, trough_value))
                in_drawdown = False
            peak_day, peak_value = day, value
            trough_day, trough_value = day, value
            continue

        if value < trough_value:
            trough_day, trough_value = day, value

        if (peak_value - value) / peak_value >= threshold:
            in_drawdown = True

    if in_drawdown:
        episodes.append((peak_day, peak_value, trough_day, trough_value))

    return episodes


def describe(values):
    ordered = sorted(values)
    def pick(p):
        return ordered[min(len(ordered) - 1, int(round(p * (len(ordered) - 1))))]
    return {
        "min": ordered[0],
        "p25": pick(0.25),
        "p50": pick(0.50),
        "p75": pick(0.75),
        "p90": pick(0.90),
        "p99": pick(0.99),
        "max": ordered[-1],
        "mean": round(statistics.fmean(values), 1),
    }


def score_on(series, day, key):
    candidates = [item for item in series if item["date"] <= day]
    if not candidates:
        return None
    return candidates[-1][key]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", default=os.path.join(REPO, "data.json"))
    parser.add_argument("--spx", default=os.path.join(REPO, "..", "t", "src", "gspc.json"))
    parser.add_argument("--json-out")
    args = parser.parse_args()

    context = load_engine(args.data)

    weights = verify_weights(context)
    print("== 가중치 검증 ==")
    print("그룹 합계:", weights["total"], "/ 지표 수:", weights["count"])
    for key, group in weights["groups"].items():
        print(f"  {key:10} 그룹 {group['weight']:>3}  지표 합계 {group['sum']:>3}  실효 {group['effective']}")
    problems = []
    if weights["total"] != 100:
        problems.append("그룹 합계가 100이 아님")
    for key, group in weights["groups"].items():
        if group["sum"] != 100:
            problems.append(f"{key} 그룹 지표 합계가 100이 아님")
    print("검증:", "통과" if not problems else "; ".join(problems))
    series_check = verify_series(context)
    print("시리즈 검증:", f"{series_check['count']}개 지표", "통과" if not series_check["missing"] else "; 누락 " + ", ".join(series_check["missing"]))
    if series_check["missing"]:
        problems.append("시리즈 누락")
    print()

    series = score_series(context)
    state = current_state(context)

    news = [item["score"] for item in series if item["score"] is not None]
    olds = [item["old"] for item in series if item["old"] is not None]

    span_text = f"{series[0]['date']} ~ {series[-1]['date']}" if series else "데이터 없음"
    print(f"== 위험지수 분포 ({span_text}) ==")
    print("신규:", describe(news))
    print("기존:", describe(olds))
    print("구간별 일수 — 신규: >=50 %d일, >=65 %d일, >=80 %d일" % (
        sum(1 for v in news if v >= 50), sum(1 for v in news if v >= 65), sum(1 for v in news if v >= 80)))
    print("구간별 일수 — 기존: >=50 %d일, >=65 %d일, >=80 %d일" % (
        sum(1 for v in olds if v >= 50), sum(1 for v in olds if v >= 65), sum(1 for v in olds if v >= 80)))

    print()
    print("== 위기 체크포인트 ==")
    print("| 날짜 | 사건 | 기존 모델 | 신규 모델 |")
    print("|---|---|---|---|")
    for day, label in CHECKPOINTS:
        old_score = score_on(series, day, "old")
        new_score = score_on(series, day, "score")
        if old_score is None and new_score is None:
            continue
        print(f"| {day} | {label} | {old_score} | {new_score} |")

    print()
    print("== 현재 ==")
    print(json.dumps(state, ensure_ascii=False, indent=2))

    if os.path.exists(args.spx):
        print()
        print("== S&P 500 5% 이상 하락 구간 ==")
        print("| 고점 | 저점 | 하락률 | 기존 고점→저점 | 신규 고점→저점 | 신규 최대(구간) |")
        print("|---|---|---|---|---|---|")
        spx = load_spx(args.spx)
        # 데이터가 없는 구간의 에피소드는 빼고, 위험지수를 계산할 수 있는 구간만 본다.
        if series:
            first_day = series[0]["date"]
            spx = [item for item in spx if item[0] >= first_day]
        for peak_day, peak_value, trough_day, trough_value in drawdowns(spx):
            old_peak = score_on(series, peak_day, "old")
            old_trough = score_on(series, trough_day, "old")
            new_peak = score_on(series, peak_day, "score")
            new_trough = score_on(series, trough_day, "score")
            inside = [
                item["score"] for item in series
                if item["score"] is not None and peak_day <= item["date"] <= trough_day
            ]
            print("| %s | %s | %.1f%% | %s → %s | %s → %s | %s |" % (
                peak_day, trough_day, (trough_value / peak_value - 1) * 100,
                old_peak, old_trough, new_peak, new_trough,
                max(inside) if inside else "-"))

    if args.json_out:
        with open(args.json_out, "w", encoding="utf-8") as handle:
            json.dump({"series": series, "current": state}, handle, ensure_ascii=False)
        print("\nsaved:", args.json_out)


if __name__ == "__main__":
    main()
